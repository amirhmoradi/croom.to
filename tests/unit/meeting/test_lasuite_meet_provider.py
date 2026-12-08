"""
The La Suite Meet provider end to end in the venv's headless Chromium, against a stand-in for a La Suite Meet server (spec 2026-12-08,
section 7): the real provider and the real TV display, with every request for the made-up server answered by
tests/unit/meeting/lasuite_meet_stub.py. Nothing here reaches a La Suite Meet server.
"""

import asyncio

import pytest

playwright = pytest.importorskip("playwright.async_api")

from croom.core.config import Config  # noqa: E402
from croom.meeting.providers import build_provider  # noqa: E402
from croom.meeting.providers.base import MeetingControlError, MeetingState  # noqa: E402
from croom.meeting.providers.lasuite_meet import NOT_A_LSM_LINK, SIGN_IN, LaSuiteMeetProvider  # noqa: E402
from tests.unit.meeting.lasuite_meet_stub import LsmStub  # noqa: E402

SERVER = "meet.example.test"
LINK = f"https://{SERVER}/abc-defg-hij"


async def provider_for(stub=None, servers=(SERVER,), fast=True):
    from croom.meeting.display import TvDisplay
    stub = stub or LsmStub(SERVER, pollMs=100)
    display = TvDisplay("about:blank", headless=True)
    await display.start()
    await stub.serve(display.context, "elsewhere.example.test", "auth.example.test")
    provider = LaSuiteMeetProvider(servers, room_name="Room 1", display=display)
    if fast:
        provider.CONFIRM_S, provider.WATCH_S, provider.LOST_READS = 1.5, 0.2, 5
    await provider.initialize()
    provider._test_display, provider._test_stub = display, stub
    return provider


async def join(provider, link=LINK, **how):
    """A join as the meeting service makes it: with the room's name in meetings."""
    how.setdefault("display_name", "Room 1")
    return await provider.join_meeting(link, **how)


async def shutdown(provider):
    await provider.shutdown()
    await provider._test_display.stop()


async def page_calls(provider):
    return await provider._page.evaluate("window.__lsmCalls || []")


async def hand(provider, script):
    """The test's hand on the stand-in's call."""
    await provider._page.evaluate(f"() => {{ window.__lsm.{script}; }}")


async def until(check, seconds=5.0):
    deadline = asyncio.get_running_loop().time() + seconds
    while asyncio.get_running_loop().time() < deadline:
        if check():
            return
        await asyncio.sleep(0.05)
    assert check()


def joins(stub, kind="join"):
    return [call for call in stub.joins if call["kind"] == kind]


