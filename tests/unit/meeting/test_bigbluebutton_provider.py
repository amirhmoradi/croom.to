"""
The BigBlueButton provider end to end in the venv's headless Chromium, against a stand-in for a BigBlueButton server and its
Greenlight (spec 2026-12-07, section 7): the real provider and the real TV display, with every request for the made-up servers
answered by tests/unit/meeting/bigbluebutton_stub.py. Nothing here reaches a BigBlueButton server.
"""

import asyncio

import pytest

playwright = pytest.importorskip("playwright.async_api")

from croom.core.config import Config  # noqa: E402
from croom.meeting.providers import build_provider  # noqa: E402
from croom.meeting.providers.base import MeetingControlError, MeetingState  # noqa: E402
from croom.meeting.providers.bigbluebutton import (  # noqa: E402
    CODE_ASKED,
    CODE_WRONG,
    GREENLIGHT_RECORDING,
    NOT_A_BBB_LINK,
    ONLY_LISTEN,
    RECORDING_ASKED,
    BigBlueButtonProvider,
)
from tests.unit.meeting.bigbluebutton_stub import CSRF, BbbStub  # noqa: E402

SERVER = "bbb.example.test"
LINK = f"https://{SERVER}/rooms/abc-def-ghi/join"
SIGNED = f"https://{SERVER}/bigbluebutton/api/join?fullName=Ana%27s%20laptop&meetingID=m1&role=VIEWER&checksum=0123abcd"


async def provider_for(stub=None, servers=(SERVER,), fast=True):
    from croom.meeting.display import TvDisplay
    stub = stub or BbbStub(SERVER)
    display = TvDisplay("about:blank", headless=True)
    await display.start()
    await stub.serve(display.context, "elsewhere.example.test")
    provider = BigBlueButtonProvider(servers, room_name="Room 1", display=display)
    if fast:
        provider.CONFIRM_S, provider.CAMERA_CONFIRM_S, provider.STATUS_EVERY_S, provider.WATCH_S = 1.5, 3, 0.2, 0.2
        provider.LOST_READS = 5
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
    return await provider._page.evaluate("window.__bbbCalls || []")


async def hand(provider, script):
    """The test's hand on the stand-in's meeting."""
    await provider._page.evaluate(f"() => {{ window.__bbb.{script}; }}")


async def until(check, seconds=5.0):
    deadline = asyncio.get_running_loop().time() + seconds
    while asyncio.get_running_loop().time() < deadline:
        if check():
            return
        await asyncio.sleep(0.05)
    assert check()


