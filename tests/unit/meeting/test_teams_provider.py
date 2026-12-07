"""
The Teams provider end to end in the venv's headless Chromium, against a stand-in for Microsoft's calling library (spec 2026-11-29
Teams, section 8): the real page, the real loopback site and the real provider, with the library answered by tests/unit/meeting/
acs_stub.py from where the room keeps the one it downloaded, and the Identity API by a stand-in object. Nothing here reaches Microsoft,
and no Teams meeting is ever joined: this is the room's side only.
"""

import asyncio
import json
import time

import pytest

playwright = pytest.importorskip("playwright.async_api")

from croom.core.config import Config  # noqa: E402
from croom.meeting.providers import build_provider  # noqa: E402
from croom.meeting.providers.base import MeetingControlError, MeetingState  # noqa: E402
from croom.meeting.providers.teams import NO_KEY, NO_LIBRARY, NOT_A_TEAMS_LINK, TeamsProvider, ending_words  # noqa: E402
from croom.meeting.teams_auth import KEY_REFUSED, TeamsAuthError, TeamsCredentials  # noqa: E402
from tests.unit.meeting.acs_stub import STUB_JS, stub  # noqa: E402

CONTEXT = "%7b%22Tid%22%3a%2272f988bf-0000-0000-0000-000000000000%22%2c%22Oid%22%3a%2211111111-2222-3333-4444-555555555555%22%7d"
LINK = f"https://teams.microsoft.com/l/meetup-join/19%3ameeting_TWVldGluZw%40thread.v2/0?context={CONTEXT}"
SHORT = "https://teams.microsoft.com/meet/123456789012?p=AbCdEf"
ME = "8:acs:resource_0001"
ANA = {"id": "ana", "displayName": "Ana", "video": True}
BO = {"id": "bo", "displayName": "Bo Lee", "isMuted": True}


class Identity:
    """A stand-in for the Identity API: an identity per join, tokens on demand, and what was asked of it."""

    def __init__(self, ttl_ms=3600_000, refuse=False):
        self.ttl_ms, self.refuse = ttl_ms, refuse
        self.asked = []
        self.live = set()

    async def create(self, minutes=60):
        self.asked.append("create")
        if self.refuse:
            raise TeamsAuthError(KEY_REFUSED, refused=True)
        identity = ME if not self.live else f"8:acs:resource_{len(self.asked):04d}"
        self.live.add(identity)
        return identity, {"token": f"token-{len(self.asked)}", "expiresOn": int(time.time() * 1000) + self.ttl_ms}

    async def issue(self, identity, minutes=60):
        self.asked.append("issue")
        return {"token": f"token-{len(self.asked)}", "expiresOn": int(time.time() * 1000) + 3600_000}

    async def delete(self, identity):
        self.asked.append("delete")
        self.live.discard(identity)


async def provider_for(tmp_path, script=STUB_JS, identity=None, library=True, fast=True):
    from croom.meeting.display import TvDisplay
    display = TvDisplay("about:blank", headless=True)
    await display.start()
    bundle = tmp_path / "sdk.bundle.js"
    bundle.write_text(script)
    provider = TeamsProvider(TeamsCredentials("https://croom.communication.azure.com", "a2V5"), library=(lambda: bundle) if library else (lambda: None),
                             room_name="Room 1", display=display, identity=identity or Identity())
    if fast:
        provider.PAGE_WAITS = {"confirmMs": 400, "leaveMs": 400, "scriptMs": 3000}
    await provider.initialize()
    provider._test_display = display
    return provider


async def join(provider, link=LINK, **how):
    return await provider.join_meeting(link, display_name="Room 1", **how)


async def shutdown(provider):
    await provider.shutdown()
    await provider._test_display.stop()


async def logged(provider, kind=None):
    entries = await provider._page.evaluate("window.__acsCalls || []")
    return [e for e in entries if kind is None or e[0] == kind]


async def hand(provider, script):
    await provider._page.evaluate(f"() => {{ window.__acsCall.{script}; }}")


async def until(check, seconds=5.0):
    deadline = asyncio.get_running_loop().time() + seconds
    while asyncio.get_running_loop().time() < deadline:
        if check():
            return
        await asyncio.sleep(0.02)
    assert check()


async def until_page(provider, expression, seconds=5.0):
    deadline = asyncio.get_running_loop().time() + seconds
    while asyncio.get_running_loop().time() < deadline:
        if await provider._page.evaluate(expression):
            return
        await asyncio.sleep(0.05)
    assert await provider._page.evaluate(expression)


