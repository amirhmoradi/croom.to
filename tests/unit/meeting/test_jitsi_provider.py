"""
The Jitsi Meet provider end to end in the venv's headless Chromium, against a stand-in for a Jitsi Meet server (spec 2026-11-29,
section 7): the real page, the real loopback site and the real provider, with `external_api.js` answered by tests/unit/meeting/
jitsi_stub.py at a made-up server name. Nothing here reaches a Jitsi server.
"""

import asyncio
import base64
import json
import logging

import pytest

playwright = pytest.importorskip("playwright.async_api")

from croom.core.config import Config  # noqa: E402
from croom.meeting.jitsi_auth import JitsiCredentials  # noqa: E402
from croom.meeting.providers import build_provider  # noqa: E402
from croom.meeting.providers.base import MeetingControlError, MeetingState  # noqa: E402
from croom.meeting.providers.jitsi import NOT_A_JITSI_LINK, PASSWORD_ASKED, PASSWORD_WRONG, JitsiProvider  # noqa: E402
from tests.unit.meeting.jitsi_stub import STUB_JS, serve_jitsi, stub  # noqa: E402

SERVER = "meet.example.test"
OTHER = "jitsi.partner.test"
LINK = f"https://{SERVER}/WeeklyReview"
ANA = {"id": "ana1", "displayName": "Ana"}
BO = {"id": "bo2", "displayName": "Bo", "audioMuted": True, "videoMuted": True}


async def provider_for(script=STUB_JS, servers=(SERVER,), credentials=None, served=(SERVER,), requests=None, fast=True):
    from croom.meeting.display import TvDisplay
    display = TvDisplay("about:blank", headless=True)
    await display.start()
    for server in served:
        await serve_jitsi(display.context, server, script, requests)
    provider = JitsiProvider(servers, credentials=credentials, room_name="Room 1", display=display)
    if fast:   # the page's waits, short: a command that brings no event is not waited for five seconds
        provider.PAGE_WAITS = {"confirmMs": 400, "leaveMs": 400, "readMs": 1000, "scriptMs": 3000}
    await provider.initialize()
    provider._test_display = display
    return provider


async def join(provider, link=None, **how):
    """A join as the meeting service makes it: with the room's name."""
    return await provider.join_meeting(link or LINK, display_name="Room 1", **how)


async def shutdown(provider):
    """Providers do not own the browser: stop the display too."""
    await provider.shutdown()
    await provider._test_display.stop()


async def calls(provider, kind="command"):
    return [call[1:] for call in await provider._page.evaluate("window.__jitsiCalls") if call[0] == kind]


async def commands(provider):
    return [name for name, _ in await calls(provider)]


async def made(provider):
    """The one API object the page made: (domain, options)."""
    [new] = await calls(provider, "new")
    return new[0], new[1]


async def hand(provider, script):
    """The test's hand on the stand-in's meeting."""
    await provider._page.evaluate(f"() => {{ window.__jitsiApi.{script}; }}")


async def until(check, seconds=5.0):
    deadline = asyncio.get_running_loop().time() + seconds
    while asyncio.get_running_loop().time() < deadline:
        if check():
            return
        await asyncio.sleep(0.02)
    assert check()


def claims(token):
    payload = token.split(".")[1]
    return json.loads(base64.urlsafe_b64decode(payload + "=" * (-len(payload) % 4)))


