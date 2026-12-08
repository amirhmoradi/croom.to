"""Nextcloud Talk at the room page's API (spec 2026-12-08 Nextcloud Talk): a conversation's public link on one of the room's Nextcloud
servers is joined, and a link to any other host or page is not; a password typed with one goes to the join as a Jitsi password does; a
conversation's link on a host both lists name is Talk's; and Settings holds the platform and the servers. No Nextcloud server is asked
anything here."""

import json

import pytest
import yaml

from croom.calendar.providers.base import MeetingPlatform
from croom.core.config import Config
from croom.meeting.providers.base import MeetingProvider
from croom.meeting.service import MeetingService
from croom.settings.pin import PinStore
from tests.unit.control.test_service import (StubCalendar, StubMeeting, client_factory, event, make_service,  # noqa: F401  (client_factory is a fixture)
                                             skip_if_day_ends_within, wait_until)
from tests.unit.control.test_settings_credentials_api import CONFIG, JobsAdmin

PIN = "1234"
SERVER = "cloud.example.org"
LINK = f"https://{SERVER}/call/abcd1234"


class Taking(MeetingProvider):
    """A provider that takes every link and says who joined it: which of two the meeting service asks first."""

    def __init__(self, platform):
        super().__init__()
        self._platform = platform

    @property
    def name(self):
        return self._platform

    @property
    def display_name(self):
        return self._platform

    def can_handle_url(self, url):  # type: ignore[override]
        return True

    def extract_meeting_id(self, url):  # type: ignore[override]
        return url

    async def initialize(self):
        pass

    async def shutdown(self):
        pass

    async def join_meeting(self, meeting_url, display_name="", camera_on=True, mic_on=True, passcode=None):
        raise RuntimeError(f"joined by {self._platform}")

    async def leave_meeting(self):
        pass

    async def toggle_camera(self):
        return True

    async def toggle_mute(self):
        return False


class TalkRoom(StubMeeting):
    """A room that joins Nextcloud Talk on the servers it names, as MeetingService says them."""

    def __init__(self, servers=(SERVER,), platforms=("zoom", "google_meet", "nextcloud_talk"), jitsi=()):
        super().__init__(platforms=platforms)
        self.nextcloud_talk_domains = list(servers)
        self.jitsi_domains = list(jitsi)


class TestJoin:
    @pytest.mark.parametrize("typed, joined", [
        (LINK, LINK),
        (f"{SERVER}/call/abcd1234", f"https://{SERVER}/call/abcd1234"),            # typed without its scheme
        (f"https://{SERVER}/index.php/call/abcd1234", f"https://{SERVER}/index.php/call/abcd1234"),
        (f"https://{SERVER}/nextcloud/call/abcd1234", f"https://{SERVER}/nextcloud/call/abcd1234"),
    ])
    async def test_a_conversation_on_one_of_the_room_s_servers_is_joined(self, client_factory, typed, joined):
        meeting = TalkRoom()
        client = await client_factory(make_service(meeting=meeting))
        response = await client.post("/api/meeting/join", json={"url": typed})
        assert response.status == 202 and (await response.json())["url"] == joined
        await wait_until(lambda: meeting.joins)
        assert meeting.joins[0][0] == joined

    @pytest.mark.parametrize("url", [
        "https://cloud.partner.example/call/abcd1234",                       # a Nextcloud server, and not one of the room's
        f"https://sub.{SERVER}/call/abcd1234",
        f"https://evil.example/?next=https://{SERVER}/call/abcd1234",
        f"https://{SERVER}/apps/spreed",
        f"https://{SERVER}/call/abcd1234?email=someone%40example.org&access=s3cr3t",   # a personal invitation
        f"https://{SERVER}/",
    ])
    async def test_any_other_link_is_never_joined(self, client_factory, url):
        meeting = TalkRoom()
        client = await client_factory(make_service(meeting=meeting))
        response = await client.post("/api/meeting/join", json={"url": url})
        assert response.status == 400 and (await response.json())["error"] == "Unsupported meeting link"
        assert meeting.joins == []

    async def test_servers_named_with_the_platform_off_join_nothing(self, client_factory):
        meeting = TalkRoom(platforms=("zoom", "google_meet"))
        client = await client_factory(make_service(meeting=meeting))
        assert (await client.post("/api/meeting/join", json={"url": LINK})).status == 400
        assert meeting.joins == []

    async def test_on_a_host_both_lists_name_a_conversation_s_link_is_talk_s(self, client_factory):
        meeting = TalkRoom(platforms=("jitsi", "nextcloud_talk"), jitsi=(SERVER,))
        service = make_service(meeting=meeting)
        await client_factory(service)
        assert service._platform_for(LINK) == "nextcloud_talk"
        assert service._platform_for(f"https://{SERVER}/WeeklyReview") == "jitsi"

    @pytest.mark.parametrize("sent, given", [("s3cret pass", "s3cret pass"), ("  ünïcødé  ", "ünïcødé"), ("", None)])
    async def test_a_password_typed_with_the_link_goes_to_the_join(self, client_factory, sent, given):
        meeting = TalkRoom()
        client = await client_factory(make_service(meeting=meeting))
        assert (await client.post("/api/meeting/join", json={"url": LINK, "passcode": sent})).status == 202
        await wait_until(lambda: meeting.joins)
        assert meeting.joins[0][2] == given

    @pytest.mark.parametrize("typed", ["x" * 65, "two\nlines", 4821])
    async def test_a_password_that_is_not_one_line_is_refused_in_words(self, client_factory, typed):
        meeting = TalkRoom()
        client = await client_factory(make_service(meeting=meeting))
        response = await client.post("/api/meeting/join", json={"url": LINK, "passcode": typed})
        assert response.status == 400
        assert (await response.json())["error"] == "A Nextcloud Talk password is one line of up to 64 characters"
        assert meeting.joins == []

    async def test_talk_s_ask_for_the_password_reaches_the_card_with_the_link(self, client_factory):
        meeting = TalkRoom()
        meeting.fail_with = RuntimeError("Nextcloud Talk needs the conversation's password")
        client = await client_factory(make_service(meeting=meeting))
        assert (await client.post("/api/meeting/join", json={"url": LINK})).status == 202
        await wait_until(lambda: meeting.state.value == "error")
        said = (await (await client.get("/api/status")).json())["meeting"]
        assert said["state"] == "error" and said["error"] == "Nextcloud Talk needs the conversation's password" and said["url"] == LINK

    async def test_the_real_meeting_service_says_the_room_s_servers(self):
        config = Config()
        config.meeting.nextcloud_talk_domains = [SERVER, "nc.example.edu:8443"]
        assert MeetingService(config).nextcloud_talk_domains == [SERVER, "nc.example.edu:8443"]

    async def test_the_real_meeting_service_asks_talk_first_for_a_link_both_lists_take(self):
        service = MeetingService(Config())
        service._providers = {"jitsi": Taking("jitsi"), "nextcloud_talk": Taking("nextcloud_talk")}   # Jitsi named first in the config
        with pytest.raises(RuntimeError, match="^joined by nextcloud_talk$"):
            await service.join_meeting(LINK)

    async def test_a_booking_on_a_listed_server_is_joinable(self, client_factory):
        skip_if_day_ends_within(1)
        ours = event("e1", "Weekly review", 10, url=LINK, platform=MeetingPlatform.NEXTCLOUD_TALK)
        meeting = TalkRoom()
        client = await client_factory(make_service(meeting=meeting, calendar=StubCalendar(events=[ours])))
        status = await (await client.get("/api/status")).json()
        assert "nextcloud_talk" in status["platforms"]
        today = {e["id"]: e for e in (await (await client.get("/api/calendar/events")).json())["events"]}
        assert today["e1"]["joinable"] is True and today["e1"]["meeting_platform"] == "nextcloud_talk"
        assert (await client.post("/api/meeting/join", json={"event_id": "e1"})).status == 202
        await wait_until(lambda: meeting.joins)
        assert meeting.joins[0][0] == LINK


