"""
A CalDAV room through the real calendar service, the real RoomBookings and the check command (spec 2026-12-07 CalDAV), against the
stand-in CalDAV server: the config builds the service, the week is read and kept in the room's own folder, Use now, End now and
Cancel reach the server, a time taken on the server is refused at the screen, a calendar the account may only read keeps the booking
and says why, and the check's words. No real server, no network.
"""

import io
import json
from datetime import datetime, timedelta, timezone

import pytest

from croom.calendar.bookings import SlotTaken, open_starts
from croom.calendar.check import check_calendar
from croom.calendar.providers.caldav import CalDAVCalendarProvider
from croom.calendar.service import CALDAV_REFUSED, CalendarService, bookings_dir, caldav_not_configured_reason
from croom.core.config import Config
from tests.unit.calendar.caldav_stand_in import PASSWORD, USER, CalDAVStandIn

UTC = timezone.utc


def vcal(event):
    return f"BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//test//EN\r\nBEGIN:VEVENT\r\n{event.strip()}\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n"


def stamp(moment):
    return moment.astimezone(UTC).strftime("%Y%m%dT%H%M%SZ")


@pytest.fixture
async def server():
    stand_in = await CalDAVStandIn().start()
    yield stand_in
    await stand_in.close()


@pytest.fixture
def password_file(tmp_path):
    path = tmp_path / "caldav-credentials.json"
    path.write_text(json.dumps({"password": PASSWORD}))
    path.chmod(0o600)
    return path


def room_config(server, password_file, **calendar):
    config = Config()
    config.data_dir = str(password_file.parent / "data")      # where the room keeps its bookings: never this machine's own
    config.calendar.providers = ["caldav"]
    config.calendar.caldav_url = server.base
    config.calendar.caldav_username = USER
    config.calendar.caldav_credentials_path = str(password_file)
    for key, value in calendar.items():
        setattr(config.calendar, key, value)
    return config


def service_for(server, password_file):
    service = CalendarService.from_config(room_config(server, password_file))
    service.PROVIDERS = {"caldav": lambda: CalDAVCalendarProvider(ssl_context=server.client_ssl())}   # the real provider, trusting the stand-in
    return service


def now():
    return datetime.now(UTC).replace(second=0, microsecond=0)


def next_open(service):
    """The first quarter hour a person could book tomorrow or later this week, and 15 minutes."""
    store = service.bookings
    for days in range(1, 6):
        day = (datetime.now().astimezone() + timedelta(days=days)).date()
        for start, minutes in open_starts(day, store.clock(), store.busy(), store.start_hour, store.end_hour):
            if 15 in minutes:
                return start, 15
    raise AssertionError("no open time this week")


async def test_the_config_builds_a_caldav_room_with_its_own_folder_and_words(server, password_file):
    config = room_config(server, password_file)
    service = CalendarService.from_config(config)
    assert service.config["provider"] == "caldav" and service.config["calendar_ids"] == [server.base]
    assert service.config["credentials"] == {"url": server.base, "username": USER, "password_file": str(password_file)}
    assert PASSWORD not in json.dumps(service.config["credentials"])
    assert service.config["not_configured"] is None and not service.read_only
    store = service.bookings
    assert store.store_path == bookings_dir(config, "caldav") / "bookings.json" and bookings_dir(config, "caldav").name == "caldav"
    assert (store.calendar_name, store.short_name, store.refused) == ("the calendar", "CalDAV", CALDAV_REFUSED)
    assert caldav_not_configured_reason(room_config(server, password_file, caldav_url="REPLACE_WITH_CALENDAR").calendar) \
        == "caldav_url is still the placeholder REPLACE_WITH_CALENDAR; put the calendar's address in the config"


async def test_the_room_reads_its_week_books_ends_and_cancels_on_the_server(server, password_file):
    server.put("team.ics", vcal(f"UID:team\r\nDTSTART:{stamp(now() + timedelta(hours=5))}\r\nDURATION:PT1H\r\nSUMMARY:Team"))
    service = service_for(server, password_file)
    await service.start()
    try:
        assert service.connected and [e.title for e in service.events] == ["Team"]
        booking = await service.bookings.start_now(30, "Ben", "room page")
        assert not booking.pending and booking.google_id == f"croom-{booking.id}.ics"
        assert f"croom-{booking.id}.ics" in server.personal().resources
        text = server.personal().resources[booking.google_id].text
        assert "DESCRIPTION:Started on the " in text and f"X-CROOM-BOOKING:{booking.id}" in text
        await service.refresh()
        assert {e.title: e.booking_id for e in service.events} == {"Ben": booking.id, "Team": None}
        service.bookings.clock = lambda: datetime.now().astimezone() + timedelta(minutes=2)    # End now two minutes in
        await service.bookings.end(booking.id)
        ended = service.bookings.clock().replace(second=0, microsecond=0)
        assert "DTEND:" + stamp(ended) in server.personal().resources[booking.google_id].text
        service.bookings.clock = lambda: datetime.now().astimezone()
        later = await service.bookings.book(*next_open(service), "Sam", "door sign")
        assert f"croom-{later.id}.ics" in server.personal().resources
        await service.bookings.cancel(later.id)
        assert f"croom-{later.id}.ics" not in server.personal().resources
    finally:
        await service.stop()