class TestAGreenlightRoom:
    async def test_joins_under_the_room_s_name_with_the_microphone_and_the_camera_asked_for(self):
        provider = await provider_for()
        try:
            states = []
            provider.add_state_callback(states.append)
            info = await join(provider, display_name="Board room", camera_on=True, mic_on=True)
            stub = provider._test_stub
            assert provider.state == MeetingState.CONNECTED and states == [MeetingState.JOINING, MeetingState.CONNECTED]
            assert (info.platform, info.meeting_id, info.meeting_url) == ("bigbluebutton", "abc-def-ghi", LINK)
            # Greenlight's own status call, from its own page, as its page makes it
            [call] = stub.status_calls
            assert call["method"] == "POST" and call["csrf"] == CSRF and call["content_type"] == "application/json"
            assert call["body"] == {"name": "Board room"}
            assert stub.joined_as == ["Board room"]
            calls = await page_calls(provider)
            assert "microphoneBtn" in calls and "echoYesBtn" in calls and "listenOnlyBtn" not in calls
            assert "closeModal" in calls                                    # the meeting's details, closed at the join
            assert calls.index("joinVideo") < calls.index("startSharingWebcam")
            assert info.is_muted is False and info.is_camera_on is True     # as the page shows them
            controls = info.controls
            assert controls["mute"] == {"available": True, "on": True}
            assert controls["camera"] == {"available": True, "on": True}
            assert controls["raise_hand"] == {"available": True, "on": False}
            for name in ("reactions", "captions", "layout", "pin", "hide_self", "chat", "chat_send"):
                assert controls[name]["available"] is False, name
            assert controls["host"]["role"] == "participant" and controls["leave"]["available"] is True
        finally:
            await shutdown(provider)

    async def test_microphone_and_camera_off_at_join_are_left_off(self):
        provider = await provider_for(BbbStub(SERVER, startMuted=True))
        try:
            info = await join(provider, camera_on=False, mic_on=False)
            calls = await page_calls(provider)
            assert "unmuteMicButton" not in calls and "joinVideo" not in calls
            assert info.is_muted is True and info.is_camera_on is False
        finally:
            await shutdown(provider)

    async def test_a_greenlight_under_a_path_is_asked_under_that_path(self):
        stub = BbbStub(SERVER)
        stub.root = "/gl"
        provider = await provider_for(stub)
        try:
            await join(provider, f"https://{SERVER}/gl/rooms/abc-def-ghi/join")
            assert provider.state == MeetingState.CONNECTED
            assert any("/gl/api/v1/meetings/abc-def-ghi/status.json" in url for url in stub.requests)
        finally:
            await shutdown(provider)

    async def test_an_access_code_is_asked_of_the_table_then_sent(self):
        stub = BbbStub(SERVER)
        stub.access_code = "k3x9qa"
        provider = await provider_for(stub)
        try:
            with pytest.raises(RuntimeError, match=f"^{CODE_ASKED}$"):
                await join(provider)
            assert provider.state == MeetingState.ERROR
            with pytest.raises(RuntimeError, match=f"^{CODE_WRONG}$"):
                await join(provider, passcode="nope")
            await join(provider, passcode="k3x9qa")
            assert provider.state == MeetingState.CONNECTED
            assert stub.status_calls[-1]["body"] == {"name": "Room 1", "access_code": "k3x9qa"}
        finally:
            await shutdown(provider)

    async def test_a_meeting_not_started_is_waited_for_and_joined_once_it_starts(self):
        stub = BbbStub(SERVER)
        stub.running, stub.start_after = False, 3
        provider = await provider_for(stub)
        try:
            states = []
            provider.add_state_callback(states.append)
            await join(provider)
            assert states == [MeetingState.JOINING, MeetingState.IN_LOBBY, MeetingState.CONNECTED]
            assert len(stub.status_calls) == 3
            assert provider.current_meeting.waiting == ""
        finally:
            await shutdown(provider)

    async def test_while_the_meeting_has_not_started_the_table_is_told_so(self):
        stub = BbbStub(SERVER)
        stub.running = False
        provider = await provider_for(stub)
        try:
            task = asyncio.create_task(join(provider))
            await until(lambda: provider.state == MeetingState.IN_LOBBY)
            assert provider.current_meeting.waiting == "start"
            stub.running = True
            await task
            assert provider.state == MeetingState.CONNECTED
        finally:
            await shutdown(provider)

    async def test_a_meeting_that_never_starts_ends_the_wait_in_words(self):
        stub = BbbStub(SERVER)
        stub.running = False
        provider = await provider_for(stub)
        provider.LOBBY_TIMEOUT_S = 1
        try:
            with pytest.raises(RuntimeError, match="^The meeting did not start within 0 minutes$"):
                await join(provider)
            assert provider.state == MeetingState.ERROR
        finally:
            await shutdown(provider)

    @pytest.mark.parametrize("setup, words", [
        (lambda stub: setattr(stub, "signed_in_only", True), "lets only signed-in users join"),
        (lambda stub: setattr(stub, "rooms", set()), "There is no room abc-def-ghi on the BigBlueButton server bbb.example.test"),
        # Greenlight's room allows recording (its own default since 3.x) and its page asks each person to agree: nothing is recorded
        # yet, Greenlight asks and not BigBlueButton, and its owner can turn it off (found by the real run, T-016)
        (lambda stub: setattr(stub, "recording_consent", True), "^This Greenlight room may be recorded, and its page asks each person "
         "to agree: the room does not agree for the people in it. Its owner can turn off Allow room to be recorded in the room's "
         "settings$"),
    ])
    async def test_a_room_greenlight_will_not_let_the_room_into_is_said(self, setup, words):
        stub = BbbStub(SERVER)
        setup(stub)
        provider = await provider_for(stub)
        try:
            with pytest.raises(RuntimeError, match=words):
                await join(provider)
            assert provider.state == MeetingState.ERROR
            assert stub.joined_as == []
        finally:
            await shutdown(provider)