class TestJoin:
    async def test_joins_the_meeting_as_the_room_with_its_own_identity_and_token(self, tmp_path):
        identity = Identity()
        provider = await provider_for(tmp_path, stub(me=ME), identity=identity)
        try:
            states = []
            provider.add_state_callback(states.append)
            info = await join(provider, camera_on=True, mic_on=False)
            assert provider.state == MeetingState.CONNECTED and states == [MeetingState.JOINING, MeetingState.CONNECTED]
            assert info.platform == "teams" and info.meeting_url == LINK
            assert (await logged(provider, "agent")) == [["agent", "Room 1"]]
            [joined] = await logged(provider, "join")
            assert joined[1] == {"meetingLink": LINK}
            assert joined[2] == {"audioOptions": {"muted": True}, "video": True}
            assert (await logged(provider, "token"))[0] == ["token", "token-1"]     # the token the agent made for this join
            assert identity.asked == ["create"]
            assert info.is_muted is True and info.is_camera_on is True
            assert provider._page.url.startswith(f"http://localhost:{provider._site.port}/meeting")
        finally:
            await shutdown(provider)

    async def test_the_page_is_on_localhost_because_the_library_refuses_127_0_0_1(self, tmp_path):
        provider = await provider_for(tmp_path)
        try:
            assert provider._site.url("/meeting").startswith("http://localhost:")
        finally:
            await shutdown(provider)

    async def test_a_short_meet_link_is_joined_as_it_is(self, tmp_path):
        provider = await provider_for(tmp_path)
        try:
            info = await join(provider, SHORT)
            [joined] = await logged(provider, "join")
            assert joined[1] == {"meetingLink": SHORT} and info.meeting_id == "123456789012"
        finally:
            await shutdown(provider)

    async def test_a_link_that_is_not_a_teams_meeting_is_never_opened(self, tmp_path):
        identity = Identity()
        provider = await provider_for(tmp_path, identity=identity)
        try:
            before = provider._page.url
            for link in ("https://teams.microsoft.com.example.org/l/meetup-join/x/0?context=y", "https://example.org/?u=teams.microsoft.com",
                         "https://teams.microsoft.com/l/channel/19%3aabc/General", "https://teams.microsoft.com/dl/launcher/launcher.html?url=x"):
                with pytest.raises(ValueError, match=NOT_A_TEAMS_LINK):
                    await join(provider, link)
            with pytest.raises(ValueError, match="for personal use"):
                await join(provider, "https://teams.live.com/meet/9876543210987?p=AbCdEfGh")
            with pytest.raises(ValueError, match="incomplete"):
                await join(provider, "https://teams.microsoft.com/l/meetup-join/19%3ameeting_x%40thread.v2/0")
            assert provider.state == MeetingState.IDLE and provider._page.url == before and identity.asked == []
        finally:
            await shutdown(provider)

    async def test_without_the_key_or_the_library_the_join_is_refused_in_words_at_once(self, tmp_path):
        provider = await provider_for(tmp_path, library=False)
        try:
            with pytest.raises(RuntimeError, match=NO_LIBRARY):
                await join(provider)
            provider._identity_api = None
            with pytest.raises(RuntimeError, match=NO_KEY):
                await join(provider)
            assert provider.state == MeetingState.IDLE
        finally:
            await shutdown(provider)

    async def test_a_key_the_resource_refuses_is_said_and_the_tv_has_its_screensaver_back(self, tmp_path):
        provider = await provider_for(tmp_path, identity=Identity(refuse=True))
        try:
            with pytest.raises(TeamsAuthError, match="did not accept the room's key"):
                await join(provider)
            assert provider.state == MeetingState.ERROR and provider._page.url == "about:blank"
        finally:
            await shutdown(provider)

    async def test_a_library_file_that_is_not_microsoft_s_is_said(self, tmp_path):
        provider = await provider_for(tmp_path, script="window.somethingElse = true;")
        try:
            with pytest.raises(RuntimeError, match="The calling library on this room is not Microsoft's"):
                await join(provider)
        finally:
            await shutdown(provider)

    async def test_a_meeting_that_says_nothing_is_given_up_on_and_the_identity_deleted(self, tmp_path):
        identity = Identity()
        provider = await provider_for(tmp_path, stub(silent=True), identity=identity)
        try:
            provider.CONNECT_TIMEOUT_S = 0.6
            with pytest.raises(RuntimeError, match="Teams did not let the room into the meeting and did not say why"):
                await join(provider)
            assert identity.asked == ["create", "delete"] and identity.live == set()
            assert provider._page.url == "about:blank"
        finally:
            await shutdown(provider)


