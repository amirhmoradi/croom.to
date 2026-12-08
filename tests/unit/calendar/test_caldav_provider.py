"""
The CalDAV provider against a stand-in CalDAV server over TLS (spec 2026-12-07 CalDAV): finding the calendar, signing in, the
certificate, reading the week (recurring events expanded by the server and by the room, time zones, links), and the writes a room
that books makes, with what the person is told when something goes wrong. No real server, no network.
"""

import json
import logging
from datetime import datetime, timedelta, timezone

import pytest

from croom.calendar.providers.base import CalendarWriteRefused, MeetingPlatform
from croom.calendar.providers.caldav import (
    CalDAVCalendarProvider,
    CalDAVError,
    not_configured_reason,
    read_password,
    url_problem,
)
from tests.unit.calendar.caldav_stand_in import PASSWORD, USER, CalDAVStandIn

UTC = timezone.utc
ZOOM = "https://us02web.zoom.us/j/98765432100"
MEET = "https://meet.google.com/abc-defg-hij"
TEAMS = "https://teams.microsoft.com/l/meetup-join/19%3ameeting_abc%40thread.v2/0?context=%7b%7d"


def vcal(*events, extra=""):
    body = "".join(f"BEGIN:VEVENT\r\n{e.strip()}\r\nEND:VEVENT\r\n" for e in events)
    return f"BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//test//EN\r\n{extra}{body}END:VCALENDAR\r\n"


def stamp(moment):
    return moment.astimezone(UTC).strftime("%Y%m%dT%H%M%SZ")


@pytest.fixture
async def server():
    stand_in = await CalDAVStandIn().start()
    yield stand_in
    await stand_in.close()


async def signed_in(server, url=None, password=PASSWORD):
    provider = CalDAVCalendarProvider(ssl_context=server.client_ssl())
    ok = await provider.authenticate({"url": url or server.base, "username": USER, "password": password})
    return provider, ok


def soon(hours=1, minutes=0):
    now = datetime.now(UTC).replace(second=0, microsecond=0)
    return now + timedelta(hours=hours, minutes=minutes)


# -- finding the calendar, signing in


async def test_the_calendar_is_found_from_the_servers_address_through_the_well_known_address(server):
    provider, ok = await signed_in(server)
    assert ok and provider.problem is None
    info = await provider.get_calendar(server.base)
    assert info == {"id": server.base, "name": "Room 1", "url": server.calendar_url}
    paths = [r["path"] for r in server.requests if r["method"] == "PROPFIND"]
    assert "/dav/principals/room1/" in paths and "/dav/calendars/room1/" in paths


async def test_a_root_that_answers_nothing_leads_to_the_well_known_address(server):
    server.root_answers = False
    provider, ok = await signed_in(server)
    assert ok and (await provider.get_calendar(server.base + "/"))["url"] == server.calendar_url
    assert any(r["path"] == "/.well-known/caldav" for r in server.requests)


async def test_the_calendars_own_address_is_used_as_it_is(server):
    provider, ok = await signed_in(server, server.calendar_url)
    assert ok
    assert (await provider.get_calendar(server.calendar_url))["url"] == server.calendar_url
    assert not [r for r in server.requests if r["path"].startswith("/dav/principals")]


async def test_several_calendars_are_refused_with_their_names_and_addresses(server):
    from tests.unit.calendar.caldav_stand_in import HOME, Calendar
    server.calendars[f"{HOME}other/"] = Calendar("Board room")
    server.calendars[f"{HOME}tasks/"] = Calendar("Tasks", components=("VTODO",))
    provider, _ = await signed_in(server)
    with pytest.raises(LookupError):
        await provider.get_calendar(server.base)
    words = provider.unreadable_words(server.base)
    assert "room1 has 2 calendars on the server" in words and "Room 1: " + server.calendar_url in words
    assert "Board room: " in words and "Tasks" not in words and "put the address of the room's own in Settings" in words


