"""BigBlueButton at the room page's API (spec 2026-12-07): a link on one of the room's BigBlueButton servers, in a form the room
joins, is joined, and a link to any other host is not; an access code is any one line, as a Jitsi password; the meeting block says
what a waiting room waits for; and Settings holds the platform and the servers. No BigBlueButton server is asked anything here."""

import json
import logging

import pytest
import yaml

from croom.calendar.providers.base import MeetingPlatform
from croom.core.config import Config
from croom.meeting.providers.base import MeetingInfo, MeetingState
from croom.meeting.service import MeetingService
from croom.settings.pin import PinStore
from tests.unit.control.test_service import (StubCalendar, StubMeeting, client_factory, event, make_service,  # noqa: F401  (client_factory is a fixture)
                                             skip_if_day_ends_within, wait_until)
from tests.unit.control.test_settings_credentials_api import CONFIG, JobsAdmin

PIN = "1234"
SERVER = "bbb.example.org"
LINK = f"https://{SERVER}/rooms/abc-def-ghi/join"
SIGNED = f"https://{SERVER}/bigbluebutton/api/join?fullName=Room&meetingID=m1&password=ap&checksum=abc123"


class BbbRoom(StubMeeting):
    """A room that joins BigBlueButton on the servers it names, as MeetingService says them."""

    def __init__(self, servers=(SERVER,), platforms=("zoom", "google_meet", "bigbluebutton")):
        super().__init__(platforms=platforms)
        self.bigbluebutton_domains = list(servers)


class TestJoin:
    @pytest.mark.parametrize("typed, joined", [
        (LINK, LINK),
        (f"{SERVER}/rooms/abc-def-ghi", f"https://{SERVER}/rooms/abc-def-ghi"),     # typed without its scheme
        (SIGNED, SIGNED),
    ])
    async def test_a_link_on_one_of_the_room_s_servers_is_joined(self, client_factory, typed, joined):
        meeting = BbbRoom()
        client = await client_factory(make_service(meeting=meeting))
        response = await client.post("/api/meeting/join", json={"url": typed})
        assert response.status == 202 and (await response.json())["url"] == joined
        await wait_until(lambda: meeting.joins)
        assert meeting.joins[0][0] == joined

    @pytest.mark.parametrize("url", [
        "https://bbb.partner.example/rooms/abc-def-ghi/join",             # a BigBlueButton server, and not one of the room's
        f"https://sub.{SERVER}/rooms/abc-def-ghi/join",
        f"https://evil.example/?next=https://{SERVER}/rooms/abc-def-ghi/join",
        f"https://{SERVER}/b/ana-x7k-2pq",                                 # Greenlight 2
        f"https://{SERVER}/html5client/join?sessionToken=abc",             # one person's session
        f"https://{SERVER}/",
    ])
    async def test_any_other_link_is_never_joined(self, client_factory, url):
        meeting = BbbRoom()
        client = await client_factory(make_service(meeting=meeting))
        response = await client.post("/api/meeting/join", json={"url": url})
        assert response.status == 400 and (await response.json())["error"] == "Unsupported meeting link"
        assert meeting.joins == []

    async def test_servers_named_with_the_platform_off_join_nothing(self, client_factory):
        meeting = BbbRoom(platforms=("zoom", "google_meet"))
        client = await client_factory(make_service(meeting=meeting))
        assert (await client.post("/api/meeting/join", json={"url": LINK})).status == 400
        assert meeting.joins == []

    async def test_the_real_meeting_service_says_the_room_s_servers(self):
        config = Config()
        config.meeting.bigbluebutton_domains = [SERVER, "gl.example.edu:8443"]
        assert MeetingService(config).bigbluebutton_domains == [SERVER, "gl.example.edu:8443"]

    async def test_a_booking_on_a_listed_server_is_joinable(self, client_factory):
        skip_if_day_ends_within(1)
        ours = event("e1", "Weekly review", 10, url=LINK, platform=MeetingPlatform.BIGBLUEBUTTON)
        meeting = BbbRoom()
        client = await client_factory(make_service(meeting=meeting, calendar=StubCalendar(events=[ours])))
        status = await (await client.get("/api/status")).json()
        assert "bigbluebutton" in status["platforms"]
        today = {e["id"]: e for e in (await (await client.get("/api/calendar/events")).json())["events"]}
        assert today["e1"]["joinable"] is True and today["e1"]["meeting_platform"] == "bigbluebutton"
        assert (await client.post("/api/meeting/join", json={"event_id": "e1"})).status == 202
        await wait_until(lambda: meeting.joins)
        assert meeting.joins[0][0] == LINK