class TestJoin:
    async def test_joins_the_meeting_on_the_named_server_as_the_room(self):
        provider = await provider_for()
        try:
            states = []
            provider.add_state_callback(states.append)
            info = await provider.join_meeting(LINK, display_name="Room 1", camera_on=True, mic_on=False)
            assert provider.state == MeetingState.CONNECTED and states == [MeetingState.JOINING, MeetingState.CONNECTED]
            assert (info.platform, info.meeting_id, info.meeting_url) == ("jitsi", "WeeklyReview", LINK)
            domain, options = await made(provider)
            assert domain == SERVER and options["roomName"] == "WeeklyReview"
            assert options["userInfo"] == {"displayName": "Room 1"}
            assert "jwt" not in options
            config = options["configOverwrite"]
            assert config["startWithAudioMuted"] is True and config["startWithVideoMuted"] is False
            assert config["prejoinConfig"] == {"enabled": False}          # nobody is at the TV to press Join meeting
            assert config["lobby"] == {"autoKnock": True}
            assert config["disableThirdPartyRequests"] is True
            assert info.is_muted is True and info.is_camera_on is True     # as Jitsi has it, read once the room is in
        finally:
            await shutdown(provider)

    async def test_the_tv_shows_the_meeting_in_a_frame_of_that_server_with_the_room_s_camera_and_microphone(self):
        provider = await provider_for()
        try:
            await join(provider)
            await until_page(provider, "window.__jitsiFrame !== null")
            frame = await provider._page.evaluate("window.__jitsiFrame")
            assert frame["href"].startswith(f"https://{SERVER}/WeeklyReview")
            assert frame["camera"] is True and frame["microphone"] is True
            assert frame["displayCapture"] is False     # the room shares nothing in this version, and the frame is not handed the screen
            box = await provider._page.evaluate("(() => { const r = document.querySelector('#croom-meeting iframe').getBoundingClientRect();"
                                                " return [r.width, r.height, innerWidth, innerHeight]; })()")
            assert box[0] == box[2] and box[1] == box[3]     # the meeting fills the TV
            assert await provider._page.evaluate("document.getElementById('croom-status').hidden") is True
        finally:
            await shutdown(provider)

    async def test_a_link_s_query_and_fragment_are_not_read(self):
        provider = await provider_for()
        try:
            info = await provider.join_meeting(f"{LINK}?jwt=someone-elses-token#config.startWithAudioMuted=false&config.prejoinConfig.enabled=true",
                                               mic_on=False)
            _, options = await made(provider)
            assert "jwt" not in options and options["roomName"] == "WeeklyReview"
            assert options["configOverwrite"]["startWithAudioMuted"] is True
            assert info.meeting_url == LINK
            assert "someone-elses-token" not in provider._page.url
        finally:
            await shutdown(provider)

    async def test_a_link_to_another_host_is_never_opened(self):
        requests = []
        provider = await provider_for(served=(SERVER, OTHER), requests=requests)
        try:
            before = provider._page.url
            for link in (f"https://{OTHER}/WeeklyReview", f"https://evil.test/{SERVER}/WeeklyReview", f"https://{SERVER}@{OTHER}/WeeklyReview",
                         f"https://sub.{SERVER}/WeeklyReview", f"https://{SERVER}/", "WeeklyReview"):
                with pytest.raises(ValueError, match=NOT_A_JITSI_LINK):
                    await provider.join_meeting(link)
            assert provider.state == MeetingState.IDLE and provider._page.url == before
            assert requests == []      # nothing was asked of any server
        finally:
            await shutdown(provider)

    async def test_a_server_that_does_not_answer_is_said_in_words_and_the_tv_has_its_screensaver_back(self):
        provider = await provider_for(served=())      # nothing answers at the server's name
        try:
            with pytest.raises(RuntimeError) as failure:
                await join(provider)
            assert str(failure.value) == (f"Could not load Jitsi Meet from {SERVER}: check the server's name in Settings, "
                                          "and that the room can reach it")
            assert provider.state == MeetingState.ERROR and provider.current_meeting.error_message == str(failure.value)
            assert provider._page.url == "about:blank"       # (the display's idle page in this test)
        finally:
            await shutdown(provider)

    async def test_a_server_that_is_not_jitsi_is_said_in_words(self):
        provider = await provider_for(script="window.somethingElse = true;")
        try:
            with pytest.raises(RuntimeError, match="did not answer as a Jitsi Meet server does"):
                await join(provider)
        finally:
            await shutdown(provider)

    async def test_a_server_that_says_nothing_is_given_up_on(self):
        provider = await provider_for(script=stub(silent=True))
        try:
            provider.CONNECT_TIMEOUT_S = 0.5
            with pytest.raises(RuntimeError, match=f"Jitsi Meet on {SERVER} did not let the room into the meeting and did not say why"):
                await join(provider)
            assert ["dispose"] not in await provider._page.evaluate("window.__jitsiCalls || []")   # the page is gone: about:blank has no log
            assert provider._page.url == "about:blank"
        finally:
            await shutdown(provider)

    async def test_joining_again_after_leaving_makes_a_new_meeting(self):
        provider = await provider_for()
        try:
            await join(provider, None, mic_on=False)
            await provider.leave_meeting()
            assert provider.state == MeetingState.IDLE and provider.current_meeting is None
            info = await provider.join_meeting(f"https://{SERVER}/Standup", mic_on=True)
            assert info.meeting_id == "Standup" and info.is_muted is False
            assert provider.state == MeetingState.CONNECTED
        finally:
            await shutdown(provider)

    async def test_a_tenant_s_meeting_is_joined_by_both_parts_of_its_path(self):
        provider = await provider_for()
        try:
            info = await provider.join_meeting(f"{SERVER}/sales/WeeklyReview")
            assert info.meeting_id == "sales/WeeklyReview"
            _, options = await made(provider)
            assert options["roomName"] == "sales/WeeklyReview"
        finally:
            await shutdown(provider)


async def until_page(provider, expression, seconds=5.0):
    await provider._page.wait_for_function(expression, timeout=seconds * 1000)