async def test_a_calendar_the_account_may_only_read_is_passed_over_for_its_own(server):
    """As Nextcloud gives every account a "Contact birthdays" calendar it may only read, beside its own."""
    from tests.unit.calendar.caldav_stand_in import HOME, Calendar
    server.calendars[f"{HOME}contact_birthdays/"] = Calendar("Contact birthdays", writable=False)
    provider, _ = await signed_in(server)
    assert (await provider.get_calendar(server.base))["url"] == server.calendar_url
    server.personal().writable = False             # no calendar it may write to: the one it reads is not guessed among two
    with pytest.raises(LookupError):
        await provider.get_calendar(server.base)
    assert "room1 has 2 calendars on the server" in provider.unreadable_words(server.base)


async def test_a_wrong_password_is_said_plainly_and_never_repeated(server, caplog):
    caplog.set_level(logging.DEBUG)
    provider, ok = await signed_in(server, password="wrong-one")
    assert not ok
    assert provider.problem.startswith("The calendar server refused the user name or the password (HTTP 401)")
    assert "app password" in provider.problem and "wrong-one" not in provider.problem + caplog.text


async def test_a_certificate_the_device_does_not_trust_is_said_with_what_to_do(server):
    provider = CalDAVCalendarProvider()          # the system store, which does not hold the stand-in's certificate
    assert not await provider.authenticate({"url": server.base, "username": USER, "password": PASSWORD})
    assert provider.problem.startswith("The calendar server's certificate is not trusted by this device")
    assert "update-ca-certificates" in provider.problem
    assert not server.requests                   # nothing was sent: no password crossed an untrusted connection


async def test_plain_http_and_missing_values_are_refused_before_anything_is_sent(server, tmp_path):
    provider = CalDAVCalendarProvider(ssl_context=server.client_ssl())
    assert not await provider.authenticate({"url": f"http://127.0.0.1:{server.server.port}/", "username": USER, "password": "x"})
    assert "must start with https://" in provider.problem and not server.requests
    assert url_problem("https://user:pw@cloud.example.org/") == "caldav_url must name the server, with no user name or password in it"
    assert not_configured_reason("https://cloud.example.org", "", "/x") .startswith("caldav_username is empty")
    assert not_configured_reason("https://cloud.example.org", USER, "").startswith("no caldav_credentials_path")
    key = tmp_path / "caldav-credentials.json"
    key.write_text(json.dumps({"password": PASSWORD}))
    assert read_password(str(key)) == PASSWORD and not_configured_reason("https://cloud.example.org", USER, str(key)) is None
    key.write_text(json.dumps({"client_secret": "x"}))
    assert 'has no "password"' in not_configured_reason("https://cloud.example.org", USER, str(key))


async def test_a_redirect_to_another_server_is_not_followed(server):
    server.root_answers = False
    server.well_known_to = "https://elsewhere.example.org/dav/"
    provider, ok = await signed_in(server)
    assert ok
    with pytest.raises(CalDAVError, match="sent the room to another server"):
        await provider.get_calendar(server.base)


# -- reading


