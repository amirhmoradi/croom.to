"""Notes of a call on a Jitsi Meet server the organization runs (spec 2026-11-30 AI in the room, section 3, decisions 1 and 6, phase 3),
against phase 1's stand-in services, a fake pw-record for both streams and a stand-in for the Jitsi provider's telling: the call is
told before a second of sound is kept, or nothing is recorded; only a call on a listed server, by the server the call is really on;
two streams, their words marked and merged in time order; every stop puts the name back and tells the chat."""

import pytest

from croom.meeting.providers.base import MeetingControlError
from croom.meeting.providers.jitsi import CHAT_NOT_CONFIRMED, NAME_NOT_CONFIRMED
from croom.notes.call import Call
from croom.notes.recorder import CAPTURE_SINK
from croom.notes.room import NotesRefused
from croom.notes.writing import CALL_INSTRUCTIONS, INSTRUCTIONS
from tests.unit.notes.stand_in import CALL_SENTENCE, SHORT_REPLY
from tests.unit.notes.test_room import Room, journal, journal_lines  # noqa: F401  (journal is a fixture)

SERVER = "meet.example.org"
NAME = "Room 1 (taking notes)"
STARTED = "Room 1 is taking notes of this meeting with an AI model. Tell the room if you object: anyone there can stop it."
STOPPED = "Room 1 has stopped taking notes of this meeting."


class FakeJitsi:
    """The Jitsi provider as the notes reach it: the server the call is on (as the browser has it), and the telling, which confirms,
    or fails as the page fails when Jitsi swallows the name or the chat message. `told` keeps each telling with how many pw-record
    processes had been started at that moment."""

    def __init__(self, fake, server=SERVER, refuse=None):
        self.fake = fake
        self.server = server
        self.refuse = refuse
        self.told = []

    async def notes_server(self):
        return self.server

    async def tell_notes(self, on, name, message, back, stopped=""):
        self.told.append((on, name, message, len(self.fake.calls)))
        if on and self.refuse:
            raise MeetingControlError(self.refuse)


def a_call(room, jitsi, platform="jitsi", joined=(SERVER,), connected=True):
    return Call(platform, connected, jitsi, list(joined), "Room 1")


def in_a_call(tmp_path, services, **changes):
    changes.setdefault("jitsi_servers", [SERVER])
    room = Room(tmp_path, services, **changes)
    return room, FakeJitsi(room.fake)


class TestTellingBeforeRecording:
    async def test_the_call_is_told_in_the_name_and_the_chat_before_anything_is_recorded(self, tmp_path, services, journal):  # noqa: F811
        room, jitsi = in_a_call(tmp_path, services)
        await room.notes.start(a_call(room, jitsi))
        assert jitsi.told == [(True, NAME, STARTED, 0)]                    # told, and not one pw-record started before
        assert len(room.fake.calls) == 2                                    # then two streams
        microphone, speaker = room.fake.calls
        assert "-P" not in microphone and microphone[-1].endswith("take-001.wav")
        assert speaker[speaker.index("-P") + 1] == CAPTURE_SINK and speaker[-1].endswith("call-001.wav")
        assert speaker[:7] == ["pw-record", "--rate", "16000", "--channels", "1", "--format", "s16"]
        assert room.notes.status() == {"on": True, "paused": False}        # /api/status still says only on and paused
        card = await room.notes.card()
        assert card["call"] == {"allowed": True, "server": SERVER, "name": NAME, "way": "recording"}
        assert journal_lines(journal)[0].startswith(f"Meeting notes started in the Jitsi Meet call on {SERVER}, told in the room's name "
                                                    "and in the chat")

    @pytest.mark.parametrize("swallowed, code", [(CHAT_NOT_CONFIRMED, "not_told_chat"), (NAME_NOT_CONFIRMED, "not_told_name"),
                                                 ("Could not tell the call: the meeting page did not answer within 25 seconds",
                                                  "not_told_page")])
    async def test_a_call_that_could_not_be_told_has_nothing_recorded(self, tmp_path, services, journal, swallowed, code):  # noqa: F811
        room, jitsi = in_a_call(tmp_path, services)
        jitsi.refuse = swallowed
        with pytest.raises(NotesRefused) as refused:
            await room.notes.start(a_call(room, jitsi))
        assert refused.value.code == code and str(refused.value).startswith("The call could not be told, so nothing was recorded")
        assert room.fake.calls == [] and list(room.folder.iterdir()) == []
        assert room.notes.state == "ready" and room.notes.link_path() is None and room.notes.status() == {"on": False, "paused": False}
        assert services.requests == []
        assert "nothing was recorded" in journal_lines(journal)[-1]

    async def test_a_room_that_cannot_record_after_telling_tells_the_call_it_stopped(self, tmp_path, services):
        room, jitsi = in_a_call(tmp_path, services)
        room.fake.missing = True
        with pytest.raises(NotesRefused) as refused:
            await room.notes.start(a_call(room, jitsi))
        assert refused.value.code == "memory"
        assert jitsi.told == [(True, NAME, STARTED, 0), (False, "Room 1", STOPPED, 0)]