class TestJoining:
    async def test_joins_under_the_room_s_name_with_the_microphone_and_the_camera_asked_for(self):
        provider = await provider_for()
        try:
            states = []
            provider.add_state_callback(states.append)
            info = await join(provider, display_name="Board room", camera_on=True, mic_on=True)
            stub = provider._test_stub
            assert provider.state == MeetingState.CONNECTED and states == [MeetingState.JOINING, MeetingState.CONNECTED]
            assert (info.platform, info.meeting_id, info.meeting_url) == ("lasuite_meet", "abc-defg-hij", f"{LINK}?silentLogin=false")
            assert [call["username"] for call in joins(stub)] == ["Board room"]
            # the page is opened in English (the language set in the origin's own storage first), silent sign-in off
            assert stub.requests[0] == f"https://{SERVER}/api/v1.0/config/"
            assert f"{LINK}?silentLogin=false" in stub.requests
            assert await provider._page.evaluate("document.documentElement.lang") == "en"
            assert stub.pressed() == ["join"]                                 # both toggles were on already
            assert info.is_muted is False and info.is_camera_on is True       # as the page shows them
            controls = info.controls
            assert controls["mute"] == {"available": True, "on": True}
            assert controls["camera"] == {"available": True, "on": True}
            assert controls["raise_hand"] == {"available": True, "on": False}
            for name in ("reactions", "captions", "layout", "pin", "hide_self", "chat", "chat_send"):
                assert controls[name]["available"] is False, name
            assert controls["host"]["role"] == "participant" and controls["leave"]["available"] is True
        finally:
            await shutdown(provider)

    async def test_microphone_and_camera_off_at_join_are_turned_off_on_the_join_screen(self):
        provider = await provider_for()
        try:
            info = await join(provider, camera_on=False, mic_on=False)
            assert provider._test_stub.pressed() == ["mic-join", "camera-join", "join"]
            assert info.is_muted is True and info.is_camera_on is False
            assert info.controls["mute"] == {"available": True, "on": False}
        finally:
            await shutdown(provider)

    async def test_a_long_name_is_cut_to_what_la_suite_meet_keeps(self):
        provider = await provider_for()
        try:
            await join(provider, display_name="A" * 64)
            assert [call["username"] for call in joins(provider._test_stub)] == ["A" * 50]
        finally:
            await shutdown(provider)

    async def test_a_blank_name_is_the_room_s_name(self):
        provider = await provider_for()
        try:
            await join(provider, display_name="  ")
            assert [call["username"] for call in joins(provider._test_stub)] == ["Room 1"]
        finally:
            await shutdown(provider)

    async def test_a_code_nobody_uses_opens_a_call_when_the_server_allows_it(self):
        provider = await provider_for()
        try:
            await join(provider, f"https://{SERVER}/ZZZ-YYYY-XXX")
            assert provider.state == MeetingState.CONNECTED and provider.current_meeting.meeting_id == "zzz-yyyy-xxx"
        finally:
            await shutdown(provider)

    async def test_a_page_that_does_not_open_in_english_ends_the_join_in_words(self):
        provider = await provider_for(LsmStub(SERVER, lang="fr"))
        try:
            with pytest.raises(RuntimeError, match=r"did not open in English \(fr\), and the room reads its buttons by their English names"):
                await join(provider)
            assert "join" not in provider._test_stub.pressed()
        finally:
            await shutdown(provider)


class TestAGuestEveryTime:
    async def test_nothing_of_an_earlier_join_or_a_session_is_found_by_the_next(self):
        provider = await provider_for()
        try:
            await join(provider, mic_on=False)
            # what La Suite Meet's page keeps, and a session cookie, as a person signed in on this profile would leave them
            await provider._page.evaluate("document.cookie = 'sessionid=someone; path=/; secure'")
            await provider.leave_meeting()
            await join(provider)
            first, second = provider._test_stub.loads
            assert first == {"storage": ["i18nextLng"], "cookies": ""}
            assert second == {"storage": ["i18nextLng"], "cookies": ""}
            assert provider.current_meeting.is_muted is False            # the earlier join's choice did not carry over
        finally:
            await shutdown(provider)

    async def test_the_origin_is_cleared_when_the_call_ends(self):
        provider = await provider_for()
        try:
            await join(provider)
            await provider.leave_meeting()
            await provider._page.goto(f"https://{SERVER}/api/v1.0/config/")
            assert await provider._page.evaluate("Object.keys(localStorage).length") == 0
            assert await provider._page.evaluate("document.cookie") == ""
        finally:
            await shutdown(provider)

    async def test_silent_sign_in_never_sends_the_tv_to_the_identity_provider(self):
        provider = await provider_for(LsmStub(SERVER, silentLogin=True, pollMs=100))
        try:
            await join(provider)
            assert provider.state == MeetingState.CONNECTED
            assert not any("auth.example.test" in url or "/authenticate/" in url for url in provider._test_stub.requests)
        finally:
            await shutdown(provider)