async def test_the_week_is_read_with_links_privacy_and_what_the_room_declined(server):
    start = soon(2)
    server.put("a.ics", vcal(f"UID:a\r\nDTSTART:{stamp(start)}\r\nDTEND:{stamp(start + timedelta(hours=1))}\r\nSUMMARY:Planning\r\n"
                             f"LOCATION:{ZOOM}\r\nDESCRIPTION:Passcode: 424242\r\nORGANIZER:mailto:alex@example.org"))
    server.put("b.ics", vcal(f"UID:b\r\nDTSTART:{stamp(start + timedelta(hours=2))}\r\nDURATION:PT30M\r\nSUMMARY:Secret\r\nCLASS:PRIVATE\r\n"
                             f"X-GOOGLE-CONFERENCE:{MEET}"))
    server.put("c.ics", vcal(f"UID:c\r\nDTSTART:{stamp(start + timedelta(hours=3))}\r\nDURATION:PT30M\r\nSUMMARY:Teams only\r\n"
                             f"X-MICROSOFT-SKYPETEAMSMEETINGURL:{TEAMS}"))
    server.put("d.ics", vcal(f"UID:d\r\nDTSTART:{stamp(start + timedelta(hours=4))}\r\nDURATION:PT30M\r\nSUMMARY:Declined\r\n"
                             f"ATTENDEE;PARTSTAT=DECLINED:mailto:{USER}\r\nATTENDEE;PARTSTAT=ACCEPTED:mailto:sam@example.org"))
    server.put("e.ics", vcal(f"UID:e\r\nDTSTART:{stamp(start + timedelta(hours=5))}\r\nDURATION:PT30M\r\nSUMMARY:Off\r\nSTATUS:CANCELLED"))
    server.put("old.ics", vcal("UID:old\r\nDTSTART:20200101T090000Z\r\nDURATION:PT1H\r\nSUMMARY:Long ago"))
    provider, _ = await signed_in(server)
    events = await provider.get_events(server.base, soon(0), soon(24 * 7))
    by = {e.id: e for e in events}
    assert list(by) == ["a.ics", "b.ics", "c.ics", "d.ics", "e.ics"]                # the long-ago one is not in the window
    assert (by["a.ics"].meeting_url, by["a.ics"].meeting_platform, by["a.ics"].meeting_passcode) == (ZOOM, MeetingPlatform.ZOOM, "424242")
    assert by["a.ics"].organizer == "alex@example.org" and by["a.ics"].title == "Planning"
    assert (by["b.ics"].title, by["b.ics"].meeting_url) == ("Private meeting", MEET)
    assert (by["c.ics"].meeting_url, by["c.ics"].meeting_platform) == (None, MeetingPlatform.MICROSOFT_TEAMS)
    assert by["d.ics"].response_status == "declined" and by["d.ics"].attendees == [USER, "sam@example.org"]
    assert by["e.ics"].status == "cancelled"
    report = next(r for r in server.requests if r["method"] == "REPORT")
    assert "<c:expand" in report["body"] and "time-range" in report["body"] and report["headers"]["Depth"] == "1"


async def test_teams_is_the_link_when_the_room_joins_teams(server):
    start = soon(2)
    server.put("c.ics", vcal(f"UID:c\r\nDTSTART:{stamp(start)}\r\nDURATION:PT30M\r\nSUMMARY:Teams\r\nX-MICROSOFT-SKYPETEAMSMEETINGURL:{TEAMS}"))
    provider, _ = await signed_in(server)
    provider.joins_teams = True
    (event,) = await provider.get_events(server.base, soon(0), soon(24))
    assert event.meeting_url == TEAMS


SERIES = ("UID:weekly\r\nDTSTART;TZID=Europe/Paris:20260302T090000\r\nDTEND;TZID=Europe/Paris:20260302T093000\r\n"
          "RRULE:FREQ=WEEKLY;COUNT=6\r\nSUMMARY:Weekly")


async def test_a_series_the_server_expanded_is_read_occurrence_by_occurrence(server):
    expanded = vcal(*[f"UID:weekly\r\nRECURRENCE-ID:202603{d:02d}T080000Z\r\nDTSTART:202603{d:02d}T080000Z\r\n"
                      f"DTEND:202603{d:02d}T083000Z\r\nSUMMARY:Weekly" for d in (2, 9, 16, 23)])
    server.put("weekly.ics", vcal(SERIES), expanded=expanded)
    provider, _ = await signed_in(server)
    events = await provider.get_events(server.base, datetime(2026, 3, 1, tzinfo=UTC), datetime(2026, 3, 25, tzinfo=UTC))
    assert [e.id for e in events] == [f"weekly.ics|202603{d:02d}T080000Z" for d in (2, 9, 16, 23)]
    assert all(e.is_recurring and e.recurrence_id == "weekly" for e in events)


async def test_a_series_the_server_did_not_expand_is_expanded_on_the_device_across_the_change_of_the_clocks(server):
    server.expands = False
    server.put("weekly.ics", vcal(SERIES), expanded="never sent")
    provider, _ = await signed_in(server)
    events = await provider.get_events(server.base, datetime(2026, 3, 1, tzinfo=UTC), datetime(2026, 4, 30, tzinfo=UTC))
    assert [e.start_time.astimezone(UTC).strftime("%m-%d %H:%M") for e in events] == [
        "03-02 08:00", "03-09 08:00", "03-16 08:00", "03-23 08:00", "03-30 07:00", "04-06 07:00"]   # 9:00 in Paris throughout


