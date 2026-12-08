"""A room that reads a Microsoft 365 calendar, at the room page's API (spec 2026-11-29): the client secret saved from Settings (typed, or a
file) and never read back; the Calendar page's settings; and the status and the booking routes of a calendar the room reads and does not
book in. The root helper is its real jobs on a temporary folder (JobsAdmin); Microsoft itself is never asked anything here."""

import json
import logging
from datetime import datetime, timedelta, timezone

import pytest
import yaml

from croom.calendar.bookings import RoomBookings
from croom.calendar.providers.base import CalendarEvent, MeetingPlatform
from croom.calendar.service import MICROSOFT_REFUSED, CalendarService
from croom.core.config import Config
from croom.settings.pin import PinStore
from tests.unit.calendar.test_bookings import FakeGoogle
from tests.unit.control.test_service import (StubCalendar, StubMeeting, client_factory, event, make_service,  # noqa: F401  (client_factory is a fixture)
                                             skip_if_day_ends_within)
from tests.unit.control.test_settings_credentials_api import CONFIG, JobsAdmin, upload

PIN = "1234"
SECRET = "abc8Q~s3cr3t.Value_of-the-client-secret"
TENANT = "0a1b2c3d-aaaa-bbbb-cccc-444455556666"
CLIENT = "9f8e7d6c-aaaa-bbbb-cccc-ddddeeeeffff"
NOT_SET_UP = "Booking at the room's screens is not set up: the room may only read its Microsoft 365 calendar, so book it in Outlook"


@pytest.fixture
def admin(tmp_path):
    helper = JobsAdmin(tmp_path)
    helper.config.write_text(CONFIG)
    return helper


@pytest.fixture
def pins(tmp_path):
    store = PinStore(tmp_path / "settings-pin.json")
    store.set_pin(PIN)
    return store


@pytest.fixture
def unlocked(pins):
    return {"X-Croom-Unlock": pins.unlock(PIN)}


@pytest.fixture
async def client(client_factory, admin, pins):  # noqa: F811
    return await client_factory(make_service(pin_store=pins, admin=admin, config_file=str(admin.config), meeting=StubMeeting()))


def config_of(admin):
    return yaml.safe_load(admin.config.read_text())


# --- the client secret


async def test_the_secret_routes_ask_for_the_pin_first(client, admin):
    for path, kwargs in (("/api/settings/credentials/microsoft/typed", {"json": {"secret": SECRET}}),
                         ("/api/settings/credentials/microsoft", {"data": upload({"client_secret": SECRET})})):
        response = await client.post(path, **kwargs)
        assert response.status == 401 and (await response.json())["error"] == "Enter the PIN", path
    assert admin.calls == []


async def test_a_typed_secret_is_saved_in_a_private_file_outside_the_config_and_never_said_again(client, admin, unlocked, caplog):
    with caplog.at_level(logging.DEBUG):
        response = await client.post("/api/settings/credentials/microsoft/typed", json={"secret": SECRET}, headers=unlocked)
        text = await response.text()
        told = await (await client.get("/api/settings/credentials", headers=unlocked)).text()
        page = await (await client.get("/api/settings/config/calendar", headers=unlocked)).text()
    assert response.status == 200
    body = json.loads(text)
    saved = admin.paths.config_dir / "microsoft-credentials.json"
    assert body["kind"] == "microsoft" and body["summary"] == "Client secret" and body["path"] == str(saved)
    assert body["restart"] is True and body["pending_restart"] is True
    assert json.loads(saved.read_text()) == {"client_secret": SECRET} and (saved.stat().st_mode & 0o777) == 0o600
    assert config_of(admin)["calendar"]["microsoft_credentials_path"] == str(saved)
    assert admin.jobs_asked() == ["save_credential", "write_config"]
    # the secret is in its file and nowhere else: not the config, not an answer, not the journal
    for where in (admin.config.read_text(), text, told, page, caplog.text):
        assert SECRET not in where
    assert json.loads(told)["microsoft"]["summary"] == "Client secret"
    assert "Settings saved the microsoft key: Client secret" in caplog.text