class TestOnlyTheListedServers:
    async def test_a_link_to_another_host_is_never_opened(self):
        provider = await provider_for()
        try:
            with pytest.raises(ValueError, match=NOT_A_LSM_LINK):
                await join(provider, "https://elsewhere.example.test/abc-defg-hij")
            assert not any("elsewhere" in url for url in provider._test_stub.requests)
        finally:
            await shutdown(provider)

    async def test_a_page_sent_to_sign_in_is_refused_at_the_server_s_own_sign_in_and_the_room_stays_a_guest(self):
        provider = await provider_for(LsmStub(SERVER, silentLogin=True, alwaysSignIn=True))
        try:
            with pytest.raises(RuntimeError) as raised:
                await join(provider)
            assert str(raised.value) == SIGN_IN.format(server=SERVER) and "add it" not in str(raised.value)
            assert not any("auth.example.test" in url or "/authenticate" in url for url in provider._test_stub.requests)
            assert provider.state == MeetingState.ERROR
        finally:
            await shutdown(provider)

    async def test_the_call_sent_off_the_list_ends_and_the_page_is_never_loaded(self):
        provider = await provider_for()
        try:
            await join(provider)
            await hand(provider, "goTo('https://elsewhere.example.test/phish')")
            await until(lambda: provider.state == MeetingState.ERROR)
            assert "went on to elsewhere.example.test" in provider.current_meeting.error_message
            assert not any("elsewhere" in url for url in provider._test_stub.requests)
        finally:
            await shutdown(provider)

    async def test_a_page_off_the_list_the_guard_did_not_see_ends_the_call_and_the_host_is_named(self):
        """A server's redirect is a navigation the guard sees only by its first address: the page off the list loads, and the room ends
        the call as soon as it reads where the page is (the guard is taken off here to stand for that redirect)."""
        provider = await provider_for()
        try:
            await join(provider)
            await provider._page.unroute("**/*", provider._guard)
            await hand(provider, "goTo('https://elsewhere.example.test/signin')")
            await until(lambda: provider.state == MeetingState.ERROR)
            assert "went on to elsewhere.example.test, which is not one of the room's La Suite Meet servers" in (
                provider.current_meeting.error_message)
            assert any("elsewhere" in url for url in provider._test_stub.requests)      # it did load: what the documents say
        finally:
            await shutdown(provider)

    async def test_the_guard_and_the_listener_come_off_when_the_call_is_over(self):
        provider = await provider_for()
        try:
            await join(provider)
            await provider.leave_meeting()
            assert provider._guarded is None and provider._listening is None
        finally:
            await shutdown(provider)


