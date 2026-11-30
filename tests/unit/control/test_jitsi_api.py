"""Jitsi Meet at the room page's API (spec 2026-11-29): a link on one of the room's Jitsi Meet servers is joined, and a link to any
other host is not; a Jitsi password is any one line, where Zoom's passcode keeps its alphabet; and Settings holds the platform,
the servers and a secured server's key, which is saved by the root helper and never read back. The root helper is its real jobs on
a temporary folder (JobsAdmin); no Jitsi server is asked anything here."""

import json
import logging

import pytest
import yaml

from croom.calendar.providers.base import MeetingPlatform
from croom.core.config import Config
from croom.meeting.service import MeetingService
from croom.settings.pin import PinStore
from tests.unit.control.test_service import (StubCalendar, StubMeeting, client_factory, event, make_service,  # noqa: F401  (client_factory is a fixture)
                                             skip_if_day_ends_within, wait_until)
from tests.unit.control.test_settings_credentials_api import CONFIG, JobsAdmin, upload

PIN = "1234"
SERVER = "meet.example.org"
LINK = f"https://{SERVER}/WeeklyReview"
SECRET = "s3cret-of-the-server"
KEY = {"domain": SERVER, "app_id": "croom", "app_secret": SECRET}


class JitsiRoom(StubMeeting):
    """A room that joins Jitsi Meet on the servers it names, as MeetingService says them."""

    def __init__(self, servers=(SERVER,), platforms=("zoom", "google_meet", "jitsi")):
        super().__init__(platforms=platforms)
        self.jitsi_domains = list(servers)


# --- the join route


class TestJoin:
    @pytest.mark.parametrize("typed, joined", [
        (LINK, LINK),
        (f"{SERVER}/WeeklyReview", LINK),                                   # typed without its scheme
        (f"  https://{SERVER}/sales/WeeklyReview ", f"https://{SERVER}/sales/WeeklyReview"),
    ])
    async def test_a_link_on_one_of_the_room_s_servers_is_joined(self, client_factory, typed, joined):
        meeting = JitsiRoom()
        client = await client_factory(make_service(meeting=meeting))
        response = await client.post("/api/meeting/join", json={"url": typed})
        assert response.status == 202 and (await response.json())["url"] == joined
        await wait_until(lambda: meeting.joins)
        assert meeting.joins[0][0] == joined

    @pytest.mark.parametrize("url", [
        "https://jitsi.partner.example/WeeklyReview",                      # a Jitsi server, and not one of the room's
        "https://meet.jit.si/WeeklyReview",                                # the public service is not guessed
        f"https://sub.{SERVER}/WeeklyReview",
        f"https://{SERVER}.evil.example/WeeklyReview",
        f"https://evil.example/{SERVER}/WeeklyReview",
        f"https://{SERVER}@evil.example/WeeklyReview",
        f"https://evil.example/?next=https://{SERVER}/WeeklyReview",
        f"https://{SERVER}:8443/WeeklyReview",
        f"https://{SERVER}/",                                              # the server, and no meeting
    ])
    async def test_a_link_to_any_other_host_is_never_joined(self, client_factory, url):
        meeting = JitsiRoom()
        client = await client_factory(make_service(meeting=meeting))
        response = await client.post("/api/meeting/join", json={"url": url})
        assert response.status == 400 and (await response.json())["error"] == "Unsupported meeting link"
        assert meeting.joins == []

    async def test_a_room_that_names_no_server_joins_no_jitsi_link(self, client_factory):
        meeting = JitsiRoom(servers=())
        client = await client_factory(make_service(meeting=meeting))
        assert (await client.post("/api/meeting/join", json={"url": LINK})).status == 400
        assert meeting.joins == []

    async def test_servers_named_with_the_platform_off_join_nothing(self, client_factory):
        meeting = JitsiRoom(platforms=("zoom", "google_meet"))
        client = await client_factory(make_service(meeting=meeting))
        assert (await client.post("/api/meeting/join", json={"url": LINK})).status == 400
        assert meeting.joins == []

    async def test_a_room_without_the_list_is_as_it_was(self, client_factory):
        meeting = StubMeeting()         # (a meeting service that says nothing of Jitsi servers)
        client = await client_factory(make_service(meeting=meeting))
        assert (await client.post("/api/meeting/join", json={"url": LINK})).status == 400
        assert (await client.post("/api/meeting/join", json={"url": "https://zoom.us/j/98765432100"})).status == 202

    async def test_the_real_meeting_service_says_the_room_s_servers(self):
        config = Config()
        config.meeting.jitsi_domains = [SERVER, "jitsi.example.com:8443"]
        assert MeetingService(config).jitsi_domains == [SERVER, "jitsi.example.com:8443"]

    async def test_the_platform_is_in_the_status_and_a_booking_on_a_listed_server_is_joinable(self, client_factory):
        skip_if_day_ends_within(1)
        ours = event("e1", "Weekly review", 10, url=LINK, platform=MeetingPlatform.JITSI)
        theirs = event("e2", "Partner call", 20, url="https://jitsi.partner.example/Call", platform=MeetingPlatform.UNKNOWN)
        meeting = JitsiRoom()
        client = await client_factory(make_service(meeting=meeting, calendar=StubCalendar(events=[ours, theirs])))
        status = await (await client.get("/api/status")).json()
        assert "jitsi" in status["platforms"]
        today = {e["id"]: e for e in (await (await client.get("/api/calendar/events")).json())["events"]}
        assert today["e1"]["joinable"] is True and today["e1"]["meeting_platform"] == "jitsi"
        assert today["e2"]["joinable"] is False
        assert (await client.post("/api/meeting/join", json={"event_id": "e2"})).status == 400
        assert (await client.post("/api/meeting/join", json={"event_id": "e1"})).status == 202
        await wait_until(lambda: meeting.joins)
        assert meeting.joins[0][0] == LINK and meeting.joins[0][2] is None


