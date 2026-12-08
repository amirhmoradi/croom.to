"""
The Nextcloud Talk provider end to end in the venv's headless Chromium, against a stand-in for a Nextcloud server with Talk (spec
2026-12-08 Nextcloud Talk, section 7): the real provider and the real TV display, with every request for the made-up server answered by
tests/unit/meeting/nextcloud_talk_stub.py. Nothing here reaches a Nextcloud server.
"""

import asyncio

import pytest

playwright = pytest.importorskip("playwright.async_api")

from croom.core.config import Config  # noqa: E402
from croom.meeting.providers import build_provider  # noqa: E402
from croom.meeting.providers.base import MeetingControlError, MeetingState  # noqa: E402
from croom.meeting.providers.nextcloud_talk import (  # noqa: E402
    NOT_A_TALK_LINK,
    NOT_FOR_GUESTS,
    PASSWORD_ASKED,
    PASSWORD_WRONG,
    NextcloudTalkProvider,
)
from tests.unit.meeting.nextcloud_talk_stub import TalkStub  # noqa: E402

SERVER = "cloud.example.test"
LINK = f"https://{SERVER}/call/abcd1234"


async def provider_for(stub=None, servers=(SERVER,)):
    from croom.meeting.display import TvDisplay
    stub = stub or TalkStub(SERVER, pollMs=100)
    display = TvDisplay("about:blank", headless=True)
    await display.start()
    await stub.serve(display.context, "elsewhere.example.test")
    provider = NextcloudTalkProvider(servers, room_name="Room 1", display=display)
    provider.POLL_S, provider.API_S, provider.API_JOINING_S, provider.PRESS_POLL_S = 0.05, 0.3, 0.1, 0.05
    # As on a TV (10 reads of 1 s against the API every 5 s), a page lost for LOST_READS outlasts one API_S: the API says why first
    provider.CONFIRM_S, provider.BUTTON_WAIT_S, provider.LOST_READS = 1.5, 3, 10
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
    return await provider._page.evaluate("window.__talkCalls || []")


async def hand(provider, script):
    """The test's hand on the stand-in's page."""
    await provider._page.evaluate(f"() => {{ window.__talk.{script}; }}")


async def until(check, seconds=5.0):
    deadline = asyncio.get_running_loop().time() + seconds
    while asyncio.get_running_loop().time() < deadline:
        if check():
            return
        await asyncio.sleep(0.05)
    assert check()