class TestWaiting:
    def stub(self, level="restricted"):
        stub = LsmStub(SERVER, pollMs=100)
        stub.rooms["abc-defg-hij"] = level
        return stub

    @pytest.mark.parametrize("level", ["trusted", "restricted"])
    async def test_a_room_that_does_not_let_guests_walk_in_is_the_lobby_until_a_host_admits_the_room(self, level):
        stub = self.stub(level)
        provider = await provider_for(stub)
        try:
            task = asyncio.create_task(join(provider))
            await until(lambda: provider.state == MeetingState.IN_LOBBY, 10)
            assert provider.current_meeting.waiting == "host"
            stub.admit()
            await task
            assert provider.state == MeetingState.CONNECTED and provider.current_meeting.waiting == ""
            assert joins(stub, "request-entry")[0]["username"] == "Room 1"
        finally:
            await shutdown(provider)

    async def test_a_refusal_is_said_and_the_tv_goes_back_to_its_screensaver(self):
        stub = self.stub()
        provider = await provider_for(stub)
        try:
            task = asyncio.create_task(join(provider))
            await until(lambda: provider.state == MeetingState.IN_LOBBY, 10)
            stub.deny()
            with pytest.raises(RuntimeError, match="^The meeting's host did not let the room in$"):
                await task
            assert provider.state == MeetingState.ERROR and provider.current_meeting.waiting == ""
            assert not provider._page.url.startswith(f"https://{SERVER}/")
        finally:
            await shutdown(provider)

    async def test_nobody_letting_the_room_in_ends_the_wait(self):
        provider = await provider_for(self.stub())
        provider.LOBBY_TIMEOUT_S = 1
        try:
            with pytest.raises(RuntimeError, match="^Nobody let the room in within 0 minutes$"):
                await join(provider)
        finally:
            await shutdown(provider)

    async def test_let_in_just_before_the_wait_ends_the_room_still_has_its_time_to_connect(self):
        """A host who lets the room in near the end of the wait: the room then has the connect time to reach the call, and is never
        told that nobody let it in (keeper's review of T-017)."""
        stub = self.stub()
        stub.page["connectMs"] = 1500
        provider = await provider_for(stub)
        provider.LOBBY_TIMEOUT_S = 2
        try:
            task = asyncio.create_task(join(provider))
            await until(lambda: provider.state == MeetingState.IN_LOBBY, 10)
            await asyncio.sleep(1.2)
            stub.admit()
            await asyncio.wait_for(task, 15)
            assert provider.state == MeetingState.CONNECTED
        finally:
            await shutdown(provider)

    async def test_an_unused_code_on_a_server_that_does_not_open_one_for_guests_is_said(self):
        stub = LsmStub(SERVER, pollMs=100)
        stub.allow_unregistered = False
        provider = await provider_for(stub)
        try:
            with pytest.raises(RuntimeError, match="^There is no meeting zzz-yyyy-xxx on meet.example.test, and that server lets only "
                                                   "signed-in people open one$"):
                await join(provider, f"https://{SERVER}/zzz-yyyy-xxx")
        finally:
            await shutdown(provider)

    async def test_a_deleted_meeting_is_said(self):
        stub = LsmStub(SERVER, pollMs=100)
        stub.deleted.add("abc-defg-hij")
        provider = await provider_for(stub)
        try:
            with pytest.raises(RuntimeError, match="^The meeting abc-defg-hij on meet.example.test was deleted$"):
                await join(provider)
        finally:
            await shutdown(provider)

    async def test_a_call_whose_media_server_cannot_be_reached_is_said(self):
        provider = await provider_for(LsmStub(SERVER, connectFails=True))
        try:
            with pytest.raises(RuntimeError, match=r"could not reach the call's media server \(LiveKit\)"):
                await join(provider)
        finally:
            await shutdown(provider)

    async def test_a_call_drawn_while_livekit_still_connects_is_not_the_call(self):
        """Seen on a real La Suite Meet 1.39.0 with LiveKit stopped: the page draws the call, Leave enabled and both toggles disabled,
        under LiveKit's "Connecting" toast, for most of a minute before it gives up. The room was never in that call."""
        provider = await provider_for(LsmStub(SERVER, connectFails=True, connectMs=2500))
        states = []
        provider.add_state_callback(states.append)
        try:
            with pytest.raises(RuntimeError, match=r"could not reach the call's media server \(LiveKit\)"):
                await join(provider)
            assert MeetingState.CONNECTED not in states
        finally:
            await shutdown(provider)

    async def test_toggles_disabled_while_livekit_connects_are_not_a_host_s_doing(self, caplog):
        provider = await provider_for(LsmStub(SERVER, connectMs=1500))
        try:
            with caplog.at_level("WARNING"):
                info = await join(provider, mic_on=True, camera_on=True)
            assert info.controls["mute"]["available"] is True and info.controls["camera"]["available"] is True
            assert not info.is_muted and info.is_camera_on
            assert "does not let participants use theirs" not in caplog.text
        finally:
            await shutdown(provider)


class TestTheControls:
    async def test_mute_and_unmute_press_the_page_s_toggle_and_answer_what_it_shows(self):
        provider = await provider_for()
        try:
            await join(provider)
            controls = await provider.control("mute")
            assert controls["mute"]["on"] is False and provider.current_meeting.is_muted is True
            controls = await provider.control("mute")
            assert controls["mute"]["on"] is True
            assert (await page_calls(provider)).count("mic") == 2
        finally:
            await shutdown(provider)

    async def test_the_camera_goes_off_and_on(self):
        provider = await provider_for()
        try:
            await join(provider)
            assert (await provider.control("camera"))["camera"]["on"] is False
            assert (await provider.control("camera"))["camera"]["on"] is True
        finally:
            await shutdown(provider)

    async def test_a_press_the_page_ignores_is_a_refusal_in_words(self):
        provider = await provider_for(LsmStub(SERVER, ignore=["mic"]))
        try:
            await join(provider)
            with pytest.raises(MeetingControlError, match="^La Suite Meet did not mute the microphone$"):
                await provider.control("mute")
            assert provider.current_meeting.is_muted is False
        finally:
            await shutdown(provider)

    async def test_a_toggle_the_host_disables_is_not_offered(self):
        provider = await provider_for(LsmStub(SERVER, micLocked=True))
        try:
            info = await join(provider)
            assert info.controls["mute"]["available"] is False
            with pytest.raises(MeetingControlError, match="the call's host does not let participants use theirs"):
                await provider.control("mute")
        finally:
            await shutdown(provider)

    async def test_a_host_locking_the_microphone_in_the_call_reaches_the_table(self):
        provider = await provider_for()
        try:
            await join(provider)
            await hand(provider, "lockMic()")
            await until(lambda: provider.current_meeting.controls["mute"]["available"] is False)
            assert provider.current_meeting.is_muted is True
        finally:
            await shutdown(provider)

    async def test_the_hand_goes_up_and_down(self):
        provider = await provider_for()
        try:
            await join(provider)
            assert (await provider.control("raise_hand", True))["raise_hand"]["on"] is True
            assert (await provider.control("raise_hand"))["raise_hand"]["on"] is False
        finally:
            await shutdown(provider)

    async def test_what_the_page_cannot_do_is_refused(self):
        provider = await provider_for()
        try:
            await join(provider)
            with pytest.raises(MeetingControlError, match="Not available in a La Suite Meet call"):
                await provider.control("host.mute_all")
        finally:
            await shutdown(provider)