async def test_a_secret_file_is_uploaded_as_the_other_keys_are(client, admin, unlocked):
    response = await client.post("/api/settings/credentials/microsoft", data=upload({"client_secret": SECRET}), headers=unlocked)
    assert response.status == 200 and (await response.json())["summary"] == "Client secret"
    assert json.loads((admin.paths.config_dir / "microsoft-credentials.json").read_text()) == {"client_secret": SECRET}


async def test_a_secret_file_on_a_usb_stick_is_read_by_the_helper(client, admin, unlocked):
    path = admin.stick("room-secret.json", {"client_secret": SECRET})
    response = await client.post("/api/settings/credentials/microsoft/usb", json={"path": path}, headers=unlocked)
    assert response.status == 200 and (await response.json())["summary"] == "Client secret"


@pytest.mark.parametrize("typed, words", [
    ("", "The client secret can't be blank"),
    ("0a1b2c3d-1111-2222-3333-444455556666", "This is the secret's ID, not the secret: copy the Value shown beside it when the secret was made"),
    ("two words", "The client secret is one word of at most 200 characters, as the app registration shows its Value"),
])
async def test_a_typed_secret_that_is_not_one_is_refused_in_words_and_nothing_is_saved(client, admin, unlocked, typed, words):
    response = await client.post("/api/settings/credentials/microsoft/typed", json={"secret": typed}, headers=unlocked)
    assert response.status == 400
    assert await response.json() == {"error": words, "errors": {"secret": words}}
    assert admin.calls == [] and admin.config.read_text() == CONFIG


async def test_the_wrong_key_uploaded_as_the_secret_is_refused_naming_what_it_is(client, admin, unlocked):
    from tests.unit.settings.test_credentials import GOOGLE_KEY
    response = await client.post("/api/settings/credentials/microsoft", data=upload(GOOGLE_KEY), headers=unlocked)
    assert response.status == 400
    assert await response.json() == {"error": "This is a Google service-account key, not a Microsoft 365 client secret"}
    assert not (admin.paths.config_dir / "microsoft-credentials.json").exists()


# --- the Calendar page's settings


async def test_the_calendar_page_offers_the_calendar_and_each_calendars_settings(client, admin, unlocked):
    page = await (await client.get("/api/settings/config/calendar", headers=unlocked)).json()
    fields = {f["path"]: f for f in page["fields"]}
    assert list(fields)[0] == "calendar.providers" and fields["calendar.providers"]["kind"] == "single"
    assert page["values"]["calendar.providers"][0] == "google"
    assert fields["calendar.microsoft_tenant_id"]["when"] == {"path": "calendar.providers", "value": "microsoft"}
    # the booking hours are for either calendar the room books in, and not for a room with none
    assert fields["calendar.booking_start"]["when"] == fields["calendar.booking_end"]["when"] == {
        "path": "calendar.providers", "values": ["google", "microsoft", "caldav"]}
    assert fields["calendar.microsoft_credentials_path"]["kind"] == "credential"


async def test_a_room_is_moved_to_microsoft_365_from_the_page(client, admin, unlocked):
    values = {"calendar.providers": ["microsoft"], "calendar.microsoft_tenant_id": TENANT, "calendar.microsoft_client_id": CLIENT,
              "calendar.microsoft_room_mailbox": "room1@example.com"}
    response = await client.post("/api/settings/config/calendar", json={"values": values}, headers=unlocked)
    assert response.status == 200
    answer = await response.json()
    assert answer["restart"] is True and set(answer["saved"]) == set(values)        # a new calendar is read after a restart
    calendar = config_of(admin)["calendar"]
    assert calendar["providers"] == ["microsoft"] and calendar["microsoft_room_mailbox"] == "room1@example.com"
    assert calendar["google_calendar_id"] == "c_1@resource.calendar.google.com"     # Google's settings are kept for a way back