class TestJoining:
    async def test_with_no_call_going_on_the_room_gives_its_name_and_starts_the_call(self):
        provider = await provider_for()
        try:
            states = []
            provider.add_state_callback(states.append)
            info = await join(provider, display_name="Board room", camera_on=True, mic_on=True)
            stub = provider._test_stub
            assert provider.state == MeetingState.CONNECTED and states == [MeetingState.JOINING, MeetingState.CONNECTED]
            assert (info.platform, info.meeting_id, info.meeting_url) == ("nextcloud_talk", "abcd1234", f"{LINK}?forceLanguage=en")
            # Talk asked for a name: typed into its dialog; then Start call, and the device dialog's own button
            assert stub.pressed() == ["name", "start", "call-dialog"]
            assert stub.renames == ["Board room"]
            assert stub.flags() == [1 | 2 | 4]
            assert info.is_muted is False and info.is_camera_on is True       # as the page shows them
            controls = info.controls
            assert controls["mute"] == {"available": True, "on": True}
            assert controls["camera"] == {"available": True, "on": True}
            for name in ("raise_hand", "reactions", "captions", "layout", "pin", "hide_self", "chat", "chat_send"):
                assert controls[name]["available"] is False, name
            assert controls["host"]["role"] == "participant" and controls["leave"]["available"] is True
        finally:
            await shutdown(provider)

    async def test_the_page_is_asked_in_english(self):
        stub = TalkStub(SERVER, pollMs=100)
        stub.force_language = "de"                     # a server that forces German on everyone
        provider = await provider_for(stub)
        try:
            await join(provider)
            first = stub.pages[0]
            assert first["url"] == f"{LINK}?forceLanguage=en" and first["accept_language"].startswith("en")
            assert await provider._page.evaluate("document.documentElement.lang") == "en"
        finally:
            await shutdown(provider)

    async def test_with_a_call_going_on_the_room_renames_itself_through_talk_s_api_and_joins_it(self):
        stub = TalkStub(SERVER, pollMs=100)
        stub.start_call()
        provider = await provider_for(stub)
        try:
            await join(provider)
            assert stub.pressed() == ["join", "call-dialog"]      # no name dialog while a call is going on
            assert stub.renames == ["Room 1"]
        finally:
            await shutdown(provider)

    async def test_microphone_and_camera_off_at_join_are_set_in_the_device_check(self):
        provider = await provider_for()
        try:
            info = await join(provider, camera_on=False, mic_on=False)
            stub = provider._test_stub
            assert stub.pressed() == ["name", "start", "mic-dialog", "camera-dialog", "call-dialog"]
            assert stub.flags() == [1]
            assert info.is_muted is True and info.is_camera_on is False
            assert info.controls["mute"] == {"available": True, "on": False}
        finally:
            await shutdown(provider)

    async def test_a_page_with_no_device_check_joins_at_the_call_s_button_and_the_room_sets_the_devices_in_the_call(self):
        provider = await provider_for(TalkStub(SERVER, pollMs=100, noMediaSettings=True))
        try:
            info = await join(provider, mic_on=False)
            assert provider._test_stub.pressed() == ["name", "start", "mic"]
            assert info.is_muted is True
        finally:
            await shutdown(provider)

    @pytest.mark.parametrize("root, link", [("/nextcloud", f"https://{SERVER}/nextcloud/call/abcd1234"),
                                            ("", f"https://{SERVER}/index.php/call/abcd1234")])
    async def test_a_nextcloud_under_a_path_or_with_index_php_is_joined_there(self, root, link):
        provider = await provider_for(TalkStub(SERVER, root=root, pollMs=100))
        try:
            await join(provider, link)
            assert provider.state == MeetingState.CONNECTED
        finally:
            await shutdown(provider)

    async def test_a_nextcloud_that_shows_talk_in_another_language_ends_the_join_in_words(self):
        stub = TalkStub(SERVER, pollMs=100)
        stub.old, stub.force_language = True, "de"     # older than 31: forceLanguage is not read
        provider = await provider_for(stub)
        try:
            with pytest.raises(RuntimeError, match="^This Nextcloud server shows Talk in another language, and the room reads only its "
                                                   "English page$"):
                await join(provider)
            assert "start" not in stub.pressed() and provider.state == MeetingState.ERROR
        finally:
            await shutdown(provider)

    async def test_a_button_a_talk_version_renamed_is_said_and_never_guessed(self):
        provider = await provider_for(TalkStub(SERVER, pollMs=100, renamed={"start": "Begin call"}))
        try:
            with pytest.raises(RuntimeError, match=r"^The room did not find Talk's Start call button: this Talk version may have changed it$"):
                await join(provider)
            assert "start" not in provider._test_stub.pressed()
        finally:
            await shutdown(provider)


class TestAGuestEveryTime:
    async def test_nothing_of_an_earlier_join_is_found_by_the_next(self):
        provider = await provider_for()
        try:
            await join(provider, mic_on=False)
            await provider.leave_meeting()
            await join(provider)
            first, second = provider._test_stub.loads
            # no guest name, no mute, no showMediaSettings; and a new guest session, the one the server gave this load
            assert first == {"storage": [], "cookies": "nc_session=s1"}
            assert second == {"storage": [], "cookies": "nc_session=s2"}
            assert provider.current_meeting.is_muted is False
            assert provider._test_stub.pressed().count("name") == 2
        finally:
            await shutdown(provider)

    async def test_the_origin_is_cleared_when_the_call_ends(self):
        provider = await provider_for()
        try:
            await join(provider)
            await provider.leave_meeting()
            await provider._page.goto(f"https://{SERVER}/apps/files/")
            assert await provider._page.evaluate("Object.keys(localStorage).length") == 0
            assert await provider._page.evaluate("document.cookie") == ""
        finally:
            await shutdown(provider)


