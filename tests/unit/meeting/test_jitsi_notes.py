"""
Telling a Jitsi Meet call that the room takes notes (spec 2026-11-30 AI in the room, section 3 and decision 6, phase 3), end to end in
the venv's headless Chromium against the stand-in for a Jitsi Meet server (jitsi_stub.py): the real page, the real loopback site and
the real provider. The name and the chat message are each confirmed by Jitsi's own event, or the call is not told, the name goes back,
and the words say which Jitsi did not confirm. The server the call is on is read from the browser's own frames.
"""

import pytest

playwright = pytest.importorskip("playwright.async_api")

from croom.meeting.providers.base import MeetingControlError  # noqa: E402
from croom.meeting.providers.jitsi import CHAT_NOT_CONFIRMED, NAME_NOT_CONFIRMED  # noqa: E402
from croom.notes.call import Call, NotTold  # noqa: E402
from tests.unit.meeting.jitsi_stub import stub  # noqa: E402
from tests.unit.meeting.test_jitsi_provider import SERVER, calls, join, provider_for, shutdown, until, until_page  # noqa: E402

NAME = "Room 1 (taking notes)"
STARTED = "Room 1 is taking notes of this meeting with an AI model. Tell the room if you object: anyone there can stop it."
STOPPED = "Room 1 has stopped taking notes of this meeting."


async def told(provider):
    """The names and the chat messages the room sent, in order: [("displayName", name) | ("sendChatMessage", text)]."""
    return [(name, args[0]) for name, args in await calls(provider) if name in ("displayName", "sendChatMessage")]


async def name_in_jitsi(provider):
    return await provider._page.evaluate("window.__jitsiApi._name")


async def roster_name(provider):
    reading = await provider._page.evaluate("window.croomJitsi.read()")
    return next(p["name"] for p in reading["participants"] if p["me"])


class TestTellingTheCall:
    async def test_the_name_then_the_chat_message_each_confirmed(self):
        provider = await provider_for()
        try:
            await join(provider)
            await provider.tell_notes(True, NAME, STARTED, "Room 1", STOPPED)
            assert await told(provider) == [("displayName", NAME), ("sendChatMessage", STARTED)]
            assert await name_in_jitsi(provider) == NAME and await roster_name(provider) == NAME
            sent = [args for name, args in await calls(provider) if name == "sendChatMessage"]
            assert sent == [[STARTED, ""]]       # to everyone, not to one person
        finally:
            await shutdown(provider)

    async def test_stopping_puts_the_name_back_and_tells_the_chat(self):
        provider = await provider_for()
        try:
            await join(provider)
            await provider.tell_notes(True, NAME, STARTED, "Room 1", STOPPED)
            await provider.tell_notes(False, "Room 1", STOPPED, "Room 1")
            assert (await told(provider))[2:] == [("displayName", "Room 1"), ("sendChatMessage", STOPPED)]
            assert await name_in_jitsi(provider) == "Room 1"
        finally:
            await shutdown(provider)

    async def test_a_chat_message_jitsi_swallows_is_not_told_and_the_name_goes_back(self):
        provider = await provider_for(script=stub(ignore=["sendChatMessage"]))
        try:
            await join(provider)
            with pytest.raises(MeetingControlError) as refused:
                await provider.tell_notes(True, NAME, STARTED, "Room 1", STOPPED)
            assert str(refused.value) == CHAT_NOT_CONFIRMED
            # the name went back; the chat, which may have had the message all the same, was told the room stopped
            assert await told(provider) == [("displayName", NAME), ("sendChatMessage", STARTED), ("sendChatMessage", STOPPED),
                                            ("displayName", "Room 1")]
            assert await name_in_jitsi(provider) == "Room 1"
        finally:
            await shutdown(provider)

    async def test_a_name_jitsi_swallows_is_not_told_and_no_chat_message_goes(self):
        provider = await provider_for(script=stub(ignore=["displayName"]))
        try:
            await join(provider)
            with pytest.raises(MeetingControlError) as refused:
                await provider.tell_notes(True, NAME, STARTED, "Room 1", STOPPED)
            assert str(refused.value) == NAME_NOT_CONFIRMED
            assert [what for what, _ in await told(provider)] == ["displayName", "displayName"]   # the name, then the name back
            assert await name_in_jitsi(provider) == "Room 1"
        finally:
            await shutdown(provider)

    @pytest.mark.parametrize("late, words", [("sendChatMessage", CHAT_NOT_CONFIRMED), ("displayName", NAME_NOT_CONFIRMED)])
    async def test_a_confirmation_that_comes_after_the_wait_is_no_confirmation(self, late, words):
        provider = await provider_for(script=stub(late={late: 1500}))     # the page waits 400 ms in these tests
        try:
            await join(provider)
            with pytest.raises(MeetingControlError) as refused:
                await provider.tell_notes(True, NAME, STARTED, "Room 1", STOPPED)
            assert str(refused.value) == words
            await until_page(provider, "window.__jitsiApi._name === 'Room 1'", 5)   # the late name lands first, then the name back
            if late == "displayName":
                assert ("sendChatMessage", STARTED) not in await told(provider)
        finally:
            await shutdown(provider)

    async def test_the_notes_call_says_what_was_not_confirmed(self):
        provider = await provider_for(script=stub(ignore=["sendChatMessage"]))
        try:
            await join(provider)
            with pytest.raises(NotTold) as refused:
                await Call("jitsi", True, provider, [SERVER], "Room 1").tell()
            assert refused.value.what == "chat"
        finally:
            await shutdown(provider)

    async def test_a_server_whose_script_has_no_name_command_is_not_told(self):
        provider = await provider_for(script=stub(commands=["toggleAudio", "toggleVideo", "sendChatMessage", "hangup"]))
        try:
            await join(provider)
            with pytest.raises(MeetingControlError) as refused:
                await provider.tell_notes(True, NAME, STARTED, "Room 1", STOPPED)
            assert NAME_NOT_CONFIRMED in str(refused.value) and await told(provider) == []
        finally:
            await shutdown(provider)

    async def test_nothing_is_told_outside_a_call(self):
        provider = await provider_for()
        try:
            with pytest.raises(MeetingControlError):
                await provider.tell_notes(True, NAME, STARTED, "Room 1", STOPPED)
        finally:
            await shutdown(provider)


