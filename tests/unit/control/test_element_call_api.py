"""Element Call at the room page's API (spec 2026-12-08 Element Call): a call on one of the room's Element Call servers is joined, and a
link to any other host or page is not; a passcode typed with one is not used; a failed join's journal line names the call, never its
key; and Settings holds the platform, the servers and the room's account. No Element Call server is asked anything here."""

import json
import logging

import pytest
import yaml

from croom.calendar.providers.base import MeetingPlatform
from croom.core.config import Config
from croom.meeting.providers.base import MeetingInfo, MeetingState
from croom.meeting.providers.element_call import AgreementNeeded
from croom.meeting.service import MeetingService
from croom.settings.pin import PinStore
from tests.unit.control.test_service import (StubCalendar, StubMeeting, client_factory, event, make_service,  # noqa: F401  (client_factory is a fixture)
                                             skip_if_day_ends_within, wait_until)
from tests.unit.control.test_settings_credentials_api import CONFIG, JobsAdmin

PIN = "1234"
SERVER = "call.example.org"
KEY = "Xy7secretCallKey"
LINK = f"https://{SERVER}/room/#/standup?roomId=!abc123:example.org&password={KEY}"


class EcRoom(StubMeeting):
    """A room that joins Element Call on the servers it names, as MeetingService says them."""

    def __init__(self, servers=(SERVER, "matrix.example.org"), platforms=("zoom", "google_meet", "element_call")):
        super().__init__(platforms=platforms)
        self.element_call_domains = list(servers)


SSLA = "https://legal.example.org/ssla.pdf"


class AgreementRoom(EcRoom):
    """An Element Call room whose provider refuses a guest join until the agreement it names comes with it, as ElementCallProvider does."""

    def __init__(self):
        super().__init__()
        self.agreements = []

    async def join_meeting(self, url, display_name=None, camera_on=None, mic_on=None, passcode=None, agreement=None):
        self.joins.append((url, display_name, passcode))
        self.agreements.append(agreement)
        if url.startswith(f"https://{SERVER}/") and agreement != SSLA:
            failure = AgreementNeeded(SERVER, SSLA)
            self.current_meeting = MeetingInfo(platform="element_call", meeting_id="standup", meeting_url=url,
                                               error_message=str(failure), agreement=SSLA)
            self.set_state(MeetingState.ERROR)
            raise failure
        self.current_meeting = MeetingInfo(platform="element_call", meeting_id="standup", meeting_url=url)
        self.set_state(MeetingState.CONNECTED)
        return self.current_meeting


