"""Microsoft Teams at the room page's API (spec 2026-11-29 Teams): a Teams meeting link is joined when the room joins Teams, the two forms
the room recognises and cannot join are refused in words, and any other page on Teams' hosts is not a meeting; Settings holds the
platform, the Azure Communication Services key (saved by the root helper and never read back) and Microsoft's calling library, which the
room downloads only when asked. The root helper is its real jobs on a temporary folder (JobsAdmin); nothing here reaches Microsoft or
npm."""

import json
import logging

import pytest
import yaml

from croom.links import TEAMS_INCOMPLETE, TEAMS_PERSONAL
from croom.meeting import teams_library
from croom.settings.pin import PinStore
from tests.unit.control.test_service import StubMeeting, client_factory, make_service, wait_until  # noqa: F401  (client_factory is a fixture)
from tests.unit.control.test_settings_credentials_api import CONFIG, JobsAdmin, upload

PIN = "1234"
CONTEXT = "%7b%22Tid%22%3a%2272f988bf-0000-0000-0000-000000000000%22%2c%22Oid%22%3a%2211111111-2222-3333-4444-555555555555%22%7d"
LINK = f"https://teams.microsoft.com/l/meetup-join/19%3ameeting_TWVldGluZw%40thread.v2/0?context={CONTEXT}"
SHORT = "https://teams.microsoft.com/meet/123456789012?p=AbCdEf"
ACCESS_KEY = "a2V5IG9mIHRoZSByZXNvdXJjZSwgbmV2ZXIgc2FpZA=="
KEY = {"connection_string": f"endpoint=https://croom-rooms.communication.azure.com/;accesskey={ACCESS_KEY}"}


def teams_room(platforms=("zoom", "google_meet", "teams")):
    return StubMeeting(platforms=platforms)


class TestJoin:
    @pytest.mark.parametrize("typed, joined", [
        (LINK, LINK),
        (SHORT, SHORT),
        ("teams.microsoft.com/meet/123456789012", "https://teams.microsoft.com/meet/123456789012"),
    ])
    async def test_a_teams_meeting_is_joined_when_the_room_joins_teams(self, client_factory, typed, joined):  # noqa: F811
        meeting = teams_room()
        client = await client_factory(make_service(meeting=meeting))
        response = await client.post("/api/meeting/join", json={"url": typed})
        assert response.status == 202, await response.text()
        await wait_until(lambda: meeting.joins)
        assert meeting.joins[0][0] == joined

    async def test_with_the_platform_off_a_teams_link_is_not_joined(self, client_factory):  # noqa: F811
        meeting = teams_room(platforms=("zoom", "google_meet"))
        client = await client_factory(make_service(meeting=meeting))
        response = await client.post("/api/meeting/join", json={"url": LINK})
        assert response.status == 400 and (await response.json())["error"] == "Unsupported meeting link"
        assert meeting.joins == []

    @pytest.mark.parametrize("url, words", [
        ("https://teams.live.com/meet/9876543210987?p=AbCdEfGh", TEAMS_PERSONAL),
        ("https://teams.microsoft.com/l/meetup-join/19%3ameeting_x%40thread.v2/0", TEAMS_INCOMPLETE),
        ("https://teams.microsoft.com/l/channel/19%3aabc%40thread.tacv2/General", "Unsupported meeting link"),
        ("https://teams.microsoft.com/dl/launcher/launcher.html?url=x", "Unsupported meeting link"),
        ("https://teams.microsoft.com.example.org/meet/123456789012", "Unsupported meeting link"),
        ("https://example.org/?next=https://teams.microsoft.com/meet/123456789012", "Unsupported meeting link"),
    ])
    async def test_what_is_not_a_teams_meeting_the_room_can_join_is_said(self, client_factory, url, words):  # noqa: F811
        meeting = teams_room()
        client = await client_factory(make_service(meeting=meeting))
        response = await client.post("/api/meeting/join", json={"url": url})
        assert response.status == 400 and (await response.json())["error"] == words
        assert meeting.joins == []

    async def test_a_teams_booking_is_joinable_only_when_the_room_joins_teams(self, client_factory):  # noqa: F811
        on = make_service(meeting=teams_room())
        off = make_service(meeting=teams_room(platforms=("zoom",)))
        assert on._platform_for(LINK) == "teams" and off._platform_for(LINK) is None
        assert on._platform_for("https://teams.live.com/meet/9876543210987") is None