class TestLobbyAndPassword:
    async def test_a_lobby_is_knocked_at_and_waited_in(self):
        provider = await provider_for(script=stub(lobby=True, lobbyAdmitAfterMs=300))
        try:
            states = []
            provider.add_state_callback(states.append)
            await join(provider)
            assert states == [MeetingState.JOINING, MeetingState.IN_LOBBY, MeetingState.CONNECTED]
        finally:
            await shutdown(provider)

    async def test_a_moderator_s_refusal_ends_the_join_in_words_and_takes_the_frame_out(self):
        provider = await provider_for(script=stub(lobby=True))
        try:
            join = asyncio.ensure_future(provider.join_meeting(LINK))
            await until(lambda: provider.state == MeetingState.IN_LOBBY)
            await hand(provider, "_deny()")
            with pytest.raises(RuntimeError, match="The meeting's moderator did not let the room in"):
                await join
            assert provider.state == MeetingState.ERROR
            assert provider._page.url == "about:blank"     # not left knocking behind the screensaver
        finally:
            await shutdown(provider)

    async def test_a_lobby_nobody_answers_is_given_up_on(self):
        provider = await provider_for(script=stub(lobby=True))
        try:
            provider.LOBBY_TIMEOUT_S = 0.4
            with pytest.raises(RuntimeError, match="Nobody let the room in"):
                await join(provider)
            assert provider._page.url == "about:blank"
        finally:
            await shutdown(provider)

    async def test_waiting_for_a_moderator_to_start_the_meeting_is_the_same_wait(self):
        provider = await provider_for(script=stub(waitForModerator=True))
        try:
            join = asyncio.ensure_future(provider.join_meeting(LINK))
            await until(lambda: provider.state == MeetingState.IN_LOBBY)
            await hand(provider, "_moderatorComes()")
            await join
            assert provider.state == MeetingState.CONNECTED
        finally:
            await shutdown(provider)

    async def test_a_password_jitsi_asks_for_is_asked_of_the_table(self):
        provider = await provider_for(script=stub(password="4821"))
        try:
            with pytest.raises(RuntimeError) as failure:
                await join(provider)
            assert str(failure.value) == PASSWORD_ASKED == "Jitsi needs the meeting password"
            assert provider.state == MeetingState.ERROR and provider.current_meeting.meeting_url == LINK
        finally:
            await shutdown(provider)

    async def test_the_password_typed_at_the_table_is_given_when_jitsi_asks(self):
        provider = await provider_for(script=stub(password="4821"))
        try:
            await join(provider, None, passcode="4821")
            assert provider.state == MeetingState.CONNECTED
            assert [args for name, args in await calls(provider) if name == "password"] == [["4821"]]
            assert "4821" not in provider._page.url
        finally:
            await shutdown(provider)

    async def test_a_wrong_password_is_said_and_tried_once(self):
        provider = await provider_for(script=stub(password="4821"))
        try:
            with pytest.raises(RuntimeError) as failure:
                await join(provider, None, passcode="0000")
            assert str(failure.value) == PASSWORD_WRONG and str(failure.value).startswith(PASSWORD_ASKED)
        finally:
            await shutdown(provider)

    async def test_a_meeting_with_no_password_is_not_given_the_one_that_was_typed(self):
        provider = await provider_for()
        try:
            await join(provider, None, passcode="4821")
            assert "password" not in await commands(provider)
        finally:
            await shutdown(provider)


KEY = JitsiCredentials(domain=SERVER, app_id="croom", app_secret="s3cret-of-the-server")


class TestASecuredServer:
    async def test_without_a_key_the_table_is_told_where_to_add_one(self):
        provider = await provider_for(script=stub(secured=True))
        try:
            with pytest.raises(RuntimeError) as failure:
                await join(provider)
            assert str(failure.value) == f"The Jitsi server {SERVER} asks for a sign-in: add the server's key in Settings, Meetings"
        finally:
            await shutdown(provider)

    async def test_the_room_signs_a_token_for_this_meeting_with_its_name(self):
        provider = await provider_for(script=stub(secured=True), credentials=KEY)
        try:
            await provider.join_meeting(f"https://{SERVER}/WeeklyReview", display_name="Room 1")
            _, options = await made(provider)
            token = claims(options["jwt"])
            assert (token["iss"], token["aud"], token["sub"], token["room"]) == ("croom", "croom", "*", "weeklyreview")
            assert token["context"] == {"user": {"name": "Room 1"}}
            assert 0 < token["exp"] - token["iat"] <= 3 * 3600
        finally:
            await shutdown(provider)

    async def test_a_key_the_server_refuses_is_said_as_that(self):
        provider = await provider_for(script=stub(secured=True, token="only-this-one"), credentials=KEY)
        try:
            with pytest.raises(RuntimeError) as failure:
                await join(provider)
            assert str(failure.value) == f"The Jitsi server {SERVER} did not accept the room's key: check the key in Settings, Meetings"
        finally:
            await shutdown(provider)

    async def test_the_key_goes_to_its_own_server_and_to_no_other(self):
        requests = []
        provider = await provider_for(servers=(SERVER, OTHER), served=(SERVER, OTHER), credentials=KEY, requests=requests)
        try:
            await provider.join_meeting(f"https://{OTHER}/WeeklyReview")
            domain, options = await made(provider)
            assert domain == OTHER and "jwt" not in options
            assert not any("jwt" in url for url in requests)
        finally:
            await shutdown(provider)

    async def test_neither_the_token_nor_the_password_is_logged_or_kept(self, caplog):
        provider = await provider_for(script=stub(secured=True, password="4821"), credentials=KEY)
        try:
            with caplog.at_level(logging.DEBUG):
                await join(provider, None, passcode="4821")
                _, options = await made(provider)
                await provider.leave_meeting()
            text = caplog.text
            assert options["jwt"] not in text and KEY.app_secret not in text and "4821" not in text
            assert provider._site._joins == {}       # the join's parameters were handed out once, and are gone
        finally:
            await shutdown(provider)