class TestTheLobby:
    async def test_the_room_waits_in_the_lobby_and_is_let_in(self, tmp_path):
        provider = await provider_for(tmp_path, stub(lobby=True))
        try:
            states = []
            provider.add_state_callback(states.append)
            joining = asyncio.create_task(join(provider))
            await until(lambda: provider.state == MeetingState.IN_LOBBY)
            assert await provider._page.evaluate("document.getElementById('croom-status').textContent") == \
                "Waiting for someone in the meeting to let the room in"
            await hand(provider, "_admit()")
            await joining
            assert states == [MeetingState.JOINING, MeetingState.IN_LOBBY, MeetingState.CONNECTED]
        finally:
            await shutdown(provider)

    async def test_a_refusal_at_the_lobby_is_said(self, tmp_path):
        provider = await provider_for(tmp_path, stub(lobby=True))
        try:
            joining = asyncio.create_task(join(provider))
            await until(lambda: provider.state == MeetingState.IN_LOBBY)
            await hand(provider, "_deny()")
            with pytest.raises(RuntimeError, match="^Someone in the meeting did not let the room in$"):
                await joining
            assert provider.state == MeetingState.ERROR and provider._page.url == "about:blank"
        finally:
            await shutdown(provider)

    async def test_nobody_letting_the_room_in_ends_the_wait(self, tmp_path):
        provider = await provider_for(tmp_path, stub(lobby=True))
        try:
            provider.LOBBY_TIMEOUT_S = 0.5
            with pytest.raises(RuntimeError, match="Nobody let the room in"):
                await join(provider)
            assert provider._page.url == "about:blank"
        finally:
            await shutdown(provider)


class TestRefusals:
    @pytest.mark.parametrize("reason, words", [
        ({"code": 403, "subCode": 5829, "message": "Not allowed"},
         "Teams did not let the room in (code 403/5829). The meeting's organization may not let guests join: use Laptop mode for this meeting"),
        ({"code": 495, "subCode": 4507, "message": "token"}, KEY_REFUSED),
        ({"code": 410, "subCode": 3111, "message": "Call setup failed, unable to process media offer while connecting the call."},
         "Teams ended the call (code 410/3111: Call setup failed, unable to process media offer while connecting the call.)"),
    ])
    async def test_teams_end_of_the_join_is_said_in_words(self, tmp_path, reason, words):
        provider = await provider_for(tmp_path, stub(endOnJoin=reason))
        try:
            with pytest.raises(RuntimeError) as failure:
                await join(provider)
            assert str(failure.value) == words
            assert provider.current_meeting.error_message == words
        finally:
            await shutdown(provider)

    async def test_a_call_agent_refused_for_its_token_is_said(self, tmp_path):
        provider = await provider_for(tmp_path, stub(agentError={"code": 401, "subCode": 10009, "message": "Unauthenticated identity."}))
        try:
            with pytest.raises(RuntimeError, match="did not accept the room's key"):
                await join(provider)
        finally:
            await shutdown(provider)

    def test_the_documented_endings(self):
        assert ending_words({"code": 0, "subCode": 4097}) is None
        assert ending_words({"code": 0, "subCode": 0}) is None
        assert ending_words({"code": 0, "subCode": 5300}) == "Someone removed the room from the meeting"
        assert ending_words({"code": 0, "subCode": 5000}) == "Someone removed the room from the meeting"
        assert "personal use" in ending_words({"code": 400, "subCode": 40238})
        assert ending_words({}) == "Teams ended the call (no code)"