class TestASignedLink:
    async def test_it_is_joined_as_written_and_keeps_its_own_name(self):
        provider = await provider_for()
        try:
            info = await join(provider, SIGNED, display_name="Room 1")
            stub = provider._test_stub
            assert provider.state == MeetingState.CONNECTED
            assert stub.status_calls == [] and stub.joined_as == ["Ana's laptop"]   # the signature covers the name
            assert info.meeting_id == "m1"
            # the room's status (open on the local network) shows where the meeting is, never the link's signature (T-016 review)
            assert info.meeting_url == f"https://{SERVER}/bigbluebutton/api/join" and "checksum" not in info.meeting_url
        finally:
            await shutdown(provider)

    @pytest.mark.parametrize("key, words", [
        ("invalidMeetingIdentifier", "The meeting is not running on bbb.example.test"),
        # what BigBlueButton 4.0.2 answers for a meeting that was never created as well as one that was ended (seen on a real server)
        ("meetingForciblyEnded", "The meeting is not running on bbb.example.test: it has not been started yet, or it has ended"),
        ("checksumError", "did not accept this join link's signature"),
        ("maxParticipantsReached", "The meeting is full"),
        ("somethingNew", r"refused the join \(somethingNew\)"),
    ])
    async def test_a_join_bbb_web_refuses_is_said_from_its_key(self, key, words):
        stub = BbbStub(SERVER)
        stub.join_error = key
        provider = await provider_for(stub)
        try:
            with pytest.raises(RuntimeError, match=words):
                await join(provider, SIGNED)
            assert provider.state == MeetingState.ERROR
        finally:
            await shutdown(provider)