async def test_an_event_that_cannot_be_read_is_left_out_with_one_line_that_holds_none_of_its_text(server, caplog):
    start = soon(2)
    server.put("bad.ics", vcal(f"UID:bad\r\nDTSTART;TZID=Mars/Olympus:{start:%Y%m%dT%H%M%S}\r\nDURATION:PT1H\r\nSUMMARY:Secret plan"))
    server.put("ok.ics", vcal(f"UID:ok\r\nDTSTART:{stamp(start)}\r\nDURATION:PT1H\r\nSUMMARY:Fine"))
    provider, _ = await signed_in(server)
    for _ in range(2):
        events = await provider.get_events(server.base, soon(0), soon(24))
    assert [e.title for e in events] == ["Fine"]
    lines = [r.getMessage() for r in caplog.records if "left out" in r.getMessage()]
    assert len(lines) == 1 and "Mars/Olympus" in lines[0] and "Secret" not in caplog.text


# -- writing


async def test_a_booking_is_written_found_moved_and_cancelled(server):
    provider, _ = await signed_in(server)
    start = soon(1)
    event_id = await provider.create_booking(server.base, "9f2c1a7b3d4e", "Stand-up", start, start + timedelta(minutes=30),
                                             "Booked on the Tokyo door sign")
    assert event_id == "croom-9f2c1a7b3d4e.ics"
    put = next(r for r in server.requests if r["method"] == "PUT")
    assert put["headers"]["If-None-Match"] == "*" and put["headers"]["Content-Type"].startswith("text/calendar")
    text = server.personal().resources[event_id].text
    assert "X-CROOM-BOOKING:9f2c1a7b3d4e" in text and "UID:croom-9f2c1a7b3d4e@croom" in text and "ATTENDEE" not in text
    (event,) = await provider.get_events(server.base, soon(0), soon(24))
    assert (event.id, event.booking_id, event.title) == (event_id, "9f2c1a7b3d4e", "Stand-up")
    assert await provider.find_booking(server.base, "9f2c1a7b3d4e") == event_id
    assert await provider.find_booking(server.base, "000000000000") is None
    await provider.update_booking(server.base, event_id, "Stand-up", start, start + timedelta(minutes=15))
    (event,) = await provider.get_events(server.base, soon(0), soon(24))
    assert event.end_time == start + timedelta(minutes=15)
    assert [r for r in server.requests if r["method"] == "PUT"][-1]["headers"]["If-Match"].startswith('"e')
    await provider.delete_booking(server.base, event_id)
    assert not server.personal().resources
    await provider.delete_booking(server.base, event_id)        # gone already: cancelled all the same


async def test_a_create_whose_answer_was_lost_is_not_made_twice(server):
    provider, _ = await signed_in(server)
    start = soon(1)
    for _ in range(2):
        assert await provider.create_booking(server.base, "abc123abc123", "Twice", start, start + timedelta(minutes=30), "x") \
            == "croom-abc123abc123.ics"
    assert list(server.personal().resources) == ["croom-abc123abc123.ics"]
    assert [r for r in server.requests if r["method"] == "PUT"]


async def test_an_etag_conflict_is_read_again_and_written_and_one_that_lasts_waits(server):
    provider, _ = await signed_in(server)
    start = soon(1)
    event_id = await provider.create_booking(server.base, "aaaabbbbcccc", "Meeting", start, start + timedelta(hours=1), "x")
    changed = []

    def someone_edits(path):
        if len(changed) < 1:
            changed.append(path)
            server.put(event_id, server.personal().resources[event_id].text)    # a new etag, as an edit elsewhere makes
    server.before_put = someone_edits
    await provider.update_booking(server.base, event_id, "Meeting", start, start + timedelta(minutes=30))
    assert changed and "DTEND:" + stamp(start + timedelta(minutes=30)) in server.personal().resources[event_id].text
    server.before_put = lambda path: server.put(event_id, server.personal().resources[event_id].text)   # always edited meanwhile
    with pytest.raises(CalDAVError, match="kept changing") as raised:
        await provider.update_booking(server.base, event_id, "Meeting", start, start + timedelta(minutes=45))
    assert raised.value.status == 412