class TestMuteAndCamera:
    async def test_mute_sets_the_state_asked_for_and_answers_from_jitsi(self):
        provider = await provider_for()
        try:
            info = await join(provider, None, mic_on=True)
            assert await provider.set_mute(True) is True and info.is_muted is True
            assert await provider.set_mute(True) is True                 # already so: nothing is sent, so nothing is flipped back
            assert await provider.set_mute(False) is False and info.is_muted is False
            assert (await commands(provider)).count("toggleAudio") == 2
            assert info.controls["mute"] == {"available": True, "on": True}
        finally:
            await shutdown(provider)

    async def test_a_moderator_s_mute_reaches_the_table_and_a_late_tap_on_mute_does_not_undo_it(self):
        provider = await provider_for()
        try:
            info = await join(provider, None, mic_on=True)
            await hand(provider, "_moderatorMutesMe()")
            await until(lambda: info.is_muted is True)
            assert await provider.set_mute(True) is True                 # the tap asked for muted: the room stays muted
            assert "toggleAudio" not in await commands(provider)
        finally:
            await shutdown(provider)

    async def test_an_unmute_jitsi_does_not_carry_out_is_a_refusal_in_words(self):
        provider = await provider_for(script=stub(ignore=["toggleAudio"]))
        try:
            info = await join(provider, None, mic_on=False)
            with pytest.raises(MeetingControlError) as refusal:
                await provider.set_mute(False)
            assert str(refusal.value) == "Jitsi did not unmute the microphone (a moderator may have to allow it)"
            assert info.is_muted is True                                 # what Jitsi has, not what was asked
        finally:
            await shutdown(provider)

    async def test_the_camera_is_set_the_same_way(self):
        provider = await provider_for()
        try:
            info = await join(provider, None, camera_on=True)
            assert await provider.set_camera(False) is False and info.is_camera_on is False
            assert await provider.set_camera(False) is False
            assert await provider.set_camera(True) is True and info.is_camera_on is True
            assert (await commands(provider)).count("toggleVideo") == 2
        finally:
            await shutdown(provider)

    async def test_no_camera_is_said_as_that(self):
        provider = await provider_for(script=stub(noCamera=True))
        try:
            await join(provider, None, camera_on=False)
            with pytest.raises(MeetingControlError, match="Jitsi has no camera to use"):
                await provider.set_camera(True)
            assert "toggleVideo" not in await commands(provider)
        finally:
            await shutdown(provider)

    async def test_a_server_that_starts_everyone_muted_is_shown_as_muted(self):
        provider = await provider_for(script=stub(forceAudioMuted=True))
        try:
            info = await join(provider, None, mic_on=True)
            assert info.is_muted is True
        finally:
            await shutdown(provider)


