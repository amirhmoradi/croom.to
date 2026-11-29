"""A room that reads a Microsoft 365 calendar, at the room page's API (spec 2026-11-29): the client secret saved from Settings (typed, or a
file) and never read back; the Calendar page's settings; and the status and the booking routes of a calendar the room reads and does not
book in. The root helper is its real jobs on a temporary folder (JobsAdmin); Microsoft itself is never asked anything here."""

import json
import logging
from datetime import datetime, timedelta, timezone

import pytest
import yaml

from croom.calendar.providers.base import CalendarEvent, MeetingPlatform
from croom.settings.pin import PinStore
from tests.unit.control.test_service import (StubCalendar, StubMeeting, client_factory, event, make_service,  # noqa: F401  (client_factory is a fixture)
                                             skip_if_day_ends_within)
from tests.unit.control.test_settings_credentials_api import CONFIG, JobsAdmin, upload

PIN = "1234"
SECRET = "abc8Q~s3cr3t.Value_of-the-client-secret"
TENANT = "0a1b2c3d-aaaa-bbbb-cccc-444455556666"
CLIENT = "9f8e7d6c-aaaa-bbbb-cccc-ddddeeeeffff"
NEEDS_GOOGLE = "Booking at the room's screens needs Google Calendar: this room reads a Microsoft 365 calendar, so book it in Outlook"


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
    assert fields["calendar.booking_start"]["when"] == {"path": "calendar.providers", "value": "google"}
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
    """The calendar service of a room that reads Microsoft 365: read_only, no RoomBookings, and offline_since while a poll has failed."""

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
    client = await client_factory(make_service(meeting=StubMeeting(), calendar=MicrosoftCalendar(events=[event("e1", "Standup", 30)])))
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


async def test_every_booking_route_says_that_booking_needs_google_instead_of_failing(client_factory):  # noqa: F811
    client = await client_factory(make_service(meeting=StubMeeting(), calendar=MicrosoftCalendar(events=[event("e1", "Standup", -5)])))
    answers = [await client.get("/api/bookings/slots"),
               await client.post("/api/bookings", json={"start": datetime.now().astimezone().isoformat(), "minutes": 30, "title": "Ben", "source": "room page"}),
               await client.post("/api/bookings/now", json={"minutes": 30, "title": "Ben", "source": "door sign"}),
               await client.post("/api/bookings/e1/end", json={"source": "room page"}),
               await client.post("/api/bookings/e1/cancel", json={"source": "room page"})]
    for response in answers:
        assert response.status == 503 and await response.json() == {"error": NEEDS_GOOGLE}


async def test_a_room_with_no_calendar_keeps_its_own_words(client_factory):  # noqa: F811
    client = await client_factory(make_service(meeting=StubMeeting(), calendar=StubCalendar()))
    response = await client.post("/api/bookings/now", json={"minutes": 30, "title": "Ben", "source": "room page"})
    assert response.status == 503 and (await response.json())["error"] == "Booking needs the room's Google Calendar, and none is set up"