class TestJoin:
    @pytest.mark.parametrize("typed, joined", [
        (LINK, LINK),
        (f"{SERVER}/room/#/standup", f"https://{SERVER}/room/#/standup"),      # typed without its scheme
    ])
    async def test_a_call_on_one_of_the_room_s_servers_is_joined_with_its_key(self, client_factory, typed, joined):
        meeting = EcRoom()
        client = await client_factory(make_service(meeting=meeting))
        response = await client.post("/api/meeting/join", json={"url": typed})
        assert response.status == 202 and (await response.json())["url"] == joined
        await wait_until(lambda: meeting.joins)
        assert meeting.joins[0][0] == joined

    @pytest.mark.parametrize("url", [
        "https://call.partner.example/room/#/standup",                     # an Element Call server, and not one of the room's
        f"https://sub.{SERVER}/room/#/standup",
        f"https://evil.example/?next=https://{SERVER}/room/#/standup",
        f"https://{SERVER}/standup",                                       # the deprecated, unencrypted form
        f"https://{SERVER}/",
        "https://matrix.to/#/!abc123:example.org",
    ])
    async def test_any_other_link_is_never_joined(self, client_factory, url):
        meeting = EcRoom()
        client = await client_factory(make_service(meeting=meeting))
        response = await client.post("/api/meeting/join", json={"url": url})
        assert response.status == 400 and (await response.json())["error"] == "Unsupported meeting link"
        assert meeting.joins == []

    async def test_servers_named_with_the_platform_off_join_nothing(self, client_factory):
        meeting = EcRoom(platforms=("zoom", "google_meet"))
        client = await client_factory(make_service(meeting=meeting))
        assert (await client.post("/api/meeting/join", json={"url": LINK})).status == 400
        assert meeting.joins == []

    @pytest.mark.parametrize("typed", ["4821", "two\nlines", "x" * 80, 4821])
    async def test_a_passcode_typed_with_the_link_is_not_used(self, client_factory, typed):
        meeting = EcRoom()
        client = await client_factory(make_service(meeting=meeting))
        assert (await client.post("/api/meeting/join", json={"url": LINK, "passcode": typed})).status == 202
        await wait_until(lambda: meeting.joins)
        assert meeting.joins[0][2] is None

    async def test_a_failed_join_is_written_to_the_journal_without_the_call_s_key(self, client_factory, caplog):
        caplog.set_level(logging.ERROR)
        meeting = EcRoom()
        meeting.fail_before_joining = RuntimeError("Nobody let the room in within 5 minutes")
        client = await client_factory(make_service(meeting=meeting))
        assert (await client.post("/api/meeting/join", json={"url": LINK})).status == 202
        await wait_until(lambda: "Join failed for" in caplog.text)
        assert "Join failed for standup on call.example.org: Nobody let the room in within 5 minutes" in caplog.text
        assert KEY not in caplog.text

    async def test_a_guest_join_refused_over_the_agreement_puts_its_address_in_the_status(self, client_factory):
        meeting = AgreementRoom()
        client = await client_factory(make_service(meeting=meeting))
        assert (await client.post("/api/meeting/join", json={"url": LINK})).status == 202
        await wait_until(lambda: meeting.state == MeetingState.ERROR)
        block = (await (await client.get("/api/status")).json())["meeting"]
        assert block["state"] == "error" and block["agreement"] == SSLA
        assert block["error"] == AgreementNeeded(SERVER, SSLA).args[0]
        assert meeting.agreements == [None]

    async def test_accept_and_join_sends_the_agreement_to_the_provider(self, client_factory):
        meeting = AgreementRoom()
        client = await client_factory(make_service(meeting=meeting))
        assert (await client.post("/api/meeting/join", json={"url": LINK, "agreement": SSLA})).status == 202
        await wait_until(lambda: meeting.state == MeetingState.CONNECTED)
        assert meeting.agreements == [SSLA]
        assert (await (await client.get("/api/status")).json())["meeting"]["agreement"] is None

    @pytest.mark.parametrize("agreement", [42, ["https://x"], "ftp://legal.example.org/ssla", "https://" + "x" * 2100, "https://a b"])
    async def test_an_agreement_that_is_no_address_is_refused(self, client_factory, agreement):
        meeting = AgreementRoom()
        client = await client_factory(make_service(meeting=meeting))
        response = await client.post("/api/meeting/join", json={"url": LINK, "agreement": agreement})
        assert response.status == 400 and (await response.json())["error"] == "agreement must be the address of the licence agreement"
        assert meeting.agreements == []

    async def test_an_agreement_sent_with_another_platform_s_link_is_not_used(self, client_factory):
        meeting = AgreementRoom()
        client = await client_factory(make_service(meeting=meeting))
        response = await client.post("/api/meeting/join", json={"url": "https://zoom.us/j/5590000559", "agreement": SSLA})
        assert response.status == 202
        await wait_until(lambda: meeting.joins)
        assert meeting.agreements == [None]

    async def test_the_real_meeting_service_says_the_room_s_servers(self):
        config = Config()
        config.meeting.element_call_domains = [SERVER, "matrix.example.org:8448"]
        assert MeetingService(config).element_call_domains == [SERVER, "matrix.example.org:8448"]

    async def test_a_booking_on_a_listed_server_is_joinable(self, client_factory):
        skip_if_day_ends_within(1)
        ours = event("e1", "Weekly review", 10, url=LINK, platform=MeetingPlatform.ELEMENT_CALL)
        meeting = EcRoom()
        client = await client_factory(make_service(meeting=meeting, calendar=StubCalendar(events=[ours])))
        status = await (await client.get("/api/status")).json()
        assert "element_call" in status["platforms"]
        today = {e["id"]: e for e in (await (await client.get("/api/calendar/events")).json())["events"]}
        assert today["e1"]["joinable"] is True and today["e1"]["meeting_platform"] == "element_call"
        assert (await client.post("/api/meeting/join", json={"event_id": "e1"})).status == 202
        await wait_until(lambda: meeting.joins)
        assert meeting.joins[0][0] == LINK


# --- Settings: the platform, the servers and the room's account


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
    return await client_factory(make_service(pin_store=pins, admin=admin, config_file=str(admin.config), meeting=EcRoom()))


def config_of(admin):
    return yaml.safe_load(admin.config.read_text())


class TestSettings:
    async def test_the_meetings_page_offers_the_platform_the_servers_and_the_account(self, client, unlocked):
        page = await (await client.get("/api/settings/config/meetings", headers=unlocked)).json()
        fields = {field["path"]: field for field in page["fields"]}
        assert {"value": "element_call", "label": "Element Call"} in fields["meeting.platforms"]["choices"]
        servers = fields["meeting.element_call_domains"]
        assert (servers["label"], servers["kind"], servers["max_items"]) == ("Element Call servers", "list", 8)
        assert ("in the call the room refuses the TV's requests addressed to any other server (a listed server can still redirect one "
                "there), and ends the join when the call's page goes to one"
                in servers["help"]) and "reaches no other" not in servers["help"]
        assert fields["meeting.element_call_credentials_path"]["kind"] == "credential"
        assert page["values"]["meeting.element_call_domains"] == [] and "element_call" not in page["values"]["meeting.platforms"]

    async def test_the_servers_are_saved_as_names_and_nothing_else_is_taken(self, client, admin, unlocked):
        saved = await client.post("/api/settings/config/meetings", headers=unlocked,
                                  json={"values": {"meeting.platforms": ["zoom", "google_meet", "element_call"],
                                                   "meeting.element_call_domains": ["call.example.org", "matrix.example.org",
                                                                                    "matrix-rtc.example.org"]}})
        assert saved.status == 200, await saved.text()
        assert config_of(admin)["meeting"]["element_call_domains"] == ["call.example.org", "matrix.example.org", "matrix-rtc.example.org"]
        for typed in ("https://call.example.org", "call.example.org/room/#/standup", "any server", "*.example.org"):
            refused = await client.post("/api/settings/config/meetings", headers=unlocked,
                                        json={"values": {"meeting.element_call_domains": [typed]}})
            assert refused.status == 400, typed
            assert "Element Call servers: each is a server's name such as call.example.org" in json.dumps(await refused.json()), typed
        assert config_of(admin)["meeting"]["element_call_domains"] == ["call.example.org", "matrix.example.org", "matrix-rtc.example.org"]