class TestTheEnd:
    async def test_leave_presses_the_page_s_own_leave_and_gives_the_tv_back(self):
        provider = await provider_for()
        try:
            await join(provider)
            await provider.leave_meeting()
            assert provider.state == MeetingState.IDLE and provider.current_meeting is None
            assert "leave" in provider._test_stub.pressed()
            assert not provider._page.url.startswith(f"https://{SERVER}/")
        finally:
            await shutdown(provider)

    async def test_the_server_letting_an_idle_room_go_returns_the_room_to_idle(self):
        provider = await provider_for()
        try:
            await join(provider)
            await hand(provider, "idle()")
            await until(lambda: provider.state == MeetingState.IDLE)
        finally:
            await shutdown(provider)

    async def test_livekit_reconnecting_is_still_the_call(self):
        provider = await provider_for()
        try:
            await join(provider)
            await hand(provider, "reconnect(2500)")      # longer than LOST_READS readings
            await asyncio.sleep(3.2)
            assert provider.state == MeetingState.CONNECTED and not provider.current_meeting.error_message
        finally:
            await shutdown(provider)

    async def test_a_reconnection_that_never_ends_is_a_lost_connection(self):
        provider = await provider_for()
        provider.RECONNECT_S = 2
        try:
            await join(provider)
            await hand(provider, "reconnect()")
            await until(lambda: provider.state == MeetingState.ERROR, 6)
            assert provider.current_meeting.error_message == "The TV lost its connection to the La Suite Meet call on meet.example.test"
        finally:
            await shutdown(provider)

    @pytest.mark.parametrize("script, words", [
        ("remove()", "A host removed the room from the call"),
        ("deleteRoom()", "The meeting was deleted"),
        ("duplicate()", "The room's join was used a second time elsewhere, and La Suite Meet let only one in"),
        ("lose()", "The TV lost its connection to the La Suite Meet call on meet.example.test"),
    ])
    async def test_an_end_the_room_did_not_choose_is_said(self, script, words):
        provider = await provider_for()
        try:
            await join(provider)
            await hand(provider, script)
            await until(lambda: provider.state == MeetingState.ERROR)
            assert provider.current_meeting.error_message == words
        finally:
            await shutdown(provider)


class TestBuiltFromTheConfig:
    def test_the_provider_takes_the_room_s_list(self):
        config = Config.from_dict({"meeting": {"platforms": ["lasuite_meet"], "lasuite_meet_domains": ["MEET.example.test"]},
                                   "room": {"name": "Room 1"}})
        provider = build_provider("lasuite_meet", config)
        assert isinstance(provider, LaSuiteMeetProvider)
        assert provider.servers == ["meet.example.test"] and provider.display_name == "La Suite Meet"
        assert provider.can_handle_url(LINK) and provider.extract_meeting_id(LINK) == "abc-defg-hij"
        assert not provider.can_handle_url("https://meet.example.org/abc-defg-hij")

    def test_no_server_named_is_said_once(self, caplog):
        config = Config.from_dict({"meeting": {"platforms": ["lasuite_meet"]}})
        build_provider("lasuite_meet", config)
        assert "names no server" in caplog.text