async def test_a_tenant_that_is_not_one_is_refused_beside_its_field(client, admin, unlocked):
    response = await client.post("/api/settings/config/calendar", json={"values": {"calendar.microsoft_tenant_id": "common"}}, headers=unlocked)
    assert response.status == 400
    assert "calendar.microsoft_tenant_id" in (await response.json())["errors"]
    assert admin.config.read_text() == CONFIG


# --- a calendar the room reads and does not book in


class MicrosoftCalendar(StubCalendar):
    """The calendar service of a Microsoft 365 room whose application may only read the room mailbox: read_only, no RoomBookings, and
    offline_since while a poll has failed."""

    read_only = True
    bookings = None

    def __init__(self, events=(), connected=True, offline_since=None):
        super().__init__(events=events, connected=connected, provider_name="microsoft")
        self.offline_since = offline_since


def teams_booking(event_id="t1", starts_in_minutes=30):
    """As the Microsoft provider gives a Teams meeting: the platform's name and no link."""
    start = datetime.now(timezone.utc) + timedelta(minutes=starts_in_minutes)
    return CalendarEvent(id=event_id, title="Board call", start_time=start, end_time=start + timedelta(minutes=30),
                         meeting_url=None, meeting_platform=MeetingPlatform.MICROSOFT_TEAMS)


async def test_the_status_says_the_calendar_is_read_only_and_carries_no_booking_block(client_factory):  # noqa: F811
    standup = event("e1", "Standup", 30)
    service = make_service(meeting=StubMeeting(), calendar=MicrosoftCalendar(events=[standup]))
    # The status's "next" is the next booking of the room's own day. In the last half hour of the local day a booking 30 minutes
    # ahead is tomorrow's, the status had no "next", and this test failed. So the room's day is set to the booking's day, as
    # TestCalendarWeek sets it in test_service.py: the test then says the same thing at any hour, and is not skipped near midnight.
    service._local_today = lambda: standup.start_time.astimezone().date()
    client = await client_factory(service)
    calendar = (await (await client.get("/api/status")).json())["calendar"]
    assert calendar["provider"] == "microsoft" and calendar["connected"] is True
    assert calendar["read_only"] is True and calendar["booking"] is None and calendar["offline_since"] is None
    assert calendar["next"]["id"] == "e1" and calendar["next"]["joinable"] is True


async def test_while_microsoft_is_out_of_reach_the_status_says_since_when_the_bookings_are_from(client_factory):  # noqa: F811
    skip_if_day_ends_within(1)
    since = datetime.now().astimezone().replace(microsecond=0) - timedelta(minutes=7)
    service = make_service(meeting=StubMeeting(), calendar=MicrosoftCalendar(events=[event("e1", "Standup", 30)], connected=False, offline_since=since))
    client = await client_factory(service)
    calendar = (await (await client.get("/api/status")).json())["calendar"]
    assert calendar["connected"] is False and calendar["offline_since"] == since.isoformat()
    listed = (await (await client.get("/api/calendar/events")).json())["events"]
    assert [e["id"] for e in listed] == ["e1"]                                      # the last good bookings are still served


async def test_a_google_room_and_a_room_with_no_calendar_are_not_read_only(client_factory):  # noqa: F811
    for calendar in (StubCalendar(), None):
        client = await client_factory(make_service(meeting=StubMeeting(), calendar=calendar))
        status = (await (await client.get("/api/status")).json())["calendar"]
        assert status["read_only"] is False and status["offline_since"] is None


async def test_a_teams_booking_is_listed_and_cannot_be_joined(client_factory):  # noqa: F811
    skip_if_day_ends_within(1)
    client = await client_factory(make_service(meeting=StubMeeting(), calendar=MicrosoftCalendar(events=[teams_booking()])))
    [listed] = (await (await client.get("/api/calendar/events")).json())["events"]
    assert listed["title"] == "Board call" and listed["meeting_platform"] == "teams" and listed["joinable"] is False
    response = await client.post("/api/meeting/join", json={"event_id": "t1"})
    assert response.status == 400 and (await response.json())["error"] == "That meeting has no video link"