async def test_a_time_taken_on_the_server_since_the_last_read_is_refused_at_the_screen(server, password_file):
    service = service_for(server, password_file)
    await service.start()
    try:
        server.put("late.ics", vcal(f"UID:late\r\nDTSTART:{stamp(now() - timedelta(minutes=5))}\r\nDURATION:PT2H\r\nSUMMARY:Board"))
        with pytest.raises(SlotTaken, match="That time was just booked in the calendar: Board"):
            await service.bookings.start_now(30, "Ben", "room page")
        assert list(server.personal().resources) == ["late.ics"]
    finally:
        await service.stop()


async def test_a_calendar_the_account_may_only_read_keeps_the_booking_and_says_why(server, password_file):
    server.personal().writable = False
    service = service_for(server, password_file)
    await service.start()
    try:
        booking = await service.bookings.start_now(30, "Ben", "room page")
        assert booking.pending and service.bookings.state()["problem"] == CALDAV_REFUSED
        assert "give the room's account write access to it" in CALDAV_REFUSED
        server.personal().writable = True
        await service.refresh()                 # the next poll sends it
        assert not service.bookings.state()["pending"] and f"croom-{booking.id}.ics" in server.personal().resources
    finally:
        await service.stop()


async def test_a_wrong_password_and_an_untrusted_certificate_are_reported_and_retried(server, password_file, caplog):
    password_file.write_text(json.dumps({"password": "wrong"}))
    service = service_for(server, password_file)
    assert not await service.initialize()
    assert "Could not sign in to CalDAV calendar: The calendar server refused the user name or the password (HTTP 401)" in caplog.text
    password_file.write_text(json.dumps({"password": PASSWORD}))
    service.PROVIDERS = {"caldav": CalDAVCalendarProvider}                 # the system store: the stand-in is not trusted
    assert not await service.initialize()
    assert "Could not sign in to CalDAV calendar: The calendar server's certificate is not trusted by this device" in caplog.text
    assert "wrong" not in caplog.text.replace("wrong ", "")


async def test_the_check_names_the_calendar_lists_the_bookings_and_proves_the_room_can_book(server, password_file):
    server.put("team.ics", vcal(f"UID:team\r\nDTSTART:{stamp(now() + timedelta(hours=5))}\r\nDURATION:PT1H\r\nSUMMARY:Team\r\n"
                                "LOCATION:https://us02web.zoom.us/j/98765432100"))
    out = io.StringIO()
    code = await check_calendar(room_config(server, password_file), out,
                                provider_factory=lambda: CalDAVCalendarProvider(ssl_context=server.client_ssl()))
    text = out.getvalue()
    assert code == 0, text
    assert f"Calendar server: signed in as {USER}" in text and f"Calendar: Room 1 ({server.calendar_url})" in text
    assert "Team" in text and "Zoom link" in text
    assert text.rstrip().endswith("Bookings: the door sign and the room page can book this calendar.")
    assert list(server.personal().resources) == ["team.ics"]           # the check's own quarter hour is gone


async def test_the_check_says_what_is_wrong(server, password_file):
    factory = lambda: CalDAVCalendarProvider(ssl_context=server.client_ssl())   # noqa: E731
    server.personal().writable = False
    out = io.StringIO()
    assert await check_calendar(room_config(server, password_file), out, provider_factory=factory) == 1
    assert f"Bookings: {USER} may only read this calendar, so the door sign and the room page cannot book it." in out.getvalue()
    out = io.StringIO()
    assert await check_calendar(room_config(server, password_file, caldav_url=server.base.replace("https", "http")), out,
                                provider_factory=factory) == 1
    assert out.getvalue().startswith("CalDAV calendar not configured: caldav_url must start with https://")
    password_file.write_text(json.dumps({"password": "nope"}))
    out = io.StringIO()
    assert await check_calendar(room_config(server, password_file), out, provider_factory=factory) == 1
    assert out.getvalue().startswith("Could not sign in to the calendar server: The calendar server refused the user name or the password")