class TestInTheMeeting:
    async def test_the_end_for_everyone_brings_the_screensaver_back_without_an_error(self, tmp_path):
        identity = Identity()
        provider = await provider_for(tmp_path, identity=identity)
        try:
            await join(provider)
            await hand(provider, "_endForAll()")
            await until(lambda: provider.state == MeetingState.IDLE)
            assert provider.current_meeting is None and provider._page.url == "about:blank"
            await until(lambda: identity.asked[-1:] == ["delete"])
        finally:
            await shutdown(provider)

    async def test_being_removed_is_said(self, tmp_path):
        provider = await provider_for(tmp_path)
        try:
            await join(provider)
            await hand(provider, "_remove()")
            await until(lambda: provider.state == MeetingState.ERROR)
            assert provider.current_meeting.error_message == "Someone removed the room from the meeting"
            assert provider._page.url == "about:blank"
        finally:
            await shutdown(provider)

    async def test_a_lost_connection_is_said_and_nothing_retries(self, tmp_path):
        provider = await provider_for(tmp_path)
        try:
            await join(provider)
            await hand(provider, "_drop()")
            await until(lambda: provider.state == MeetingState.ERROR)
            assert provider.current_meeting.error_message.startswith("Teams ended the call (code 410/301005")
        finally:
            await shutdown(provider)

    async def test_the_people_and_their_state_reach_the_table(self, tmp_path):
        provider = await provider_for(tmp_path, stub(people=[ANA, BO], me=ME))
        try:
            info = await join(provider)
            await until(lambda: info.people["count"] == 3)
            names = [(p["name"], p.get("muted")) for p in info.people["list"]]
            assert names == [("Room 1", False), ("Ana", False), ("Bo Lee", True)]
            assert info.people["list"][0]["me"] is True
            await hand(provider, "_join({id: 'cy', displayName: 'Cy'})")
            await until(lambda: info.people["count"] == 4)
            await hand(provider, "_handOf('cy', true)")
            await until(lambda: any(p.get("hand") for p in info.people["list"] if p["name"] == "Cy"))
            await hand(provider, "_leave('ana')")
            await until(lambda: [p["name"] for p in info.people["list"]] == ["Room 1", "Bo Lee", "Cy"])
        finally:
            await shutdown(provider)

    async def test_the_room_s_own_row_carries_the_name_it_joined_under(self, tmp_path):
        # Name in meetings set: the room "Room 1" joined as "Boardroom", and is listed as the call knows it
        provider = await provider_for(tmp_path, stub(people=[ANA], me=ME))
        try:
            info = await provider.join_meeting(LINK, display_name="Boardroom")
            await until(lambda: info.people["count"] == 2)
            assert [(p["name"], p.get("me", False)) for p in info.people["list"]] == [("Boardroom", True), ("Ana", False)]
        finally:
            await shutdown(provider)

    async def test_recording_transcription_and_a_consent_request_are_said_under_the_title(self, tmp_path):
        provider = await provider_for(tmp_path, stub(consent=True))
        try:
            info = await join(provider)
            await hand(provider, "_record(true)")
            await until(lambda: info.recording is True)
            await hand(provider, "_transcribe(true)")
            await until(lambda: info.notice == "This meeting is being recorded. This meeting is being transcribed. "
                                                "This meeting asks for consent to be recorded.")
            assert ["grantTeamsConsent"] not in await logged(provider)      # the room never consents on its own
        finally:
            await shutdown(provider)

    async def test_the_token_is_renewed_before_it_runs_out(self, tmp_path):
        identity = Identity(ttl_ms=5 * 60 * 1000)    # under the ten minutes the page keeps in hand
        provider = await provider_for(tmp_path, identity=identity)
        try:
            await join(provider)
            await until(lambda: "issue" in identity.asked)
            await until_page(provider, "(window.__acsCalls || []).some((e) => e[0] === 'token' && e[1] === 'token-2')")
            assert provider.state == MeetingState.CONNECTED
        finally:
            await shutdown(provider)

    async def test_leaving_hangs_up_and_deletes_the_identity(self, tmp_path):
        identity = Identity()
        provider = await provider_for(tmp_path, identity=identity)
        try:
            await join(provider)
            await provider.leave_meeting()
            assert provider.state == MeetingState.IDLE and provider.current_meeting is None
            assert identity.asked == ["create", "delete"] and identity.live == set()
            assert provider._page.url == "about:blank"
            await join(provider, SHORT)                 # and a new meeting is a new identity
            assert identity.asked == ["create", "delete", "create"]
        finally:
            await shutdown(provider)


