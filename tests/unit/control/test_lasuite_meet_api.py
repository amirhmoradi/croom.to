"""La Suite Meet at the room page's API (spec 2026-12-08): a room code on one of the room's La Suite Meet servers is joined, and a link
to any other host or page is not; a passcode typed with one is not used; and Settings holds the platform and the servers. No La Suite
Meet server is asked anything here."""

import json

import pytest
import yaml

from croom.calendar.providers.base import MeetingPlatform
from croom.core.config import Config
from croom.meeting.service import MeetingService
from croom.settings.pin import PinStore
from tests.unit.control.test_service import (StubCalendar, StubMeeting, client_factory, event, make_service,  # noqa: F401  (client_factory is a fixture)
                                             skip_if_day_ends_within, wait_until)
from tests.unit.control.test_settings_credentials_api import CONFIG, JobsAdmin

PIN = "1234"
SERVER = "visio.example.org"
LINK = f"https://{SERVER}/abc-defg-hij"


class LsmRoom(StubMeeting):
    """A room that joins La Suite Meet on the servers it names, as MeetingService says them."""

    def __init__(self, servers=(SERVER,), platforms=("zoom", "google_meet", "lasuite_meet")):
        super().__init__(platforms=platforms)
        self.lasuite_meet_domains = list(servers)


class TestJoin:
    @pytest.mark.parametrize("typed, joined", [
        (LINK, LINK),
        (f"{SERVER}/abc-defg-hij", f"https://{SERVER}/abc-defg-hij"),     # typed without its scheme
        (f"https://{SERVER}/ABCDEFGHIJ", f"https://{SERVER}/ABCDEFGHIJ"),  # the provider opens it as the page writes it
    ])
    async def test_a_code_on_one_of_the_room_s_servers_is_joined(self, client_factory, typed, joined):
        meeting = LsmRoom()
        client = await client_factory(make_service(meeting=meeting))
        response = await client.post("/api/meeting/join", json={"url": typed})
        assert response.status == 202 and (await response.json())["url"] == joined
        await wait_until(lambda: meeting.joins)
        assert meeting.joins[0][0] == joined

    @pytest.mark.parametrize("url", [
        "https://visio.partner.example/abc-defg-hij",                     # a La Suite Meet server, and not one of the room's
        f"https://sub.{SERVER}/abc-defg-hij",
        f"https://evil.example/?next=https://{SERVER}/abc-defg-hij",
        f"https://{SERVER}/feedback",
        f"https://{SERVER}/",
    ])
    async def test_any_other_link_is_never_joined(self, client_factory, url):
        meeting = LsmRoom()
        client = await client_factory(make_service(meeting=meeting))
        response = await client.post("/api/meeting/join", json={"url": url})
        assert response.status == 400 and (await response.json())["error"] == "Unsupported meeting link"
        assert meeting.joins == []

    async def test_servers_named_with_the_platform_off_join_nothing(self, client_factory):
        meeting = LsmRoom(platforms=("zoom", "google_meet"))
        client = await client_factory(make_service(meeting=meeting))
        assert (await client.post("/api/meeting/join", json={"url": LINK})).status == 400
        assert meeting.joins == []

    @pytest.mark.parametrize("typed", ["4821", "two\nlines", "x" * 80, 4821])
    async def test_a_passcode_typed_with_the_link_is_not_used(self, client_factory, typed):
        meeting = LsmRoom()
        client = await client_factory(make_service(meeting=meeting))
        assert (await client.post("/api/meeting/join", json={"url": LINK, "passcode": typed})).status == 202
        await wait_until(lambda: meeting.joins)
        assert meeting.joins[0][2] is None

    async def test_the_real_meeting_service_says_the_room_s_servers(self):
        config = Config()
        config.meeting.lasuite_meet_domains = [SERVER, "meet.example.edu:8443"]
        assert MeetingService(config).lasuite_meet_domains == [SERVER, "meet.example.edu:8443"]

    async def test_a_booking_on_a_listed_server_is_joinable(self, client_factory):
        skip_if_day_ends_within(1)
        ours = event("e1", "Weekly review", 10, url=LINK, platform=MeetingPlatform.LASUITE_MEET)
        meeting = LsmRoom()
        client = await client_factory(make_service(meeting=meeting, calendar=StubCalendar(events=[ours])))
        status = await (await client.get("/api/status")).json()
        assert "lasuite_meet" in status["platforms"]
        today = {e["id"]: e for e in (await (await client.get("/api/calendar/events")).json())["events"]}
        assert today["e1"]["joinable"] is True and today["e1"]["meeting_platform"] == "lasuite_meet"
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
    return await client_factory(make_service(pin_store=pins, admin=admin, config_file=str(admin.config), meeting=LsmRoom()))


def config_of(admin):
    return yaml.safe_load(admin.config.read_text())


class TestSettings:
    async def test_the_meetings_page_offers_the_platform_and_the_servers(self, client, unlocked):
        page = await (await client.get("/api/settings/config/meetings", headers=unlocked)).json()
        fields = {field["path"]: field for field in page["fields"]}
        assert {"value": "lasuite_meet", "label": "La Suite Meet"} in fields["meeting.platforms"]["choices"]
        servers = fields["meeting.lasuite_meet_domains"]
        assert (servers["label"], servers["kind"], servers["max_items"]) == ("La Suite Meet servers", "list", 8)
        # A server's redirect loads before the room reads it: the help never says no page off the list is opened
        assert "a page of the call that leaves them ends the join" in servers["help"] and "is opened" not in servers["help"]
        assert page["values"]["meeting.lasuite_meet_domains"] == [] and "lasuite_meet" not in page["values"]["meeting.platforms"]

    async def test_the_servers_are_saved_as_names_and_nothing_else_is_taken(self, client, admin, unlocked):
        saved = await client.post("/api/settings/config/meetings", headers=unlocked,
                                  json={"values": {"meeting.platforms": ["zoom", "google_meet", "lasuite_meet"],
                                                   "meeting.lasuite_meet_domains": ["visio.example.org", "meet.example.edu:8443"]}})
        assert saved.status == 200, await saved.text()
        assert config_of(admin)["meeting"]["lasuite_meet_domains"] == ["visio.example.org", "meet.example.edu:8443"]
        assert config_of(admin)["meeting"]["platforms"] == ["zoom", "google_meet", "lasuite_meet"]
        for typed in ("https://visio.example.org", "visio.example.org/abc-defg-hij", "any server", "*.example.org"):
            refused = await client.post("/api/settings/config/meetings", headers=unlocked,
                                        json={"values": {"meeting.lasuite_meet_domains": [typed]}})
            assert refused.status == 400, typed
            assert "La Suite Meet servers: each is a server's name such as visio.example.org" in json.dumps(await refused.json()), typed
        assert config_of(admin)["meeting"]["lasuite_meet_domains"] == ["visio.example.org", "meet.example.edu:8443"]