class TestOnlyTheListedServers:
    async def test_a_link_to_another_host_is_never_opened(self):
        provider = await provider_for()
        try:
            with pytest.raises(ValueError, match=NOT_A_BBB_LINK):
                await join(provider, "https://elsewhere.example.test/rooms/abc-def-ghi/join")
            assert not any("elsewhere" in url for url in provider._test_stub.requests)
        finally:
            await shutdown(provider)

    async def test_a_client_on_a_host_off_the_list_is_never_loaded_and_the_host_is_named(self):
        stub = BbbStub(SERVER)
        stub.client_host = "elsewhere.example.test"
        provider = await provider_for(stub)
        try:
            with pytest.raises(RuntimeError, match="went on to elsewhere.example.test, which is not one of the room's BigBlueButton servers"):
                await join(provider)
            assert not any("elsewhere" in url for url in stub.requests)
        finally:
            await shutdown(provider)

    async def test_a_second_host_on_the_list_is_followed(self):
        stub = BbbStub(SERVER)
        stub.client_host = "elsewhere.example.test"
        provider = await provider_for(stub, servers=(SERVER, "elsewhere.example.test"))
        try:
            await join(provider)
            assert provider.state == MeetingState.CONNECTED
            assert provider._page.url.startswith("https://elsewhere.example.test/html5client/join")
        finally:
            await shutdown(provider)

    async def test_the_meeting_sent_off_the_list_ends_and_the_page_is_never_loaded(self):
        provider = await provider_for()
        try:
            await join(provider)
            await hand(provider, "goTo('https://elsewhere.example.test/phish')")
            await until(lambda: provider.state == MeetingState.ERROR)
            assert "went on to elsewhere.example.test" in provider.current_meeting.error_message
            assert not any("elsewhere" in url for url in provider._test_stub.requests)
        finally:
            await shutdown(provider)

    async def test_a_page_off_the_list_the_guard_did_not_see_ends_the_meeting_and_the_host_is_named(self):
        """A server's redirect is a navigation the guard sees only by its first address: the page off the list loads, and the room ends
        the meeting as soon as it reads where the page is (the guard is taken off here to stand for that redirect)."""
        provider = await provider_for()
        try:
            await join(provider)
            await provider._page.unroute("**/*", provider._guard)
            await hand(provider, "goTo('https://elsewhere.example.test/signin')")
            await until(lambda: provider.state == MeetingState.ERROR)
            assert "went on to elsewhere.example.test, which is not one of the room's BigBlueButton servers" in (
                provider.current_meeting.error_message)
            assert any("elsewhere" in url for url in provider._test_stub.requests)      # it did load: what the documents say
        finally:
            await shutdown(provider)

    async def test_a_refused_join_redirected_off_the_list_by_bbb_web_is_said_without_the_link(self):
        """bbb-web sends a refused join to the link's errorRedirectUrl with errors= (an HTTP redirect, which the guard does not see);
        a page there that answers with an error and no page (403, as on the real server) makes the TV's navigation fail. The room says
        the refusal from its key, and never repeats the signed link in its words."""
        stub = BbbStub(SERVER)
        stub.join_error = "meetingForciblyEnded"
        stub.error_redirect = "https://elsewhere.example.test/sorry"
        provider = await provider_for(stub)
        try:
            with pytest.raises(RuntimeError) as raised:
                await join(provider, SIGNED)
            assert str(raised.value) == "The meeting is not running on bbb.example.test: it has not been started yet, or it has ended"
            assert provider.state == MeetingState.ERROR and "checksum" not in provider.current_meeting.error_message
        finally:
            await shutdown(provider)

    async def test_the_guard_comes_off_when_the_meeting_is_over(self):
        provider = await provider_for()
        try:
            await join(provider)
            await provider.leave_meeting()
            assert provider._guarded is None
        finally:
            await shutdown(provider)


class TestTheSound:
    @pytest.mark.parametrize("echo, pressed", [
        ("server", ["microphoneBtn", "echoYesBtn"]),
        ("local", ["microphoneBtn", "joinEchoTestButton"]),
        ("none", ["microphoneBtn"]),
        ("livekit", ["joinEchoTestButton"]),
    ])
    async def test_the_microphone_is_chosen_and_the_echo_test_passed_by_the_room(self, echo, pressed):
        provider = await provider_for(BbbStub(SERVER, echo=echo))
        try:
            await join(provider)
            calls = await page_calls(provider)
            assert [c for c in calls if c in ("microphoneBtn", "echoYesBtn", "joinEchoTestButton", "listenOnlyBtn", "echoNoBtn")] == pressed
        finally:
            await shutdown(provider)

    @pytest.mark.parametrize("behaviour", [{"onlyListen": True}, {"forceListen": True}])
    async def test_listen_only_is_never_chosen_and_a_server_that_allows_nothing_else_ends_the_join(self, behaviour):
        provider = await provider_for(BbbStub(SERVER, **behaviour))
        try:
            with pytest.raises(RuntimeError, match=ONLY_LISTEN):
                await join(provider)
            assert "listenOnlyBtn" not in provider._test_stub.pressed()
            assert provider.state == MeetingState.ERROR
        finally:
            await shutdown(provider)

    async def test_bigbluebutton_2_7_is_joined_too(self):
        provider = await provider_for(BbbStub(SERVER, version="2.7"))
        try:
            await join(provider)
            assert provider.state == MeetingState.CONNECTED
            assert "closeModal" not in await page_calls(provider)
        finally:
            await shutdown(provider)