class TestTheTablesControls:
    async def test_the_model_offers_what_jitsi_confirms_and_hides_what_it_has_no_way_to(self):
        provider = await provider_for(script=stub(people=[ANA]))
        try:
            info = await join(provider)
            c = info.controls
            for name in ("mute", "camera", "raise_hand", "layout", "chat", "chat_send", "leave", "magnify"):
                assert c[name]["available"] is True, name
            for name in ("reactions", "captions", "hide_self", "pin"):
                assert c[name]["available"] is False, name
            assert c["host"]["role"] == "participant"
            assert not any(c["host"][name]["available"] for name in ("mute_all", "ask_unmute", "record", "lock", "waiting_room",
                                                                    "mute_one", "remove", "end"))
        finally:
            await shutdown(provider)

    async def test_raise_and_lower_the_hand(self):
        provider = await provider_for()
        try:
            info = await join(provider)
            assert (await provider.control("raise_hand"))["raise_hand"]["on"] is True
            assert (await provider.control("raise_hand"))["raise_hand"]["on"] is False
            assert info.controls["raise_hand"] == {"available": True, "on": False}
        finally:
            await shutdown(provider)

    async def test_the_view_is_set_by_name_and_read_from_jitsi(self):
        provider = await provider_for()
        try:
            info = await join(provider)
            assert info.controls["layout"] == {"available": True, "value": "speaker", "choices": ["speaker", "gallery"]}
            assert (await provider.control("layout", "gallery"))["layout"]["value"] == "gallery"
            assert (await provider.control("layout", "gallery"))["layout"]["value"] == "gallery"      # already so
            assert [args for name, args in await calls(provider) if name == "setTileView"] == [[True]]
            assert (await provider.control("layout", "speaker"))["layout"]["value"] == "speaker"
            with pytest.raises(MeetingControlError, match="Choose the speaker view or the gallery view"):
                await provider.control("layout", "spotlight")
        finally:
            await shutdown(provider)

    async def test_the_view_is_not_offered_until_jitsi_has_said_which_it_shows(self):
        provider = await provider_for(script=stub(tileAtJoin=False))
        try:
            info = await join(provider)
            assert info.controls["layout"]["available"] is False
        finally:
            await shutdown(provider)

    async def test_a_command_that_brings_no_event_is_a_refusal_never_a_guess(self):
        provider = await provider_for(script=stub(ignore=["toggleRaiseHand", "setTileView", "sendChatMessage"]))
        try:
            info = await join(provider)
            for name, value, words in (("raise_hand", None, "Jitsi did not raise the hand"),
                                       ("layout", "gallery", "Jitsi did not change the view"),
                                       ("chat.send", "Hello", "Jitsi did not send the message")):
                with pytest.raises(MeetingControlError) as refusal:
                    await provider.control(name, value)
                assert str(refusal.value) == words
            assert info.controls["raise_hand"]["on"] is False and info.controls["layout"]["value"] == "speaker"
        finally:
            await shutdown(provider)

    async def test_a_server_whose_script_lacks_a_command_does_not_offer_its_control(self):
        provider = await provider_for(script=stub(commands=["toggleAudio", "toggleVideo", "hangup"]))
        try:
            info = await join(provider)
            c = info.controls
            assert c["mute"]["available"] and c["camera"]["available"] and c["leave"]["available"]
            assert not c["raise_hand"]["available"] and not c["layout"]["available"] and not c["chat_send"]["available"]
            with pytest.raises(MeetingControlError, match="this Jitsi server's version has no way to"):
                await provider.control("raise_hand")
            assert "toggleRaiseHand" not in await commands(provider)
        finally:
            await shutdown(provider)

    async def test_a_control_jitsi_has_no_way_to_is_refused_and_nothing_is_sent(self):
        provider = await provider_for()
        try:
            await join(provider)
            sent = await commands(provider)
            for name in ("reactions", "captions", "hide_self", "pin", "host.record", "host.lock", "host.end", "host.admit", "dialog"):
                with pytest.raises(MeetingControlError, match="Not available in a Jitsi Meet meeting"):
                    await provider.control(name, "Thumbs Up")
            assert await commands(provider) == sent
        finally:
            await shutdown(provider)

    async def test_magnify_is_the_room_s_own(self):
        provider = await provider_for()
        try:
            info = await join(provider)
            answer = await provider.control("magnify", {"zoom": 2, "x": 0.5, "y": 0.5})
            assert answer["magnify"]["zoom"] == 2 and info.controls["magnify"]["zoom"] == 2
            assert "scale(2)" in await provider._page.evaluate("document.documentElement.style.transform")
        finally:
            await shutdown(provider)


class TestPeopleAndChat:
    async def test_the_roster_is_jitsi_s_with_the_room_marked(self):
        provider = await provider_for(script=stub(people=[ANA, BO]))
        try:
            info = await provider.join_meeting(LINK, display_name="Room 1", mic_on=False)
            assert info.people == {"count": 3, "list": [
                {"id": "local1", "name": "Room 1", "me": True, "muted": True, "video": True},
                {"id": "ana1", "name": "Ana", "muted": False, "video": True},
                {"id": "bo2", "name": "Bo", "muted": True, "video": False},
            ]}
        finally:
            await shutdown(provider)

    async def test_people_coming_going_muting_and_raising_a_hand_reach_the_table(self):
        provider = await provider_for(script=stub(people=[ANA]))
        try:
            info = await join(provider)
            await hand(provider, "_remoteJoin('cy3', 'Cy')")
            await until(lambda: info.people["count"] == 3)
            await hand(provider, "_remoteMute('ana1', true)")
            await hand(provider, "_remoteHand('cy3', true)")
            await until(lambda: [p.get("hand") for p in info.people["list"]] == [None, None, True])
            assert [p.get("muted") for p in info.people["list"]] == [False, True, False]
            await hand(provider, "_remoteLeave('ana1')")
            await until(lambda: [p["name"] for p in info.people["list"]] == ["Room 1", "Cy"])
        finally:
            await shutdown(provider)

    async def test_a_script_that_lists_only_the_others_still_shows_the_room(self):
        provider = await provider_for(script=stub(people=[ANA], listsSelf=False))
        try:
            info = await provider.join_meeting(LINK, display_name="Room 1")
            assert [(p["name"], p.get("me")) for p in info.people["list"]] == [("Room 1", True), ("Ana", None)]
            assert info.people["count"] == 2
        finally:
            await shutdown(provider)

    async def test_chat_is_read_and_marked_seen(self):
        provider = await provider_for(script=stub(people=[ANA]))
        try:
            info = await join(provider)
            await hand(provider, "_chat('ana1', 'Can the room hear us?')")
            await until(lambda: info.chat["unread"] == 1)
            assert info.chat["messages"] == [{"from": "Ana", "text": "Can the room hear us?", "at": "2026-11-30T10:42:00.000Z"}]
            assert (await provider.control("chat.seen"))["chat"]["unread"] == 0
        finally:
            await shutdown(provider)

    async def test_the_room_writes_in_the_chat(self):
        provider = await provider_for()
        try:
            await join(provider)
            await provider.control("chat.send", "  Yes, we hear you  ")
            assert [args for name, args in await calls(provider) if name == "sendChatMessage"] == [["Yes, we hear you", ""]]
            with pytest.raises(MeetingControlError, match="A chat message is 1 to 500 characters"):
                await provider.control("chat.send", "   ")
        finally:
            await shutdown(provider)

    async def test_a_recording_and_a_transcription_are_said_under_the_title(self):
        provider = await provider_for()
        try:
            info = await join(provider)
            assert info.notice == "" and info.recording is False
            await hand(provider, "_record(true, 'file')")
            await until(lambda: info.recording is True)
            assert info.notice == "This meeting is being recorded."
            await hand(provider, "_transcribe(true)")
            await until(lambda: info.notice == "This meeting is being recorded. This meeting is being transcribed.")
            await hand(provider, "_record(false, 'file')")
            await until(lambda: info.notice == "This meeting is being transcribed.")
        finally:
            await shutdown(provider)