# --- Settings: the platform and the servers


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
    return await client_factory(make_service(pin_store=pins, admin=admin, config_file=str(admin.config), meeting=TalkRoom()))


def config_of(admin):
    return yaml.safe_load(admin.config.read_text())


class TestSettings:
    async def test_the_meetings_page_offers_the_platform_and_the_servers(self, client, unlocked):
        page = await (await client.get("/api/settings/config/meetings", headers=unlocked)).json()
        fields = {field["path"]: field for field in page["fields"]}
        assert {"value": "nextcloud_talk", "label": "Nextcloud Talk"} in fields["meeting.platforms"]["choices"]
        servers = fields["meeting.nextcloud_talk_domains"]
        assert (servers["label"], servers["kind"], servers["max_items"]) == ("Nextcloud Talk servers", "list", 8)
        assert "only conversations open to guests" in servers["help"]
        assert "no page of the call on any other server is opened" in servers["help"]
        assert page["values"]["meeting.nextcloud_talk_domains"] == [] and "nextcloud_talk" not in page["values"]["meeting.platforms"]

    async def test_the_servers_are_saved_as_names_and_nothing_else_is_taken(self, client, admin, unlocked):
        saved = await client.post("/api/settings/config/meetings", headers=unlocked,
                                  json={"values": {"meeting.platforms": ["zoom", "google_meet", "nextcloud_talk"],
                                                   "meeting.nextcloud_talk_domains": ["cloud.example.org", "nc.example.edu:8443"]}})
        assert saved.status == 200, await saved.text()
        assert config_of(admin)["meeting"]["nextcloud_talk_domains"] == ["cloud.example.org", "nc.example.edu:8443"]
        assert config_of(admin)["meeting"]["platforms"] == ["zoom", "google_meet", "nextcloud_talk"]
        for typed in ("https://cloud.example.org", "cloud.example.org/call/abcd1234", "any server", "*.example.org"):
            refused = await client.post("/api/settings/config/meetings", headers=unlocked,
                                        json={"values": {"meeting.nextcloud_talk_domains": [typed]}})
            assert refused.status == 400, typed
            assert "Nextcloud Talk servers: each is a server's name such as cloud.example.org" in json.dumps(await refused.json()), typed
        assert config_of(admin)["meeting"]["nextcloud_talk_domains"] == ["cloud.example.org", "nc.example.edu:8443"]