class TestControls:
    async def test_mute_and_camera_answer_from_the_library_s_events(self, tmp_path):
        provider = await provider_for(tmp_path)
        try:
            info = await join(provider, mic_on=False, camera_on=True)
            assert await provider.set_mute(False) is False and info.is_muted is False
            assert await provider.set_mute(True) is True
            assert await provider.set_camera(False) is False and info.is_camera_on is False
            assert await provider.set_camera(True) is True
            calls = [e[0] for e in await logged(provider) if e[0] in ("mute", "unmute", "startVideo", "stopVideo")]
            assert calls == ["unmute", "mute", "stopVideo", "startVideo"]
            assert info.controls["mute"] == {"available": True, "on": False}      # muted: the button offers Unmute
        finally:
            await shutdown(provider)

    async def test_a_call_that_brings_no_event_is_a_refusal_in_words(self, tmp_path):
        provider = await provider_for(tmp_path, stub(ignore=["unmute", "raiseHand"]))
        try:
            await join(provider, mic_on=False)
            with pytest.raises(MeetingControlError, match="^Teams did not unmute the microphone$"):
                await provider.set_mute(False)
            with pytest.raises(MeetingControlError, match="^Teams did not raise the hand$"):
                await provider.control("raise_hand")
            assert provider.state == MeetingState.CONNECTED
        finally:
            await shutdown(provider)

    async def test_what_the_meeting_withholds_is_not_offered(self, tmp_path):
        provider = await provider_for(tmp_path, stub(capabilities={"unmuteMic": False, "useReactions": False}))
        try:
            info = await join(provider, mic_on=False)
            controls = info.controls
            assert controls["mute"]["available"] is False                     # muted, and the meeting will not let the room unmute
            assert controls["reactions"] == {"available": False, "choices": []}
            assert controls["raise_hand"]["available"] is True
            with pytest.raises(MeetingControlError, match="The meeting does not let the room unmute"):
                await provider.set_mute(False)
            await hand(provider, "_capability('unmuteMic', true)")
            await until(lambda: info.controls["mute"]["available"] is True)
        finally:
            await shutdown(provider)

    async def test_raise_hand_and_reactions(self, tmp_path):
        provider = await provider_for(tmp_path, stub(me=ME))
        try:
            info = await join(provider)
            controls = await provider.control("raise_hand")
            assert controls["raise_hand"]["on"] is True
            controls = await provider.control("raise_hand")
            assert controls["raise_hand"]["on"] is False
            assert info.controls["reactions"]["choices"] == ["Like", "Heart", "Laugh", "Applause", "Surprised"]
            await provider.control("reactions", "Applause")
            assert ["reaction", "applause"] in await logged(provider)
            with pytest.raises(MeetingControlError, match="Choose one of Teams' reactions"):
                await provider.control("reactions", "Tada")
        finally:
            await shutdown(provider)

    async def test_the_page_lays_out_the_meeting_and_the_table_chooses_the_view(self, tmp_path):
        provider = await provider_for(tmp_path, stub(people=[ANA, BO, {"id": "cy", "displayName": "Cy", "video": True}]))
        try:
            info = await join(provider)
            assert info.controls["layout"]["value"] == "speaker"
            await until_page(provider, "document.querySelectorAll('#croom-main .tile').length === 1")
            assert await provider._page.evaluate("document.querySelectorAll('#croom-strip .tile').length") == 2
            controls = await provider.control("layout", "gallery")
            assert controls["layout"]["value"] == "gallery"
            await until_page(provider, "document.querySelectorAll('#croom-main .tile').length === 3")
            # a shared screen takes the main place
            await hand(provider, "_share('bo', true)")
            await until_page(provider, "document.querySelector('#croom-main .tile.share [data-stream=\"bo:ScreenSharing\"]') !== null")
            # the room's own picture, until it is hidden
            assert await provider._page.evaluate("document.getElementById('croom-self').hidden") is False
            controls = await provider.control("hide_self")
            assert controls["hide_self"]["on"] is True
            assert await provider._page.evaluate("document.getElementById('croom-self').hidden") is True
        finally:
            await shutdown(provider)

    async def test_what_teams_does_not_give_an_external_participant_is_never_offered(self, tmp_path):
        provider = await provider_for(tmp_path)
        try:
            info = await join(provider)
            controls = info.controls
            for name in ("captions", "pin", "chat"):
                assert controls[name]["available"] is False
            assert controls["host"]["role"] == "participant"
            assert not any(v.get("available") for k, v in controls["host"].items() if isinstance(v, dict))
            with pytest.raises(MeetingControlError, match="Not available in a Teams meeting"):
                await provider.control("host.mute_all")
        finally:
            await shutdown(provider)


class TestBuiltFromTheConfig:
    def test_the_room_s_key_file_and_data_dir(self, tmp_path):
        key = tmp_path / "teams-credentials.json"
        key.write_text(json.dumps({"connection_string": "endpoint=https://croom.communication.azure.com/;accesskey=a2V5"}))
        config = Config.from_dict({"room": {"name": "Room 1"}, "data_dir": str(tmp_path / "data"),
                                   "meeting": {"platforms": ["zoom", "teams"], "teams_credentials_path": str(key)}})
        provider = build_provider("teams", config)
        assert isinstance(provider, TeamsProvider) and provider._credentials.resource == "croom"
        assert provider._library() is None                                  # nothing downloaded yet

    def test_without_a_key_it_says_so_once(self, tmp_path, caplog):
        config = Config.from_dict({"data_dir": str(tmp_path), "meeting": {"platforms": ["teams"]}})
        provider = build_provider("teams", config)
        assert provider._credentials is None
        assert "the room has no Azure Communication Services key" in caplog.text