class TestWaitingForAModerator:
    async def test_the_guest_page_is_the_lobby_until_the_room_is_let_in(self):
        provider = await provider_for(BbbStub(SERVER, guest=True))
        try:
            task = asyncio.create_task(join(provider))
            await until(lambda: provider.state == MeetingState.IN_LOBBY, 10)
            assert provider.current_meeting.waiting == "host"
            await hand(provider, "admit()")
            await task
            assert provider.state == MeetingState.CONNECTED
        finally:
            await shutdown(provider)

    async def test_a_refusal_is_said_and_the_tv_goes_back_to_its_screensaver(self):
        provider = await provider_for(BbbStub(SERVER, guest=True))
        try:
            task = asyncio.create_task(join(provider))
            await until(lambda: provider.state == MeetingState.IN_LOBBY, 10)
            await hand(provider, "deny()")
            with pytest.raises(RuntimeError, match="^The meeting's moderator did not let the room in$"):
                await task
            assert provider.state == MeetingState.ERROR
            assert not provider._page.url.startswith(f"https://{SERVER}/")
        finally:
            await shutdown(provider)

    async def test_nobody_letting_the_room_in_ends_the_wait(self):
        provider = await provider_for(BbbStub(SERVER, guest=True))
        provider.LOBBY_TIMEOUT_S = 1
        try:
            with pytest.raises(RuntimeError, match="^Nobody let the room in within 0 minutes$"):
                await join(provider)
        finally:
            await shutdown(provider)


class TestTheControls:
    async def test_mute_and_unmute_press_the_client_s_buttons_and_answer_what_it_shows(self):
        provider = await provider_for()
        try:
            await join(provider, mic_on=True)
            assert await provider.set_mute(True) is True
            assert provider.current_meeting.controls["mute"]["on"] is False
            assert await provider.set_mute(False) is False
            controls = await provider.control("mute")
            assert controls["mute"]["on"] is False and provider.current_meeting.is_muted is True
        finally:
            await shutdown(provider)

    async def test_two_taps_in_a_row_both_reach_a_client_that_drops_a_second_press_within_half_a_second(self):
        # BigBlueButton 4.0.2's microphone button drops a press that comes within 500 ms of the one before (seen on a real server):
        # the room spaces its presses of that button
        provider = await provider_for(BbbStub(SERVER, micDebounceMs=500))
        try:
            await join(provider, mic_on=False)
            assert (await provider.control("mute"))["mute"]["on"] is True
            assert (await provider.control("mute"))["mute"]["on"] is False
            assert (await provider.control("mute"))["mute"]["on"] is True
        finally:
            await shutdown(provider)

    async def test_a_press_the_page_ignores_is_a_refusal_in_words(self):
        provider = await provider_for(BbbStub(SERVER, ignore=["unmuteMicButton"]))
        try:
            await join(provider, mic_on=False)
            with pytest.raises(MeetingControlError, match="did not unmute the microphone"):
                await provider.set_mute(False)
            assert provider.current_meeting.is_muted is True
        finally:
            await shutdown(provider)

    async def test_the_camera_goes_on_through_its_dialog_and_off(self):
        provider = await provider_for()
        try:
            await join(provider, camera_on=False)
            assert await provider.set_camera(True) is True
            assert await provider.set_camera(False) is False
            controls = await provider.control("camera")
            assert controls["camera"]["on"] is True
        finally:
            await shutdown(provider)

    async def test_a_meeting_with_no_camera_for_viewers_offers_none(self):
        provider = await provider_for(BbbStub(SERVER, webcam=False))
        try:
            info = await join(provider, camera_on=True)     # asked, and not possible: said in the journal, not a failed join
            assert provider.state == MeetingState.CONNECTED
            assert info.controls["camera"]["available"] is False
            with pytest.raises(MeetingControlError, match="no camera button"):
                await provider.set_camera(True)
        finally:
            await shutdown(provider)

    async def test_the_hand_goes_up_and_down(self):
        provider = await provider_for()
        try:
            await join(provider)
            assert (await provider.control("raise_hand"))["raise_hand"]["on"] is True
            assert (await provider.control("raise_hand"))["raise_hand"]["on"] is False
        finally:
            await shutdown(provider)

    async def test_a_moderator_s_mute_reaches_the_table(self):
        provider = await provider_for()
        try:
            await join(provider, mic_on=True)
            await hand(provider, "moderatorMutes()")
            await until(lambda: provider.current_meeting.controls["mute"]["on"] is False)
        finally:
            await shutdown(provider)

    async def test_what_the_page_cannot_do_is_refused(self):
        provider = await provider_for()
        try:
            await join(provider)
            with pytest.raises(MeetingControlError, match="Not available in a BigBlueButton meeting"):
                await provider.control("host.mute_all")
        finally:
            await shutdown(provider)