async def test_every_booking_route_says_that_booking_is_not_set_up_instead_of_failing(client_factory):  # noqa: F811
    client = await client_factory(make_service(meeting=StubMeeting(), calendar=MicrosoftCalendar(events=[event("e1", "Standup", -5)])))
    answers = [await client.get("/api/bookings/slots"),
               await client.post("/api/bookings", json={"start": datetime.now().astimezone().isoformat(), "minutes": 30, "title": "Ben", "source": "room page"}),
               await client.post("/api/bookings/now", json={"minutes": 30, "title": "Ben", "source": "door sign"}),
               await client.post("/api/bookings/e1/end", json={"source": "room page"}),
               await client.post("/api/bookings/e1/cancel", json={"source": "room page"})]
    for response in answers:
        assert response.status == 503 and await response.json() == {"error": NOT_SET_UP}


async def test_a_room_with_no_calendar_keeps_its_own_words(client_factory):  # noqa: F811
    client = await client_factory(make_service(meeting=StubMeeting(), calendar=StubCalendar()))
    response = await client.post("/api/bookings/now", json={"minutes": 30, "title": "Ben", "source": "room page"})
    assert response.status == 503 and (await response.json())["error"] == "Booking needs a calendar for the room, and none is set up"


# --- a Microsoft 365 room whose application may write: booked from its screens as a Google room is (spec 2026-11-29 booking)


class Outlook(FakeGoogle):
    """The room mailbox's calendar behind the real RoomBookings, as the Microsoft provider is to them: the same six methods."""


class BookingMicrosoftCalendar(StubCalendar):
    """The calendar service of a Microsoft 365 room that has proven it may write: its RoomBookings while it may, none (and read_only)
    from the moment a write is refused, as CalendarService does."""

    offline_since = None

    def __init__(self, tmp_path):
        super().__init__(provider_name="microsoft")
        self.outlook = Outlook()
        self.store = RoomBookings(tmp_path / "microsoft" / "bookings.json", tmp_path / "microsoft" / "calendar-cache.json", "Lab",
                                  booking_start="00:00", booking_end="23:45", calendar_name="Outlook", refused=MICROSOFT_REFUSED,
                                  read_only_when_refused=True)
        self.store.attach(self.outlook, "room1@example.com")
        self.store.on_refused = self._refused
        self.read_only = False

    def _refused(self):
        self.read_only = True

    @property
    def bookings(self):
        return None if self.read_only else self.store

    @property
    def events(self):
        return self.store.merge() if not self.read_only else list(self.outlook.events.values())

    @events.setter
    def events(self, value):
        pass

    def get_event_by_id(self, event_id):
        return next((e for e in self.events if e.id == event_id), None)


async def test_a_room_that_may_write_carries_the_booking_block_and_is_not_read_only(client_factory, tmp_path):  # noqa: F811
    client = await client_factory(make_service(meeting=StubMeeting(), calendar=BookingMicrosoftCalendar(tmp_path)))
    calendar = (await (await client.get("/api/status")).json())["calendar"]
    assert calendar["provider"] == "microsoft" and calendar["read_only"] is False
    assert calendar["booking"]["online"] is True and calendar["booking"]["hours"] == {"start": "00:00", "end": "23:45"}
    assert (await client.get("/api/bookings/slots")).status == 200