class TestWhichCalls:
    @pytest.mark.parametrize("platform", ["zoom", "google_meet", "teams"])
    async def test_zoom_google_meet_and_teams_calls_are_never_told_or_recorded(self, tmp_path, services, platform):
        room, jitsi = in_a_call(tmp_path, services)
        card = await room.notes.card(a_call(room, jitsi, platform=platform))
        assert card["refused"]["code"] == "call" and card["call"]["allowed"] is False
        with pytest.raises(NotesRefused) as refused:
            await room.notes.start(a_call(room, jitsi, platform=platform))
        assert refused.value.code == "call" and jitsi.told == [] and room.fake.calls == []

    async def test_a_jitsi_server_not_on_the_list_is_never_told_or_recorded(self, tmp_path, services):
        room, jitsi = in_a_call(tmp_path, services)
        jitsi.server = "meet.jit.si"                       # the call is really there, whatever link was tapped
        card = await room.notes.card(a_call(room, jitsi, joined=(SERVER, "meet.jit.si")))
        assert card["refused"] == {"code": "call_server", "host": "meet.jit.si", "words": card["refused"]["words"]}
        with pytest.raises(NotesRefused) as refused:
            await room.notes.start(a_call(room, jitsi, joined=(SERVER, "meet.jit.si")))
        assert refused.value.code == "call_server" and jitsi.told == [] and room.fake.calls == []

    async def test_no_server_listed_means_no_call_allows_notes(self, tmp_path, services):
        room, jitsi = in_a_call(tmp_path, services, jitsi_servers=[])
        with pytest.raises(NotesRefused) as refused:
            await room.notes.start(a_call(room, jitsi))
        assert refused.value.code == "call_server" and jitsi.told == [] and room.fake.calls == []

    async def test_a_call_whose_server_cannot_be_told_or_the_room_is_not_in_yet_is_never_recorded(self, tmp_path, services):
        room, jitsi = in_a_call(tmp_path, services)
        jitsi.server = None
        with pytest.raises(NotesRefused):
            await room.notes.start(a_call(room, jitsi))
        jitsi.server = SERVER
        with pytest.raises(NotesRefused) as refused:
            await room.notes.start(a_call(room, jitsi, connected=False))
        assert refused.value.code == "call_joining" and jitsi.told == [] and room.fake.calls == []