class TestTheEnd:
    @pytest.mark.parametrize("version", ["4.0", "2.7"])
    async def test_leave_presses_the_client_s_own_leave_and_gives_the_tv_back(self, version):
        provider = await provider_for(BbbStub(SERVER, version=version))
        try:
            await join(provider)
            await provider.leave_meeting()
            assert provider.state == MeetingState.IDLE and provider.current_meeting is None
            assert any(url.startswith(f"https://{SERVER}/logout") for url in provider._test_stub.requests)
        finally:
            await shutdown(provider)

    async def test_the_meeting_ending_returns_the_room_to_idle(self):
        provider = await provider_for()
        try:
            await join(provider)
            await hand(provider, "end()")
            await until(lambda: provider.state == MeetingState.IDLE)
        finally:
            await shutdown(provider)

    @pytest.mark.parametrize("redirect", [False, True])
    async def test_a_removal_is_said(self, redirect):
        provider = await provider_for()
        try:
            await join(provider)
            await hand(provider, f"remove({'true' if redirect else 'false'})")
            await until(lambda: provider.state == MeetingState.ERROR)
            assert provider.current_meeting.error_message == "A moderator removed the room from the meeting"
        finally:
            await shutdown(provider)

    async def test_a_recording_the_client_asks_each_person_to_agree_to_is_not_agreed_to(self):
        provider = await provider_for(BbbStub(SERVER, recording=True))
        try:
            with pytest.raises(RuntimeError, match=RECORDING_ASKED):
                await join(provider)
            assert "recordingNotifyContinue" not in provider._test_stub.pressed()
        finally:
            await shutdown(provider)

    async def test_a_recording_question_in_the_meeting_makes_the_room_leave(self):
        provider = await provider_for()
        try:
            await join(provider)
            await hand(provider, "recordingAsks()")
            await until(lambda: provider.state == MeetingState.ERROR)
            assert provider.current_meeting.error_message == RECORDING_ASKED
        finally:
            await shutdown(provider)


class TestBuiltFromTheConfig:
    def test_the_provider_takes_the_room_s_list(self):
        config = Config.from_dict({"meeting": {"platforms": ["bigbluebutton"], "bigbluebutton_domains": ["BBB.example.test"]},
                                   "room": {"name": "Room 1"}})
        provider = build_provider("bigbluebutton", config)
        assert isinstance(provider, BigBlueButtonProvider)
        assert provider.servers == ["bbb.example.test"] and provider.display_name == "BigBlueButton"
        assert provider.can_handle_url(LINK) and provider.extract_meeting_id(LINK) == "abc-def-ghi"
        assert not provider.can_handle_url("https://bbb.example.org/rooms/abc/join")

    def test_no_server_named_is_said_once(self, caplog):
        config = Config.from_dict({"meeting": {"platforms": ["bigbluebutton"]}})
        build_provider("bigbluebutton", config)
        assert "names no server" in caplog.text


def test_greenlight_s_recording_words_are_not_the_client_s():
    """A Greenlight room that allows recording is not a meeting being recorded: its words are its own (T-016 review)."""
    assert GREENLIGHT_RECORDING != RECORDING_ASKED and "BigBlueButton asks" not in GREENLIGHT_RECORDING