async def test_use_now_books_in_outlook_and_says_so_when_outlook_is_out_of_reach(client_factory, tmp_path):  # noqa: F811
    room = BookingMicrosoftCalendar(tmp_path)
    client = await client_factory(make_service(meeting=StubMeeting(), calendar=room))
    response = await client.post("/api/bookings/now", json={"minutes": 30, "title": "Ben", "source": "door sign"})
    data = await response.json()
    assert response.status == 201 and data["pending"] is False and data["calendar"] == "Outlook"
    [booked] = room.outlook.events.values()
    assert booked.title == "Ben" and booked.description == "Started on the Lab door sign"
    await client.post(f"/api/bookings/{data['booking']['booking_id']}/end", json={"source": "room page"})
    room.outlook.up = False
    response = await client.post("/api/bookings/now", json={"minutes": 15, "title": "Ana", "source": "door sign"})
    data = await response.json()
    assert response.status == 201 and data["pending"] is True and data["warning"] is None and data["calendar"] == "Outlook"
    assert data["booking"]["pending"] is True


async def test_a_time_just_booked_in_outlook_is_refused_naming_outlook(client_factory, tmp_path):  # noqa: F811
    room = BookingMicrosoftCalendar(tmp_path)
    client = await client_factory(make_service(meeting=StubMeeting(), calendar=room))
    start = datetime.now().astimezone()
    room.outlook.add("Board meeting", start, start + timedelta(hours=1))
    response = await client.post("/api/bookings/now", json={"minutes": 15, "title": "Ben", "source": "door sign"})
    assert response.status == 409 and await response.json() == {"error": "That time was just booked in Outlook: Board meeting"}


async def test_a_write_microsoft_refuses_is_said_in_words_and_the_room_is_read_only_from_then_on(client_factory, tmp_path):  # noqa: F811
    room = BookingMicrosoftCalendar(tmp_path)
    client = await client_factory(make_service(meeting=StubMeeting(), calendar=room))
    booked = await (await client.post("/api/bookings/now", json={"minutes": 60, "title": "Ben", "source": "room page"})).json()
    room.outlook.refuse = True                          # the permission to write is withdrawn
    for path, body in ((f"/api/bookings/{booked['booking']['booking_id']}/end", {"source": "room page"}),):
        response = await client.post(path, json=body)
        assert response.status == 503 and await response.json() == {"error": MICROSOFT_REFUSED}
    calendar = (await (await client.get("/api/status")).json())["calendar"]
    assert calendar["read_only"] is True and calendar["booking"] is None
    [kept] = room.events                                # Outlook still has it, whole
    assert kept.title == "Ben" and kept.end_time - kept.start_time >= timedelta(minutes=45)
    response = await client.post("/api/bookings/now", json={"minutes": 15, "title": "Ana", "source": "door sign"})
    assert response.status == 503 and await response.json() == {"error": NOT_SET_UP}


async def test_the_booking_hours_reach_a_microsoft_room_that_does_not_book_yet(client_factory, tmp_path, admin, pins, unlocked):  # noqa: F811
    """Settings' booking hours apply at once (spec 2026-10-29); a room that is read-only at this moment keeps them for when it books."""
    config = Config()
    config.data_dir = str(tmp_path / "data")
    config.calendar.providers = ["microsoft"]
    config.calendar.microsoft_tenant_id, config.calendar.microsoft_client_id = TENANT, CLIENT
    config.calendar.microsoft_room_mailbox = "room1@example.com"
    calendar = CalendarService.from_config(config)
    assert calendar.read_only is True and calendar.bookings is None
    client = await client_factory(make_service(pin_store=pins, admin=admin, config_file=str(admin.config), meeting=StubMeeting(),
                                               calendar=calendar))
    values = {"calendar.providers": ["microsoft"], "calendar.microsoft_tenant_id": TENANT, "calendar.microsoft_client_id": CLIENT,
              "calendar.microsoft_room_mailbox": "room1@example.com", "calendar.booking_start": "07:00", "calendar.booking_end": "20:00"}
    response = await client.post("/api/settings/config/calendar", json={"values": values}, headers=unlocked)
    assert response.status == 200, await response.text()
    assert calendar._store.state()["hours"] == {"start": "07:00", "end": "20:00"}