class TestTheServerTheCallIsOn:
    async def test_it_is_the_server_the_meeting_s_frame_comes_from(self):
        provider = await provider_for()
        try:
            assert await provider.notes_server() is None        # no call
            await join(provider)
            await until_page(provider, "window.__jitsiFrame !== null")
            assert await provider.notes_server() == SERVER
        finally:
            await shutdown(provider)

    async def test_a_frame_from_anywhere_else_makes_it_unknown(self):
        provider = await provider_for()
        try:
            await join(provider)
            await until_page(provider, "window.__jitsiFrame !== null")
            # (the page's content security policy lets it frame the join's server only: another address does not load)
            await provider._page.evaluate("document.querySelector('#croom-meeting iframe').src = 'https://meet.jit.si/Weekly'")
            await provider._page.wait_for_timeout(300)
            assert await provider.notes_server() is None
        finally:
            await shutdown(provider)

    async def test_a_page_whose_address_names_another_server_makes_it_unknown(self):
        provider = await provider_for()
        try:
            await join(provider)
            await until_page(provider, "window.__jitsiFrame !== null")
            await provider._page.evaluate("history.replaceState(null, '', '/meeting?server=meet.jit.si')")
            assert await provider.notes_server() is None
        finally:
            await shutdown(provider)


async def line(provider, who, text, kind="final", message_id="m1"):
    await provider._page.evaluate("([who, text, kind, id]) => window.__jitsiApi._line(who, text, kind, id)", [who, text, kind, message_id])


class TestTheServersOwnLines:
    """Spec 2026-12-08 (notes from the Jitsi server's transcription), section 4 point 4: the page forwards a line of the server's own
    transcription only while the provider has asked, only when it is final, as {messageID, id, language, final}."""

    @pytest.mark.parametrize("shape", ["data", "flat"])
    async def test_only_final_lines_go_and_only_while_asked(self, shape):
        provider = await provider_for(script=stub(chunkShape=shape))
        lines = []
        try:
            await join(provider)
            await line(provider, "abc123", "Before anyone asked.", message_id="m0")
            assert await provider.notes_lines(lines.append) is True
            await line(provider, "abc123", "hello", "unstable")
            await line(provider, "abc123", "hello there", "stable")
            await line(provider, "abc123", "Hello there.", "final", "m1")
            await line(provider, "local1", "From the room.", "final", "m2")
            await until(lambda: len(lines) >= 2)
            assert lines == [{"messageID": "m1", "id": "abc123", "language": "en", "final": "Hello there."},
                             {"messageID": "m2", "id": "local1", "language": "en", "final": "From the room."}]
            await provider.notes_lines(None)
            await line(provider, "abc123", "After it stopped asking.", message_id="m3")
            await provider._page.wait_for_timeout(300)
            assert len(lines) == 2
        finally:
            await shutdown(provider)

    async def test_whether_the_call_is_transcribed_and_who_an_id_is(self):
        provider = await provider_for(script=stub(people=[{"id": "abc123", "displayName": "Anna Schmidt"}]))
        try:
            assert provider.notes_transcribed() is False
            await join(provider)
            await provider._page.evaluate("window.__jitsiApi._transcribe(true)")
            await until(lambda: provider.notes_transcribed())
            await until(lambda: provider.notes_person("abc123") is not None)
            assert provider.notes_person("abc123") == (False, "Anna Schmidt")
            assert provider.notes_person("local1") == (True, "Room 1")
            assert provider.notes_person("nobody") is None
            await provider._page.evaluate("window.__jitsiApi._transcribe(false)")
            await until(lambda: not provider.notes_transcribed())
        finally:
            await shutdown(provider)

    async def test_nothing_is_asked_outside_a_call(self):
        provider = await provider_for()
        try:
            assert await provider.notes_lines([].append) is False
        finally:
            await shutdown(provider)