class TestAccessCode:
    @pytest.mark.parametrize("typed, sent", [("k3x9qa", "k3x9qa"), ("  our room's word!  ", "our room's word!"), ("", None), (None, None)])
    async def test_an_access_code_is_any_one_line(self, client_factory, typed, sent):
        meeting = BbbRoom()
        client = await client_factory(make_service(meeting=meeting))
        response = await client.post("/api/meeting/join", json={"url": LINK, "passcode": typed})
        assert response.status == 202
        await wait_until(lambda: meeting.joins)
        assert meeting.joins[0][2] == sent

    @pytest.mark.parametrize("typed", ["x" * 65, "two\nlines", 4821])
    async def test_an_access_code_that_is_not_one_line_is_refused_in_words(self, client_factory, typed):
        meeting = BbbRoom()
        client = await client_factory(make_service(meeting=meeting))
        response = await client.post("/api/meeting/join", json={"url": LINK, "passcode": typed})
        assert response.status == 400
        assert (await response.json())["error"] == "A BigBlueButton access code is one line of up to 64 characters"
        assert meeting.joins == []

    async def test_greenlight_s_refusal_over_the_code_reaches_the_card_with_the_link(self, client_factory):
        meeting = BbbRoom()
        meeting.fail_with = RuntimeError("BigBlueButton needs the room's access code")
        client = await client_factory(make_service(meeting=meeting))
        assert (await client.post("/api/meeting/join", json={"url": LINK})).status == 202
        await wait_until(lambda: meeting.state.value == "error")
        said = (await (await client.get("/api/status")).json())["meeting"]
        assert said["state"] == "error" and said["error"] == "BigBlueButton needs the room's access code" and said["url"] == LINK

    @pytest.mark.parametrize("url, journaled", [
        (SIGNED, "the BigBlueButton meeting m1 on bbb.example.org"),
        (LINK, "the BigBlueButton room abc-def-ghi on bbb.example.org"),
    ])
    async def test_a_failed_join_is_written_to_the_journal_without_the_link_s_signature(self, client_factory, caplog, url, journaled):
        # a signed link's checksum lets anyone who reads it join as whom it names, a moderator's link with a moderator's rights
        caplog.set_level(logging.ERROR)
        meeting = BbbRoom()
        meeting.fail_with = RuntimeError("The meeting is full")
        client = await client_factory(make_service(meeting=meeting))
        assert (await client.post("/api/meeting/join", json={"url": url})).status == 202
        await wait_until(lambda: "Join failed for" in caplog.text)
        assert f"Join failed for {journaled}: The meeting is full" in caplog.text
        assert "abc123" not in caplog.text and "checksum" not in caplog.text


class TestWaiting:
    async def test_the_meeting_block_says_what_a_waiting_room_waits_for(self, client_factory):
        meeting = BbbRoom()
        client = await client_factory(make_service(meeting=meeting))
        meeting.current_meeting = MeetingInfo(platform="bigbluebutton", meeting_id="abc-def-ghi", meeting_url=LINK, waiting="start")
        meeting.state = MeetingState.IN_LOBBY
        said = (await (await client.get("/api/status")).json())["meeting"]
        assert (said["state"], said["waiting"]) == ("in_lobby", "start")
        meeting.state = MeetingState.CONNECTED
        said = (await (await client.get("/api/status")).json())["meeting"]
        assert said["waiting"] is None      # said only while waiting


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
    return await client_factory(make_service(pin_store=pins, admin=admin, config_file=str(admin.config), meeting=BbbRoom()))


def config_of(admin):
    return yaml.safe_load(admin.config.read_text())


class TestSettings:
    async def test_the_meetings_page_offers_the_platform_and_the_servers(self, client, unlocked):
        page = await (await client.get("/api/settings/config/meetings", headers=unlocked)).json()
        fields = {field["path"]: field for field in page["fields"]}
        assert {"value": "bigbluebutton", "label": "BigBlueButton"} in fields["meeting.platforms"]["choices"]
        servers = fields["meeting.bigbluebutton_domains"]
        assert (servers["label"], servers["kind"], servers["max_items"]) == ("BigBlueButton servers", "list", 8)
        # A server's redirect loads before the room reads it: the help never says no page off the list is opened
        assert "a page of the meeting that leaves them ends the join" in servers["help"] and "is opened" not in servers["help"]
        assert page["values"]["meeting.bigbluebutton_domains"] == [] and "bigbluebutton" not in page["values"]["meeting.platforms"]

    async def test_the_servers_are_saved_as_names_and_nothing_else_is_taken(self, client, admin, unlocked):
        saved = await client.post("/api/settings/config/meetings", headers=unlocked,
                                  json={"values": {"meeting.platforms": ["zoom", "google_meet", "bigbluebutton"],
                                                   "meeting.bigbluebutton_domains": ["bbb.example.org", "gl.example.edu:8443"]}})
        assert saved.status == 200, await saved.text()
        assert config_of(admin)["meeting"]["bigbluebutton_domains"] == ["bbb.example.org", "gl.example.edu:8443"]
        assert config_of(admin)["meeting"]["platforms"] == ["zoom", "google_meet", "bigbluebutton"]
        for typed in ("https://bbb.example.org", "bbb.example.org/rooms/abc", "any server", "*.example.org"):
            refused = await client.post("/api/settings/config/meetings", headers=unlocked,
                                        json={"values": {"meeting.bigbluebutton_domains": [typed]}})
            assert refused.status == 400, typed
            assert "BigBlueButton servers: each is a server's name such as bbb.example.org" in json.dumps(await refused.json()), typed
        assert config_of(admin)["meeting"]["bigbluebutton_domains"] == ["bbb.example.org", "gl.example.edu:8443"]