class TestAModerator:
    async def test_a_moderator_is_offered_mute_all_mute_and_remove(self):
        provider = await provider_for(script=stub(role="moderator", people=[ANA, BO]))
        try:
            info = await join(provider)
            host = info.controls["host"]
            assert host["role"] == "host"
            assert host["mute_all"]["available"] and host["mute_one"]["available"] and host["remove"]["available"]
            assert not host["end"]["available"] and not host["record"]["available"] and not host["lock"]["available"]
            assert not host["waiting_room"]["available"] and not host["ask_unmute"]["available"]
            assert info.people["list"][0] == {"id": "local1", "name": "Room 1", "me": True, "host": True, "muted": False, "video": True}
        finally:
            await shutdown(provider)

    async def test_mute_all_mute_one_and_remove(self):
        provider = await provider_for(script=stub(role="moderator", people=[ANA, {"id": "cy3", "displayName": "Cy"}]))
        try:
            info = await join(provider)
            await provider.control("host.mute_one", "ana1")
            assert [p.get("muted") for p in info.people["list"]] == [False, True, False]
            await provider.control("host.mute_all")
            assert [p.get("muted") for p in info.people["list"]] == [False, True, True]     # everyone but the room
            await provider.control("host.remove", "cy3")
            assert [p["name"] for p in info.people["list"]] == ["Room 1", "Ana"]
            assert [(name, args) for name, args in await calls(provider) if name.startswith(("mute", "kick"))] == [
                ("muteRemoteParticipant", ["ana1", "audio"]), ("muteEveryone", ["audio"]), ("kickParticipant", ["cy3"])]
        finally:
            await shutdown(provider)

    async def test_a_mute_is_confirmed_by_the_event_as_the_handbook_writes_it_too(self):
        # A real server names the muted person `id`; Jitsi's handbook says `participantId`. Either confirms the mute.
        provider = await provider_for(script=stub(role="moderator", people=[ANA], mutedEventKey="participantId"))
        try:
            info = await join(provider)
            await provider.control("host.mute_one", "ana1")
            assert info.people["list"][1]["muted"] is True
        finally:
            await shutdown(provider)

    async def test_a_participant_s_table_cannot_send_a_moderator_s_command(self):
        provider = await provider_for(script=stub(people=[ANA]))
        try:
            await join(provider)
            for name in ("host.mute_all", "host.mute_one", "host.remove"):
                with pytest.raises(MeetingControlError, match="the room is not a moderator of this meeting"):
                    await provider.control(name, "ana1")
            assert not [name for name in await commands(provider) if name.startswith(("mute", "kick"))]
        finally:
            await shutdown(provider)

    async def test_becoming_a_moderator_during_the_meeting_brings_the_host_s_controls(self):
        provider = await provider_for(script=stub(people=[ANA]))
        try:
            info = await join(provider)
            await hand(provider, "_becomes('moderator')")
            await until(lambda: info.controls["host"]["role"] == "host")
        finally:
            await shutdown(provider)

    async def test_the_room_is_never_removed_or_muted_by_its_own_table(self):
        provider = await provider_for(script=stub(role="moderator", people=[ANA]))
        try:
            await join(provider)
            for name in ("host.mute_one", "host.remove"):
                with pytest.raises(MeetingControlError, match="say which person"):
                    await provider.control(name, "local1")
        finally:
            await shutdown(provider)