class TestPassword:
    @pytest.mark.parametrize("typed, sent", [("4821", "4821"), ("  our room's word!  ", "our room's word!"), ("mot de passe é", "mot de passe é"),
                                             ("x" * 64, "x" * 64), ("", None), ("   ", None), (None, None)])
    async def test_a_jitsi_password_is_any_one_line(self, client_factory, typed, sent):
        meeting = JitsiRoom()
        client = await client_factory(make_service(meeting=meeting))
        response = await client.post("/api/meeting/join", json={"url": LINK, "passcode": typed})
        assert response.status == 202
        await wait_until(lambda: meeting.joins)
        assert meeting.joins[0][2] == sent

    @pytest.mark.parametrize("typed", ["x" * 65, "two\nlines", "a\tb", 4821, ["4821"]])
    async def test_a_jitsi_password_that_is_not_one_line_is_refused_in_words(self, client_factory, typed):
        meeting = JitsiRoom()
        client = await client_factory(make_service(meeting=meeting))
        response = await client.post("/api/meeting/join", json={"url": LINK, "passcode": typed})
        assert response.status == 400
        assert (await response.json())["error"] == "A Jitsi Meet password is one line of up to 64 characters"
        assert meeting.joins == []

    async def test_a_zoom_passcode_keeps_its_own_alphabet(self, client_factory):
        meeting = JitsiRoom()
        client = await client_factory(make_service(meeting=meeting))
        response = await client.post("/api/meeting/join", json={"url": "https://zoom.us/j/98765432100", "passcode": "our room's word!"})
        assert response.status == 400 and (await response.json())["error"] == "Passcode must be letters, digits or @-_*, up to 32"
        # and a passcode that is no platform's is refused for a link that is no platform's, as before, by its passcode
        response = await client.post("/api/meeting/join", json={"url": "https://example.com/x", "passcode": "our room's word!"})
        assert response.status == 400 and (await response.json())["error"] == "Passcode must be letters, digits or @-_*, up to 32"
        assert meeting.joins == []

    async def test_jitsi_s_refusal_over_the_password_reaches_the_card_with_the_link(self, client_factory):
        meeting = JitsiRoom()
        meeting.fail_with = RuntimeError("Jitsi needs the meeting password")
        client = await client_factory(make_service(meeting=meeting))
        assert (await client.post("/api/meeting/join", json={"url": LINK})).status == 202
        await wait_until(lambda: meeting.joins)

        async def block():
            return (await (await client.get("/api/status")).json())["meeting"]

        await wait_until(lambda: meeting.state.value == "error")
        said = await block()
        assert said["state"] == "error" and said["error"] == "Jitsi needs the meeting password" and said["url"] == LINK


# --- Settings: the platform, the servers, the key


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
    return await client_factory(make_service(pin_store=pins, admin=admin, config_file=str(admin.config), meeting=JitsiRoom()))


def config_of(admin):
    return yaml.safe_load(admin.config.read_text())