class TestOnlyTheListedServers:
    async def test_a_link_to_another_host_is_never_opened(self):
        provider = await provider_for()
        try:
            with pytest.raises(ValueError, match=NOT_A_TALK_LINK):
                await join(provider, "https://elsewhere.example.test/call/abcd1234")
            assert not any("elsewhere" in url for url in provider._test_stub.requests)
        finally:
            await shutdown(provider)

    @pytest.mark.parametrize("token, conversation", [("abcd1234", {"public": False}), ("zzzz9999", None)])
    async def test_a_conversation_not_open_to_guests_or_none_ends_at_the_login_page_and_is_not_tried_again(self, token, conversation):
        stub = TalkStub(SERVER, pollMs=100)
        if conversation is not None:
            stub.conversations[token] = TalkStub.conversation(**conversation)
        provider = await provider_for(stub)
        try:
            with pytest.raises(RuntimeError) as raised:
                await join(provider, f"https://{SERVER}/call/{token}")
            assert str(raised.value) == NOT_FOR_GUESTS
            assert not any("/login" in url for url in stub.requests)          # the login page itself was never loaded
            assert len(stub.pages) == 1                                       # and the room did not try again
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

    async def test_the_guard_comes_off_when_the_call_is_over(self):
        provider = await provider_for()
        try:
            await join(provider)
            await provider.leave_meeting()
            assert provider._guarded is None and provider._headers_on is None
        finally:
            await shutdown(provider)


class TestThePassword:
    def stub(self):
        stub = TalkStub(SERVER, pollMs=100)
        stub.conversations["abcd1234"]["password"] = "s3cret pass"
        return stub

    async def test_without_one_the_join_asks_for_it_and_posts_nothing(self):
        stub = self.stub()
        provider = await provider_for(stub)
        try:
            with pytest.raises(RuntimeError, match=f"^{PASSWORD_ASKED}$"):
                await join(provider)
            assert stub.passwords == []
        finally:
            await shutdown(provider)

    async def test_a_wrong_one_is_said_after_one_try(self):
        stub = self.stub()
        provider = await provider_for(stub)
        try:
            with pytest.raises(RuntimeError, match=f"^{PASSWORD_WRONG}$"):
                await join(provider, passcode="guess")
            assert stub.passwords == ["guess"]
        finally:
            await shutdown(provider)

    async def test_the_right_one_is_posted_in_the_page_s_own_form_and_the_room_joins(self):
        stub = self.stub()
        provider = await provider_for(stub)
        try:
            await join(provider, passcode="s3cret pass")
            assert provider.state == MeetingState.CONNECTED and stub.passwords == ["s3cret pass"]
            post = next(page for page in stub.pages if page["method"] == "POST")
            assert post["url"] == f"{LINK}?forceLanguage=en"                  # the form's post is asked in English too
        finally:
            await shutdown(provider)