class TestTheMeetingEnds:
    async def test_leave_hangs_up_takes_the_frame_out_and_gives_the_tv_back(self):
        provider = await provider_for()
        try:
            await join(provider)
            log = []
            await provider._page.expose_function("stubSaw", lambda what: log.append(what))
            await provider._page.evaluate("() => { const run = window.__jitsiApi.executeCommand.bind(window.__jitsiApi);"
                                          " window.__jitsiApi.executeCommand = (name, ...args) => { window.stubSaw(name); run(name, ...args); }; }")
            assert await provider.control("leave") == {}
            assert log == ["hangup"]
            assert provider.state == MeetingState.IDLE and provider.current_meeting is None
            assert provider._page.url == "about:blank"
        finally:
            await shutdown(provider)

    async def test_a_hangup_jitsi_does_not_confirm_still_takes_the_frame_out(self):
        provider = await provider_for(script=stub(ignore=["hangup"]))
        try:
            await join(provider)
            log = []
            await provider._page.expose_function("stubSaw", lambda what: log.append(what))
            await provider._page.evaluate("() => { const dispose = window.__jitsiApi.dispose.bind(window.__jitsiApi);"
                                          " window.__jitsiApi.dispose = () => { window.stubSaw('dispose'); dispose(); }; }")
            await provider.leave_meeting()
            assert log == ["dispose"] and provider.state == MeetingState.IDLE
        finally:
            await shutdown(provider)

    async def test_the_meeting_ending_for_everyone_returns_the_room_to_idle(self):
        provider = await provider_for()
        try:
            await join(provider)
            await hand(provider, "_end()")
            await until(lambda: provider.state == MeetingState.IDLE)
            assert provider.current_meeting is None and provider._page.url == "about:blank"
        finally:
            await shutdown(provider)

    async def test_being_removed_is_said_at_the_table(self):
        provider = await provider_for()
        try:
            info = await join(provider)
            await hand(provider, "_kickMe()")
            await until(lambda: provider.state == MeetingState.ERROR)
            assert info.error_message == "A moderator removed the room from the meeting"
            assert provider._page.url == "about:blank"
        finally:
            await shutdown(provider)

    async def test_a_lost_connection_ends_the_meeting_on_the_room_s_side_and_says_so(self):
        provider = await provider_for()
        try:
            info = await join(provider)
            await hand(provider, "_fatal('connection.droppedError', 'ping timeout')")
            await until(lambda: provider.state == MeetingState.ERROR)
            assert info.error_message == f"Jitsi Meet on {SERVER} lost the meeting (connection.droppedError: ping timeout)"
            assert provider._page.url == "about:blank"       # no ghost of the room stays in the meeting
            await provider.leave_meeting()                   # Dismiss at the table
            assert provider.state == MeetingState.IDLE
        finally:
            await shutdown(provider)

    async def test_an_error_that_is_not_fatal_does_not_end_the_meeting(self):
        provider = await provider_for()
        try:
            await join(provider)
            await provider._page.evaluate("() => window.__jitsiApi._error('conference.chatError', 'CONFERENCE', false, 'x')")
            await asyncio.sleep(0.3)
            assert provider.state == MeetingState.CONNECTED
        finally:
            await shutdown(provider)

    async def test_a_join_given_up_at_the_table_takes_the_frame_out(self):
        provider = await provider_for(script=stub(lobby=True))
        try:
            join = asyncio.ensure_future(provider.join_meeting(LINK))
            await until(lambda: provider.state == MeetingState.IN_LOBBY)
            await provider.leave_meeting()
            with pytest.raises(asyncio.CancelledError):
                await join
            assert provider.state == MeetingState.IDLE and provider._page.url == "about:blank"
        finally:
            await shutdown(provider)


class TestThePagesPolicy:
    async def test_the_page_loads_script_and_frame_from_the_join_s_server_and_from_nowhere_else(self):
        provider = await provider_for(servers=(SERVER, OTHER), served=(SERVER, OTHER))
        try:
            await join(provider)
            blocked = await provider._page.evaluate("""(other) => new Promise((resolve) => {
                const seen = [];
                document.addEventListener("securitypolicyviolation", (e) => seen.push(e.violatedDirective.split(" ")[0] + " " + e.blockedURI));
                const script = document.createElement("script");
                script.src = "https://" + other + "/external_api.js";
                script.onerror = () => {
                  const frame = document.createElement("iframe");
                  frame.src = "https://" + other + "/WeeklyReview";
                  document.body.appendChild(frame);
                  fetch("https://" + other + "/collect").catch(() => 0).then(() => setTimeout(() => resolve(seen), 200));
                };
                script.onload = () => resolve(["loaded"]);
                document.head.appendChild(script);
              })""", OTHER)
            # (Chromium names a frame it blocked by its origin alone)
            assert sorted(blocked) == [f"connect-src https://{OTHER}/collect", f"frame-src https://{OTHER}",
                                       f"script-src-elem https://{OTHER}/external_api.js"]
        finally:
            await shutdown(provider)

    async def test_a_redirect_of_the_meeting_s_frame_to_another_host_is_refused_by_the_page_s_policy(self):
        """The privacy page says the room loads the meeting page from the server it names "and from no other" (T-009): the room's page
        sends frame-src for that server alone, and Chromium holds every navigation of the frame to it, a server's redirect included,
        which the provider's own guard (a route) would not see."""
        requests = []
        provider = await provider_for(served=(SERVER, OTHER), requests=requests)
        try:
            await join(provider)

            async def redirect(route):
                await route.fulfill(status=302, headers={"Location": f"https://{OTHER}/WeeklyReview"}, body="")
            await provider._test_display.context.route(f"https://{SERVER}/redirect-me", redirect)
            blocked = await provider._page.evaluate("""(server) => new Promise((resolve) => {
                const seen = [];
                document.addEventListener("securitypolicyviolation", (e) => seen.push(e.violatedDirective.split(" ")[0] + " " + e.blockedURI));
                const frame = document.createElement("iframe");
                frame.src = "https://" + server + "/redirect-me";
                document.body.appendChild(frame);
                setTimeout(() => resolve(seen), 1500);
              })""", SERVER)
            # (Chromium names a frame it blocked by its origin alone)
            assert blocked == [f"frame-src https://{OTHER}"]
            assert not any(OTHER in url for url in requests)
        finally:
            await shutdown(provider)