class TestSettings:
    async def test_the_meetings_page_offers_the_platform_the_servers_and_the_key(self, client, unlocked):
        page = await (await client.get("/api/settings/config/meetings", headers=unlocked)).json()
        fields = {field["path"]: field for field in page["fields"]}
        assert {"value": "jitsi", "label": "Jitsi Meet"} in fields["meeting.platforms"]["choices"]
        servers = fields["meeting.jitsi_domains"]
        assert (servers["label"], servers["kind"], servers["max_items"]) == ("Jitsi Meet servers", "list", 8)
        assert "a link to any other server is never opened" in servers["help"]
        assert (fields["meeting.jitsi_credentials_path"]["label"], fields["meeting.jitsi_credentials_path"]["kind"]) == ("Jitsi server key", "credential")
        assert page["values"]["meeting.jitsi_domains"] == [] and "jitsi" not in page["values"]["meeting.platforms"]

    async def test_the_servers_are_saved_as_names_and_nothing_else_is_taken(self, client, admin, unlocked):
        saved = await client.post("/api/settings/config/meetings", headers=unlocked,
                                  json={"values": {"meeting.platforms": ["zoom", "google_meet", "jitsi"],
                                                   "meeting.jitsi_domains": ["meet.example.org", "jitsi.example.com:8443"]}})
        assert saved.status == 200, await saved.text()
        assert config_of(admin)["meeting"]["jitsi_domains"] == ["meet.example.org", "jitsi.example.com:8443"]
        assert config_of(admin)["meeting"]["platforms"] == ["zoom", "google_meet", "jitsi"]
        for typed in ("https://meet.example.org", "meet.example.org/WeeklyReview", "any server", "*.example.org", "someone@meet.example.org"):
            refused = await client.post("/api/settings/config/meetings", headers=unlocked, json={"values": {"meeting.jitsi_domains": [typed]}})
            body = await refused.json()
            assert refused.status == 400, typed
            assert "Jitsi Meet servers: each is a server's name such as meet.example.org, without https:// and without a meeting's name" in json.dumps(body), typed
        assert config_of(admin)["meeting"]["jitsi_domains"] == ["meet.example.org", "jitsi.example.com:8443"]

    async def test_the_key_routes_ask_for_the_pin_first(self, client, admin):
        response = await client.post("/api/settings/credentials/jitsi", data=upload(KEY))
        assert response.status == 401 and (await response.json())["error"] == "Enter the PIN"
        assert admin.calls == []

    async def test_an_uploaded_key_is_saved_in_a_private_file_outside_the_config_and_never_said_again(self, client, admin, unlocked, caplog):
        with caplog.at_level(logging.DEBUG):
            response = await client.post("/api/settings/credentials/jitsi", data=upload(KEY), headers=unlocked)
            text = await response.text()
            told = await (await client.get("/api/settings/credentials", headers=unlocked)).text()
            page = await (await client.get("/api/settings/config/meetings", headers=unlocked)).text()
        assert response.status == 200, text
        body = json.loads(text)
        saved = admin.paths.config_dir / "jitsi-credentials.json"
        assert body["kind"] == "jitsi" and body["summary"] == "Application croom on meet.example.org" and body["path"] == str(saved)
        assert body["restart"] is True
        assert json.loads(saved.read_text()) == KEY and (saved.stat().st_mode & 0o777) == 0o600
        assert config_of(admin)["meeting"]["jitsi_credentials_path"] == str(saved)
        assert SECRET not in admin.config.read_text()
        for where in (text, told, page, caplog.text):
            assert SECRET not in where
        assert json.loads(told)["jitsi"]["summary"] == "Application croom on meet.example.org"

    async def test_a_ready_made_token_is_a_key_too(self, client, unlocked):
        token = "eyJhbGciOiJSUzI1NiJ9.eyJyb29tIjoiKiJ9.c2lnbmVkLWVsc2V3aGVyZQ"
        response = await client.post("/api/settings/credentials/jitsi", data=upload({"domain": SERVER, "token": token}), headers=unlocked)
        text = await response.text()
        assert response.status == 200 and json.loads(text)["summary"] == "Token for meet.example.org" and token not in text

    async def test_a_key_from_a_usb_stick_is_saved_the_same_way(self, client, admin, unlocked):
        stick = admin.stick("jitsi-key.json", json.dumps(KEY))
        response = await client.post("/api/settings/credentials/jitsi/usb", json={"path": str(stick)}, headers=unlocked)
        assert response.status == 200, await response.text()
        assert json.loads((admin.paths.config_dir / "jitsi-credentials.json").read_text()) == KEY

    @pytest.mark.parametrize("content, words", [
        ({"domain": SERVER, "app_id": "croom"}, "This is not a Jitsi server key: app_secret missing or still REPLACE"),
        ({"app_id": "croom", "app_secret": SECRET}, "This is not a Jitsi server key: it does not name its server"),
        ({"sdk_client_id": "abc", "sdk_client_secret": "def"}, "This is a Zoom credentials file, not a Jitsi server key"),
        ({"type": "service_account", "client_email": "x@y", "private_key": "k"}, "This is a Google service-account key, not a Jitsi server key"),
    ])
    async def test_a_file_that_is_not_a_jitsi_key_is_refused_naming_what_it_is(self, client, admin, unlocked, content, words):
        response = await client.post("/api/settings/credentials/jitsi", data=upload(content), headers=unlocked)
        text = await response.text()
        assert response.status == 400 and words in json.loads(text)["error"] and SECRET not in text
        assert not (admin.paths.config_dir / "jitsi-credentials.json").exists()

    async def test_a_jitsi_key_is_not_taken_for_another_kind_of_key(self, client, unlocked):
        response = await client.post("/api/settings/credentials/zoom", data=upload(KEY), headers=unlocked)
        assert response.status == 400 and "This is a Jitsi server key, not" not in (await response.text())      # Zoom's own words for it
        response = await client.post("/api/settings/credentials/microsoft", data=upload(KEY), headers=unlocked)
        assert response.status == 400 and "This is a Jitsi server key, not a Microsoft 365 client secret" in (await response.json())["error"]