class TestWaiting:
    async def test_a_lobby_is_the_waiting_room_until_a_moderator_lifts_it(self):
        stub = TalkStub(SERVER, pollMs=100)
        stub.conversations["abcd1234"]["lobby"] = 1
        provider = await provider_for(stub)
        whys = []
        wait = provider._wait
        provider._wait = lambda why: (whys.append(why), wait(why))[1]
        try:
            task = asyncio.create_task(join(provider))
            await until(lambda: provider.state == MeetingState.IN_LOBBY, 10)
            assert provider.current_meeting.waiting == "host"
            assert "start" not in stub.pressed()
            await asyncio.sleep(0.5)
            # Talk's defaults for a session that has not joined yet (no lobby, nothing it may start) are never read as a wait
            assert set(whys) == {"host"}, whys
            stub.lift_lobby()
            await task
            assert provider.state == MeetingState.CONNECTED and provider.current_meeting.waiting == ""
        finally:
            await shutdown(provider)

    async def test_a_call_the_room_may_not_start_is_waited_for_and_joined_when_a_moderator_starts_it(self):
        stub = TalkStub(SERVER, pollMs=100)
        stub.conversations["abcd1234"]["can_start"] = False
        provider = await provider_for(stub)
        try:
            task = asyncio.create_task(join(provider))
            await until(lambda: provider.state == MeetingState.IN_LOBBY, 10)
            assert provider.current_meeting.waiting == "start"
            stub.start_call()
            await task
            assert provider.state == MeetingState.CONNECTED
            assert "join" in stub.pressed() and "start" not in stub.pressed()
        finally:
            await shutdown(provider)

    async def test_a_lobby_lifted_is_waited_for_on_the_page_until_talk_refreshes_it(self):
        """Talk's page learns of a lifted lobby at its next refresh of the conversation, up to 30 s later without the high-performance
        backend (a real Talk 25 took about 20 s): the room does not call the button missing before the page could show it."""
        stub = TalkStub(SERVER, pollMs=100, refreshMs=6000)
        stub.conversations["abcd1234"]["lobby"] = 1
        provider = await provider_for(stub)
        provider.PAGE_REFRESH_S = 8
        try:
            task = asyncio.create_task(join(provider))
            await until(lambda: provider.state == MeetingState.IN_LOBBY, 10)
            stub.lift_lobby()
            await asyncio.wait_for(task, 20)
            assert provider.state == MeetingState.CONNECTED and "start" in stub.pressed()
        finally:
            await shutdown(provider)

    async def test_removed_while_waiting_in_the_lobby_is_said(self):
        """Talk answers a removed guest of a public conversation with 200 and its defaults, not 404 (lib/Manager.php getRoomForUserByToken,
        lib/Service/RoomFormatter.php): the room reads that as removed, not as a lobby lifted."""
        stub = TalkStub(SERVER, pollMs=100)
        stub.conversations["abcd1234"]["lobby"] = 1
        provider = await provider_for(stub)
        provider.LOBBY_TIMEOUT_S = 4
        try:
            task = asyncio.create_task(join(provider))
            await until(lambda: provider.state == MeetingState.IN_LOBBY, 10)
            stub.remove()
            with pytest.raises(RuntimeError, match="^The room was removed from the Talk conversation"):
                await task
            assert stub.pressed() == []
        finally:
            await shutdown(provider)

    async def test_nobody_letting_the_room_in_ends_the_wait_and_gives_the_tv_back(self):
        stub = TalkStub(SERVER, pollMs=100)
        stub.conversations["abcd1234"]["lobby"] = 1
        provider = await provider_for(stub)
        provider.LOBBY_TIMEOUT_S = 1
        try:
            with pytest.raises(RuntimeError, match="^Nobody let the room in within 0 minutes$"):
                await join(provider)
            assert provider.current_meeting.waiting == ""
            assert not provider._page.url.startswith(f"https://{SERVER}/")
        finally:
            await shutdown(provider)

    async def test_a_recording_that_asks_each_person_s_consent_is_not_consented_to(self):
        stub = TalkStub(SERVER, pollMs=100)
        stub.conversations["abcd1234"]["consent"] = 1
        provider = await provider_for(stub)
        try:
            with pytest.raises(RuntimeError, match="^This call may be recorded, and Nextcloud Talk asks each person to agree: the room does "
                                                   "not agree for the people in it$"):
                await join(provider)
            assert "call-dialog" not in stub.pressed() and stub.flags() == [0]
        finally:
            await shutdown(provider)


class TestTheControls:
    async def test_mute_and_unmute_press_the_page_s_button_and_answer_what_it_shows(self):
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
        provider = await provider_for(TalkStub(SERVER, pollMs=100, ignore=["mic"]))
        try:
            await join(provider)
            with pytest.raises(MeetingControlError, match="^Nextcloud Talk did not mute the microphone$"):
                await provider.control("mute")
            assert provider.current_meeting.is_muted is False
        finally:
            await shutdown(provider)

    async def test_a_microphone_the_conversation_does_not_allow_is_not_offered(self):
        provider = await provider_for(TalkStub(SERVER, pollMs=100, micLocked=True))
        try:
            info = await join(provider)
            assert info.controls["mute"]["available"] is False
            with pytest.raises(MeetingControlError, match="Nextcloud Talk shows no microphone button"):
                await provider.control("mute")
        finally:
            await shutdown(provider)

    async def test_what_the_page_cannot_do_is_refused(self):
        provider = await provider_for()
        try:
            await join(provider)
            for name in ("raise_hand", "host.mute_all", "chat.send"):
                with pytest.raises(MeetingControlError, match="Not available in a Nextcloud Talk call"):
                    await provider.control(name)
        finally:
            await shutdown(provider)

    async def test_a_recording_under_way_is_said_under_the_title(self):
        stub = TalkStub(SERVER, pollMs=100)
        stub.conversations["abcd1234"]["recording"] = 1
        provider = await provider_for(stub)
        try:
            info = await join(provider)
            assert info.recording is True and info.notice == "This meeting is being recorded."
            stub.conversations["abcd1234"]["recording"] = 0
            await until(lambda: provider.current_meeting.recording is False)
            assert provider.current_meeting.notice == ""
        finally:
            await shutdown(provider)