class TestTheTwoStreams:
    async def test_both_streams_are_written_marked_and_merged_in_time_order(self, tmp_path, services, journal):  # noqa: F811
        room, jitsi = in_a_call(tmp_path, services)
        await room.notes.start(a_call(room, jitsi))
        link_id, key = room.link()
        room.clock.now += 300
        assert await room.notes.stop(True) is True
        assert jitsi.told[-1] == (False, "Room 1", STOPPED, 2)          # the name back and the chat told, at the stop
        await room.notes.written()
        assert room.notes.state == "written" and list(room.folder.iterdir()) == []
        system, user = services.requests[-1][2]["messages"]
        assert system == {"role": "system", "content": INSTRUCTIONS + CALL_INSTRUCTIONS}
        assert ("the same words may appear under both marks" in CALL_INSTRUCTIONS
                and "The room's microphone may also have picked up the call from the room's speaker" in CALL_INSTRUCTIONS)
        lines = user["content"].splitlines()
        assert any(line.endswith("On the call: This is the far end of the call.") for line in lines)
        assert any(" In the room: " in line for line in lines)
        times = [line[:8] for line in lines]
        assert times == sorted(times)                                     # one transcript, in time order
        kind, content = room.notes.page(link_id, key)
        assert kind == "notes" and content["notes"] == SHORT_REPLY
        marks = [w["where"] for w in content["words"]]
        assert set(marks) == {"In the room", "On the call"} and marks.index("On the call") > 0
        assert {"at": "00:00:00", "where": "In the room", "text": "This is the room checking its speech service."} in content["words"]
        assert any(w["where"] == "On the call" and w["text"] in CALL_SENTENCE for w in content["words"])
        assert any(line.startswith("Meeting notes written from 5 minutes of the room and the call") for line in journal_lines(journal))

    async def test_pause_stops_both_streams_and_go_on_starts_both(self, tmp_path, services):
        room, jitsi = in_a_call(tmp_path, services)
        await room.notes.start(a_call(room, jitsi))
        await room.notes.pause(True)
        assert all(p.terminated for p in room.fake.processes) and room.notes.status() == {"on": True, "paused": True}
        assert jitsi.told == [(True, NAME, STARTED, 0)]                  # paused: the name stays, the chat is not told
        await room.notes.pause(False)
        assert len(room.fake.calls) == 4 and room.fake.calls[3][-1].endswith("call-002.wav")
        assert jitsi.told == [(True, NAME, STARTED, 0)]                  # going on does not tell the call again

    async def test_going_on_checks_the_server_again(self, tmp_path, services):
        room, jitsi = in_a_call(tmp_path, services)
        await room.notes.start(a_call(room, jitsi))
        await room.notes.pause(True)
        room.config.jitsi_servers = []                                    # taken off the list in Settings while paused
        await room.notes.pause(False)
        assert len(room.fake.calls) == 2 and room.notes.state == "writing" and room.notes._outcome["why"] == "settings"
        assert jitsi.told[-1][:3] == (False, "Room 1", STOPPED)
        await room.notes.written()

    async def test_a_server_taken_off_the_list_stops_the_notes_at_the_next_look(self, tmp_path, services):
        room, jitsi = in_a_call(tmp_path, services)
        await room.notes.start(a_call(room, jitsi))
        await room.notes.tick()
        assert room.notes.state == "listening"
        room.config.jitsi_servers = []
        await room.notes.tick()
        assert room.notes._outcome["why"] == "settings" and jitsi.told[-1][:3] == (False, "Room 1", STOPPED)
        await room.notes.written()

    async def test_a_call_that_is_gone_or_whose_page_changed_stops_the_notes_at_the_next_look(self, tmp_path, services):
        room, jitsi = in_a_call(tmp_path, services)
        await room.notes.start(a_call(room, jitsi))
        jitsi.server = None                            # the page reloaded, or its frame is not the one told
        await room.notes.tick()
        assert room.notes._outcome["why"] == "ended"
        await room.notes.written()

    async def test_the_recording_of_the_call_stopping_by_itself_stops_and_writes_the_notes(self, tmp_path, services):
        room, jitsi = in_a_call(tmp_path, services)
        await room.notes.start(a_call(room, jitsi))
        room.fake.processes[1].die()
        await room.notes.tick()
        assert room.notes._outcome["why"] == "speaker"
        await room.notes.written()


class TestTheNameAlwaysGoesBack:
    @pytest.mark.parametrize("why", ["left", "ended", "stopped"])
    async def test_whichever_way_the_notes_stop(self, tmp_path, services, why):
        room, jitsi = in_a_call(tmp_path, services)
        await room.notes.start(a_call(room, jitsi))
        await room.notes.stop(True, why)
        assert jitsi.told[-1][:3] == (False, "Room 1", STOPPED) and room.notes._outcome["why"] == why
        await room.notes.written()

    async def test_stop_and_throw_away(self, tmp_path, services):
        room, jitsi = in_a_call(tmp_path, services)
        await room.notes.start(a_call(room, jitsi))
        await room.notes.stop(False)
        assert jitsi.told[-1][:3] == (False, "Room 1", STOPPED) and services.requests == []

    async def test_when_the_room_software_stops(self, tmp_path, services):
        room, jitsi = in_a_call(tmp_path, services)
        await room.notes.start(a_call(room, jitsi))
        await room.notes.end()
        assert jitsi.told[-1][:3] == (False, "Room 1", STOPPED) and list(room.folder.iterdir()) == []

    async def test_a_call_that_is_over_already_stops_the_notes_all_the_same(self, tmp_path, services):
        room, jitsi = in_a_call(tmp_path, services)
        await room.notes.start(a_call(room, jitsi))

        async def gone(*args, **kwargs):
            raise MeetingControlError("Not in a meeting")

        jitsi.tell_notes = gone
        assert await room.notes.stop(True, "ended") is True
        await room.notes.written()
        assert room.notes.state == "written"