class TestSelection:
    def test_the_platform_is_built_from_the_config_with_the_room_s_servers(self, tmp_path):
        config = Config()
        config.room.name = "Room 1"
        config.meeting.platforms = ["jitsi"]
        config.meeting.jitsi_domains = [SERVER, f"{OTHER}:8443"]
        provider = build_provider("jitsi", config)
        assert isinstance(provider, JitsiProvider) and (provider.name, provider.display_name) == ("jitsi", "Jitsi Meet")
        assert provider.servers == [SERVER, f"{OTHER}:8443"]
        assert provider.can_handle_url(f"https://{OTHER}:8443/Standup") and not provider.can_handle_url(f"https://{OTHER}/Standup")
        assert provider.extract_meeting_id(LINK) == "WeeklyReview" and provider.extract_meeting_id("https://zoom.us/j/123456789") is None

    async def test_the_meeting_service_gives_a_link_on_a_listed_server_to_this_provider_and_no_other_link(self):
        from croom.meeting.providers.google_meet import GoogleMeetProvider
        from croom.meeting.providers.zoom import ZoomProvider
        from croom.meeting.service import MeetingService
        config = Config()
        config.room.name = "Room 1"
        config.meeting.platforms = ["zoom", "google_meet", "jitsi"]
        config.meeting.jitsi_domains = [SERVER]
        service = MeetingService(config)
        provider = build_provider("jitsi", config)
        asked = []

        async def join(url, **how):
            asked.append((url, how["display_name"], how["passcode"]))
            return provider.current_meeting

        provider.join_meeting = join
        # (Zoom's and Meet's own rules for a link, as the service asks them, with nothing of theirs started)
        service._providers = {"zoom": ZoomProvider, "google_meet": GoogleMeetProvider, "jitsi": provider}
        await service.join_meeting(LINK, passcode="4821")
        assert asked == [(LINK, "Room 1", "4821")]
        for link in (f"https://{OTHER}/WeeklyReview", f"https://sub.{SERVER}/WeeklyReview", f"https://evil.test/{SERVER}/WeeklyReview"):
            with pytest.raises(ValueError, match="Cannot determine meeting platform"):
                await service.join_meeting(link)
        assert len(asked) == 1 and service.jitsi_domains == [SERVER]

    def test_no_server_named_is_said_once_in_the_journal(self, caplog):
        config = Config()
        config.meeting.platforms = ["jitsi"]
        with caplog.at_level(logging.WARNING):
            provider = build_provider("jitsi", config)
        assert provider.servers == []
        assert "meeting.jitsi_domains names no server" in caplog.text

    def test_a_key_for_a_server_the_room_does_not_name_is_not_used(self, tmp_path, caplog):
        key = tmp_path / "jitsi-credentials.json"
        key.write_text(json.dumps({"domain": OTHER, "app_id": "croom", "app_secret": "s3cret"}))
        config = Config()
        config.meeting.jitsi_domains = [SERVER]
        config.meeting.jitsi_credentials_path = str(key)
        with caplog.at_level(logging.WARNING):
            provider = build_provider("jitsi", config)
        assert provider._credentials is None
        assert f"The Jitsi server key is for {OTHER}, which is not one of the room's Jitsi Meet servers" in caplog.text
        assert "s3cret" not in caplog.text

    def test_a_key_file_that_is_not_one_is_said_and_the_room_joins_as_a_guest(self, tmp_path, caplog):
        key = tmp_path / "jitsi-credentials.json"
        key.write_text(json.dumps({"domain": SERVER, "app_id": "croom"}))
        config = Config()
        config.meeting.jitsi_domains = [SERVER]
        config.meeting.jitsi_credentials_path = str(key)
        with caplog.at_level(logging.WARNING):
            provider = build_provider("jitsi", config)
        assert provider._credentials is None and "the room joins as a guest" in caplog.text