class TestTheEnd:
    async def test_leave_presses_the_page_s_own_leave_call_and_gives_the_tv_back(self):
        provider = await provider_for()
        try:
            await join(provider)
            await provider.leave_meeting()
            assert provider.state == MeetingState.IDLE and provider.current_meeting is None
            assert "leave" in provider._test_stub.pressed() and provider._test_stub.flags() == [0]
            assert not provider._page.url.startswith(f"https://{SERVER}/")
        finally:
            await shutdown(provider)

    async def test_a_page_that_ignores_leave_call_is_closed_all_the_same(self):
        provider = await provider_for(TalkStub(SERVER, pollMs=100, ignore=["leave"]))
        try:
            await join(provider)
            await provider.leave_meeting()
            assert provider.state == MeetingState.IDLE
            assert not provider._page.url.startswith(f"https://{SERVER}/")
        finally:
            await shutdown(provider)

    async def test_the_call_ended_for_everyone_returns_the_room_to_idle(self):
        provider = await provider_for()
        try:
            await join(provider)
            provider._test_stub.end_call()
            await until(lambda: provider.state == MeetingState.IDLE)
            assert provider.current_meeting is None
        finally:
            await shutdown(provider)

    async def test_taken_out_of_a_call_that_goes_on_is_said(self):
        provider = await provider_for()
        try:
            await join(provider)
            provider._test_stub.drop()
            await until(lambda: provider.state == MeetingState.ERROR)
            assert provider.current_meeting.error_message == "Nextcloud Talk took the room out of the call"
        finally:
            await shutdown(provider)

    async def test_removed_by_a_moderator_is_said(self):
        provider = await provider_for()
        try:
            await join(provider)
            provider._test_stub.remove()
            await until(lambda: provider.state == MeetingState.ERROR)
            assert provider.current_meeting.error_message == ("The room was removed from the Talk conversation, or the conversation was "
                                                              "deleted or closed to guests")
        finally:
            await shutdown(provider)

    @pytest.mark.parametrize("script, words", [
        ("notFound()", "The room was removed from the Talk conversation, or the conversation was deleted or closed to guests"),
        ("forbidden()", "Nextcloud Talk no longer lets the room into this conversation"),
        ("duplicate()", "The room's guest session was opened a second time elsewhere, and Talk kept only one"),
    ])
    async def test_a_page_talk_sends_away_from_the_conversation_is_said(self, script, words):
        provider = await provider_for()
        try:
            await join(provider)
            await hand(provider, script)
            await until(lambda: provider.state == MeetingState.ERROR)
            assert provider.current_meeting.error_message == words
            assert not provider._page.url.startswith(f"https://{SERVER}/")
        finally:
            await shutdown(provider)


class TestBuiltFromTheConfig:
    def test_the_provider_takes_the_room_s_list(self):
        config = Config.from_dict({"meeting": {"platforms": ["nextcloud_talk"], "nextcloud_talk_domains": ["CLOUD.example.test"]},
                                   "room": {"name": "Room 1"}})
        provider = build_provider("nextcloud_talk", config)
        assert isinstance(provider, NextcloudTalkProvider)
        assert provider.servers == ["cloud.example.test"] and provider.display_name == "Nextcloud Talk"
        assert provider.can_handle_url(LINK) and provider.extract_meeting_id(LINK) == "abcd1234"
        assert not provider.can_handle_url("https://cloud.example.org/call/abcd1234")

    def test_no_server_named_is_said_once(self, caplog):
        config = Config.from_dict({"meeting": {"platforms": ["nextcloud_talk"]}})
        build_provider("nextcloud_talk", config)
        assert "names no server" in caplog.text