# --- Settings: the platform, the key, the library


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
async def client(client_factory, admin, pins, tmp_path):  # noqa: F811
    return await client_factory(make_service(pin_store=pins, admin=admin, config_file=str(admin.config), meeting=teams_room(),
                                             data_dir=str(tmp_path / "data")))


def config_of(admin):
    return yaml.safe_load(admin.config.read_text())


class TestSettings:
    async def test_the_meetings_page_offers_microsoft_teams_and_its_key(self, client, unlocked):
        page = await (await client.get("/api/settings/config/meetings", headers=unlocked)).json()
        fields = {field["path"]: field for field in page["fields"]}
        assert {"value": "teams", "label": "Microsoft Teams"} in fields["meeting.platforms"]["choices"]
        assert "Microsoft Teams the Teams key and Microsoft's calling library" in fields["meeting.platforms"]["help"]
        key = fields["meeting.teams_credentials_path"]
        assert (key["label"], key["kind"]) == ("Teams key", "credential")
        assert "teams" not in page["values"]["meeting.platforms"]

    async def test_an_uploaded_key_is_saved_in_a_private_file_outside_the_config_and_never_said_again(self, client, admin, unlocked, caplog):
        with caplog.at_level(logging.DEBUG):
            response = await client.post("/api/settings/credentials/teams", data=upload(KEY), headers=unlocked)
            text = await response.text()
            told = await (await client.get("/api/settings/credentials", headers=unlocked)).text()
        assert response.status == 200, text
        body = json.loads(text)
        saved = admin.paths.config_dir / "teams-credentials.json"
        assert body["kind"] == "teams" and body["summary"] == "Key for croom-rooms" and body["path"] == str(saved)
        assert json.loads(saved.read_text()) == KEY and (saved.stat().st_mode & 0o777) == 0o600
        assert config_of(admin)["meeting"]["teams_credentials_path"] == str(saved)
        for where in (text, told, admin.config.read_text(), caplog.text):
            assert ACCESS_KEY not in where
        assert json.loads(told)["teams"]["summary"] == "Key for croom-rooms"

    async def test_a_file_that_is_not_a_teams_key_is_refused_naming_what_it_is(self, client, admin, unlocked):
        response = await client.post("/api/settings/credentials/teams", data=upload({"sdk_client_id": "a", "sdk_client_secret": "b"}),
                                     headers=unlocked)
        assert response.status == 400 and "This is a Zoom credentials file, not a Teams key" in (await response.json())["error"]
        assert not (admin.paths.config_dir / "teams-credentials.json").exists()

    async def test_the_library_routes_ask_for_the_pin_first(self, client):
        assert (await client.get("/api/settings/teams-library")).status == 401
        assert (await client.post("/api/settings/teams-library", json={})).status == 401

    async def test_the_library_is_not_there_until_it_is_downloaded_and_then_it_is(self, client, unlocked, tmp_path, monkeypatch):
        state = await (await client.get("/api/settings/teams-library", headers=unlocked)).json()
        assert state["installed"] is False and state["version"] == "2.0.0" and state["package"] == "@azure/communication-calling"
        asked = []

        async def download(data_dir, *args, **kwargs):     # a stand-in for npm: what the room keeps after a good download
            asked.append(data_dir)
            teams_library.keep(data_dir, {"sdk.bundle.js": b"window.library = 1;", "LICENSE": b"terms"})
            return teams_library.library_state(data_dir)

        monkeypatch.setattr(teams_library, "download", download)
        response = await client.post("/api/settings/teams-library", json={}, headers=unlocked)
        assert response.status == 200 and (await response.json())["installed"] is True
        assert [str(d) for d in asked] == [str(tmp_path / "data")]
        assert (await (await client.get("/api/settings/teams-library", headers=unlocked)).json())["installed"] is True

    async def test_a_download_that_fails_is_said_in_words(self, client, unlocked, monkeypatch):
        async def refuse(data_dir, *args, **kwargs):
            raise teams_library.TeamsLibraryError("The room could not reach npm's registry (ClientConnectorError): check its internet connection")

        monkeypatch.setattr(teams_library, "download", refuse)
        response = await client.post("/api/settings/teams-library", json={}, headers=unlocked)
        assert response.status == 502 and "could not reach npm's registry" in (await response.json())["error"]