async def test_a_booking_the_server_sends_no_etag_for_is_not_changed_blindly(server):
    """Spec 3.8: every change carries If-Match. With no ETag to send, the room does not write over what it cannot see."""
    provider, _ = await signed_in(server)
    start = soon(1)
    event_id = await provider.create_booking(server.base, "aaaabbbbcccc", "Meeting", start, start + timedelta(hours=1), "x")
    before = server.personal().resources[event_id].text
    server.sends_etags = False
    puts = []
    server.before_put = puts.append
    with pytest.raises(CalDAVError, match="no ETag") as raised:
        await provider.update_booking(server.base, event_id, "Meeting", start, start + timedelta(minutes=30))
    assert raised.value.status is None and puts == [] and server.personal().resources[event_id].text == before


async def test_end_now_on_a_meeting_booked_elsewhere_marks_it_free_and_changes_nothing_else(server):
    start = soon(0, -10)
    server.put("team.ics", vcal(f"UID:team\r\nDTSTART:{stamp(start)}\r\nDTEND:{stamp(start + timedelta(hours=1))}\r\nSUMMARY:Team\r\n"
                                f"ORGANIZER:mailto:alex@example.org\r\nATTENDEE;PARTSTAT=ACCEPTED:mailto:{USER}"))
    provider, _ = await signed_in(server)
    await provider.end_meeting_early(server.base, "team.ics", datetime.now(UTC))
    text = server.personal().resources["team.ics"].text
    assert "TRANSP:TRANSPARENT" in text and "PARTSTAT=ACCEPTED" in text and f"DTEND:{stamp(start + timedelta(hours=1))}" in text


async def test_end_now_on_an_occurrence_gives_it_an_event_of_its_own_marked_free(server):
    server.expands = False
    server.put("weekly.ics", vcal(SERIES))
    provider, _ = await signed_in(server)
    await provider.end_meeting_early(server.base, "weekly.ics|20260309T080000Z", datetime(2026, 3, 9, 8, 10, tzinfo=UTC))
    events = await provider.get_events(server.base, datetime(2026, 3, 1, tzinfo=UTC), datetime(2026, 3, 20, tzinfo=UTC))
    assert [e.id for e in events] == ["weekly.ics|20260302T080000Z", "weekly.ics|20260309T080000Z", "weekly.ics|20260316T080000Z"]
    assert "RECURRENCE-ID;TZID=Europe/Paris:20260309T090000" in server.personal().resources["weekly.ics"].text


async def test_a_calendar_the_account_may_only_read_refuses_the_write_and_the_check(server):
    server.personal().writable = False
    provider, _ = await signed_in(server)
    start = soon(1)
    with pytest.raises(CalendarWriteRefused):
        await provider.create_booking(server.base, "aaaabbbbcccc", "No", start, start + timedelta(minutes=15), "x")
    with pytest.raises(CalendarWriteRefused):
        await provider.check_booking(server.base)
    assert not server.personal().resources


async def test_the_check_writes_and_deletes_its_quarter_hour_of_january_1_2000(server):
    provider, _ = await signed_in(server)
    await provider.check_booking(server.base)
    puts = [r for r in server.requests if r["method"] == "PUT"]
    assert len(puts) == 1 and "DTSTART:20000101T000000Z" in puts[0]["body"] and "DTEND:20000101T001500Z" in puts[0]["body"]
    assert "X-CROOM-BOOKING" not in puts[0]["body"] and not server.personal().resources
    assert any(r["method"] == "DELETE" for r in server.requests)


async def test_the_password_goes_to_the_server_only_and_is_never_logged(server, caplog):
    caplog.set_level(logging.DEBUG)
    provider, _ = await signed_in(server)
    await provider.get_calendar(server.base)
    await provider.get_events(server.base, soon(0), soon(24))
    assert PASSWORD not in caplog.text
    assert all(r["headers"].get("Authorization", "").startswith("Basic ") for r in server.requests
               if r["path"] != "/.well-known/caldav")
