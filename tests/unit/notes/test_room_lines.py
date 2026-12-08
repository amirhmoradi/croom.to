"""Notes of a Jitsi call from the Jitsi server's own transcription (spec 2026-12-08 notes from Jitsi's transcription, decided by the owner
on 2026-12-08), against phase 1's stand-in services and a stand-in for the Jitsi provider: with notes.jitsi_transcripts on and Jitsi
saying the call is transcribed, the room takes the server's lines and records nothing (the fake pw-record fails the test if started,
and no request reaches the speech service); the call is told first as in phase 3; lines before the telling, while paused and repeated
are not kept; the room's own id is "In the room", another's "On the call" with the name the roster has; the server stopping its
transcription stops and writes the notes; no line in three minutes stops the take, writes nothing, and the next card offers the
recording. The time is a clock the test holds."""

import pytest

from croom.meeting.providers.base import MeetingControlError
from croom.notes.call import Call
from croom.notes.lines import NO_LINE_S
from croom.notes.room import NotesRefused
from croom.notes.writing import CALL_INSTRUCTIONS, INSTRUCTIONS, LINES_INSTRUCTIONS
from tests.unit.notes.stand_in import SHORT_REPLY
from tests.unit.notes.test_room import Room, held, journal, journal_lines  # noqa: F401  (journal is a fixture)

SERVER = "meet.example.org"
NAME = "Room 1 (taking notes)"
STARTED = "Room 1 is taking notes of this meeting with an AI model. Tell the room if you object: anyone there can stop it."
STOPPED = "Room 1 has stopped taking notes of this meeting."
ROOM_ID, ANNA, GUEST = "local1", "abc123", "def456"


class NoRecording:
    """A pw-record that must never be started: a take of the server's lines records nothing."""

    calls = []
    processes = []

    async def __call__(self, args):
        raise AssertionError(f"pw-record was started in a take of the server's lines: {args}")


class FakeJitsi:
    """The Jitsi provider as the notes reach it: the server, the telling, whether the call is transcribed, the roster, and the lines
    of the server's own transcription, which the test hands in (`say`) as the page forwards them."""

    def __init__(self, server=SERVER, transcribed=True):
        self.server = server
        self.transcribed = transcribed
        self.told = []
        self.sink = None
        self.asked = []
        self.roster = {ROOM_ID: (True, NAME), ANNA: (False, "Anna Schmidt"), GUEST: (False, "")}
        self.current_meeting = object()
        self.refuse = None
        self.say_while_telling = None

    async def notes_server(self):
        return self.server

    async def tell_notes(self, on, name, message, back, stopped=""):
        self.told.append((on, name, message))
        if on and self.say_while_telling:
            self.say(*self.say_while_telling)
        if on and self.refuse:
            raise MeetingControlError(self.refuse)

    def notes_transcribed(self):
        return self.transcribed

    def notes_person(self, endpoint):
        return self.roster.get(endpoint)

    async def notes_lines(self, sink):
        self.asked.append(sink is not None)
        self.sink = sink
        return True

    def say(self, endpoint, text, message_id):
        if self.sink is not None:
            self.sink({"messageID": message_id, "id": endpoint, "language": "en", "final": text})


def a_call(jitsi):
    return Call("jitsi", True, jitsi, [SERVER], "Room 1")


def in_a_call(tmp_path, services, transcripts=True, **changes):
    changes.setdefault("jitsi_servers", [SERVER])
    room = Room(tmp_path, services, jitsi_transcripts=transcripts, **changes)
    room.notes._spawn = NoRecording()
    return room, FakeJitsi()


def speech_requests(services):
    return [r for r in services.requests if isinstance(r, tuple) and r[0].endswith("/audio/transcriptions")]


class TestWhichWay:
    def test_the_switch_is_off_by_default(self):
        from croom.core.config import NotesConfig
        from croom.settings.schema import BY_PATH
        assert NotesConfig().jitsi_transcripts is False and NotesConfig(jitsi_transcripts="maybe").jitsi_transcripts is False
        setting = BY_PATH["notes.jitsi_transcripts"]
        assert setting.kind == "switch" and setting.live and "the room cannot see it" in setting.help

    async def test_the_card_says_the_words_come_from_the_server_when_it_transcribes(self, tmp_path, services):
        room, jitsi = in_a_call(tmp_path, services)
        card = await room.notes.card(a_call(jitsi))
        assert card["call"] == {"allowed": True, "server": SERVER, "name": NAME, "way": "lines"}
        assert card["refused"] is None

    @pytest.mark.parametrize("transcripts, transcribed", [(False, True), (True, False)])
    async def test_switch_off_or_a_call_not_transcribed_is_recorded_as_in_phase_3(self, tmp_path, services, transcripts, transcribed):
        room, jitsi = in_a_call(tmp_path, services, transcripts=transcripts)
        jitsi.transcribed = transcribed
        from tests.unit.notes.fake_pw_record import FakePwRecord
        room.notes._spawn = room.fake = FakePwRecord()
        card = await room.notes.card(a_call(jitsi))
        assert card["call"]["way"] == "recording"
        await room.notes.start(a_call(jitsi))
        assert len(room.fake.calls) == 2 and jitsi.asked == []
        await room.notes.stop(False)

    async def test_the_server_s_lines_need_no_folder_in_memory(self, tmp_path, services):
        room, jitsi = in_a_call(tmp_path, services)
        room.no_memory = "no folder in memory"
        card = await room.notes.card(a_call(jitsi))
        assert card["refused"] is None
        await room.notes.start(a_call(jitsi))
        assert room.notes.state == "listening"
        await room.notes.stop(False)

    async def test_a_card_that_said_nothing_is_recorded_never_ends_in_a_recording(self, tmp_path, services, journal):  # noqa: F811
        room, jitsi = in_a_call(tmp_path, services)
        assert (await room.notes.card(a_call(jitsi)))["call"]["way"] == "lines"
        jitsi.transcribed = False                       # Jitsi's word changed between the card and the tap
        from tests.unit.notes.fake_pw_record import FakePwRecord
        room.notes._spawn = room.fake = FakePwRecord()
        with pytest.raises(NotesRefused) as refused:
            await room.notes.start(a_call(jitsi), way="lines")
        assert refused.value.code == "way_changed"
        assert room.fake.calls == [] and jitsi.told == [] and jitsi.asked == [] and services.requests == []
        assert room.notes.state == "ready" and "nothing was recorded" in journal_lines(journal)[-1]
        assert (await room.notes.card(a_call(jitsi)))["call"]["way"] == "recording"      # the card shows the new way first
        await room.notes.start(a_call(jitsi), way="recording")
        assert len(room.fake.calls) == 2
        await room.notes.stop(False)

    async def test_a_card_that_said_recording_does_not_start_the_server_s_lines(self, tmp_path, services):
        room, jitsi = in_a_call(tmp_path, services)
        jitsi.transcribed = False
        assert (await room.notes.card(a_call(jitsi)))["call"]["way"] == "recording"
        jitsi.transcribed = True
        with pytest.raises(NotesRefused) as refused:
            await room.notes.start(a_call(jitsi), way="recording")
        assert refused.value.code == "way_changed" and jitsi.told == [] and jitsi.asked == []
        await room.notes.start(a_call(jitsi), way="lines")
        assert room.notes.state == "listening" and jitsi.asked == [True]
        await room.notes.stop(False)

    async def test_the_speech_service_is_still_required(self, tmp_path, services):
        room, jitsi = in_a_call(tmp_path, services, speech_address="")
        with pytest.raises(NotesRefused) as refused:
            await room.notes.start(a_call(jitsi))
        assert refused.value.code == "off" and jitsi.told == []


class TestTakingTheLines:
    async def test_told_first_then_lines_kept_marked_and_named_and_nothing_recorded(self, tmp_path, services, journal):  # noqa: F811
        room, jitsi = in_a_call(tmp_path, services)
        jitsi.say_while_telling = (ANNA, "Said while the room was telling the call.", "m0")
        await room.notes.start(a_call(jitsi))
        assert jitsi.told == [(True, NAME, STARTED)] and jitsi.asked == [True]
        assert room.notes.status() == {"on": True, "paused": False}
        card = await room.notes.card()
        assert card["call"] == {"allowed": True, "server": SERVER, "name": NAME, "way": "lines"}
        link_id, key = room.link()
        room.clock.now += 10
        jitsi.say(ROOM_ID, "We ship the new release on Friday.", "m1")
        room.clock.now += 5
        jitsi.say(ANNA, "Then I send the notes to the customer.", "m2")
        jitsi.say(ANNA, "Then I send the notes to the customer.", "m2")         # the same line twice
        room.clock.now += 5
        jitsi.say(GUEST, "Agreed.", "m3")
        jitsi.say("unknown9", "Who am I?", "m4")
        await room.notes.pause(True)
        jitsi.say(ANNA, "Said while paused.", "m5")
        assert card is not None and (await room.notes.card())["state"] == "paused"
        await room.notes.pause(False)
        room.clock.now += 280
        assert await room.notes.stop(True) is True
        assert jitsi.told[-1] == (False, "Room 1", STOPPED) and jitsi.asked[-1] is False
        await room.notes.written()
        assert room.notes.state == "written"
        assert speech_requests(services) == []                            # no sound went to the speech service
        system, user = services.requests[-1][2]["messages"]
        assert system == {"role": "system", "content": INSTRUCTIONS + CALL_INSTRUCTIONS + LINES_INSTRUCTIONS}
        assert user["content"].splitlines() == [
            "00:00:10 In the room: We ship the new release on Friday.",
            "00:00:15 On the call, Anna Schmidt: Then I send the notes to the customer.",
            "00:00:20 On the call: Agreed.",
            "00:00:20 On the call: Who am I?",
        ]
        kind, content = room.notes.page(link_id, key)
        assert kind == "notes" and content["notes"] == SHORT_REPLY and content["transcribed_by"] == SERVER
        assert content["words"][1] == {"at": "00:00:15", "where": "On the call", "who": "Anna Schmidt",
                                       "text": "Then I send the notes to the customer."}
        assert "who" not in content["words"][0] and "who" not in content["words"][2]
        lines = journal_lines(journal)
        assert lines[0].startswith(f"Meeting notes started in the Jitsi Meet call on {SERVER}, told in the room's name and in the chat: "
                                   f"the words will come from {SERVER}'s own transcription, and the room records nothing")
        written = next(line for line in lines if line.startswith("Meeting notes written"))
        assert f"from 4 lines of {SERVER}'s transcription" in written
        assert "3 lines were not kept (1 before the call was told, 1 while paused, 1 repeated)" in written
        for words in ("Friday", "Anna", "customer", "Agreed"):
            assert not any(words in line for line in lines), words

    async def test_lines_are_held_in_memory_only_and_a_stop_of_the_room_software_throws_them_away(self, tmp_path, services):
        room, jitsi = in_a_call(tmp_path, services)
        await room.notes.start(a_call(jitsi))
        jitsi.say(ANNA, "A secret plan.", "m1")
        assert list(room.folder.iterdir()) == []
        await room.notes.end()
        assert jitsi.told[-1] == (False, "Room 1", STOPPED) and services.requests == []
        assert not held(room.notes, "A secret plan.")

    async def test_stop_and_throw_away_sends_nothing(self, tmp_path, services):
        room, jitsi = in_a_call(tmp_path, services)
        await room.notes.start(a_call(jitsi))
        jitsi.say(ANNA, "Something.", "m1")
        await room.notes.stop(False)
        assert services.requests == [] and not held(room.notes, "Something.")

    async def test_a_call_that_could_not_be_told_keeps_nothing_and_stops_asking(self, tmp_path, services):
        room, jitsi = in_a_call(tmp_path, services)
        jitsi.refuse = "Jitsi did not confirm the chat message"
        with pytest.raises(NotesRefused) as refused:
            await room.notes.start(a_call(jitsi))
        assert refused.value.code == "not_told_chat"
        assert jitsi.asked == [True, False] and room.notes.state == "ready"


class TestStopping:
    async def test_the_server_stopping_its_transcription_stops_and_writes_the_notes(self, tmp_path, services):
        room, jitsi = in_a_call(tmp_path, services)
        await room.notes.start(a_call(jitsi))
        jitsi.say(ANNA, "One thing was said.", "m1")
        await room.notes.tick()
        assert room.notes.state == "listening"
        jitsi.transcribed = False
        await room.notes.tick()
        assert room.notes._outcome["why"] == "untranscribed" and jitsi.told[-1] == (False, "Room 1", STOPPED)
        await room.notes.written()
        assert room.notes.state == "written"

    async def test_no_line_in_three_minutes_stops_writes_nothing_and_offers_the_recording(self, tmp_path, services, journal):  # noqa: F811
        room, jitsi = in_a_call(tmp_path, services)
        call = a_call(jitsi)
        await room.notes.start(call)
        room.clock.now += NO_LINE_S - 1
        await room.notes.tick()
        assert room.notes.state == "listening"
        room.clock.now += 1
        await room.notes.tick()
        assert room.notes.state == "ready" and services.requests == []
        assert room.notes._outcome == {"why": "no_lines", "code": "no_lines", "server": SERVER}
        assert jitsi.told[-1] == (False, "Room 1", STOPPED) and jitsi.asked[-1] is False
        assert room.notes.link_path() is None
        card = await room.notes.card(a_call(jitsi))
        assert card["call"]["way"] == "recording" and card["outcome"]["code"] == "no_lines"
        assert any(f"no words came from {SERVER}'s transcription in 3 minutes" in line for line in journal_lines(journal))
        jitsi.current_meeting = object()                                   # another call: its card may offer the lines again
        assert (await room.notes.card(a_call(jitsi)))["call"]["way"] == "lines"

    async def test_a_line_just_inside_the_limit_keeps_the_take_and_a_later_silence_does_not_stop_it(self, tmp_path, services):
        room, jitsi = in_a_call(tmp_path, services)
        await room.notes.start(a_call(jitsi))
        room.clock.now += NO_LINE_S - 1
        jitsi.say(ANNA, "Just in time.", "m1")
        room.clock.now += 1
        await room.notes.tick()
        room.clock.now += 3 * NO_LINE_S
        await room.notes.tick()
        assert room.notes.state == "listening"
        await room.notes.stop(False)

    async def test_a_line_while_paused_shows_the_lines_arrive(self, tmp_path, services):
        room, jitsi = in_a_call(tmp_path, services)
        await room.notes.start(a_call(jitsi))
        await room.notes.pause(True)
        jitsi.say(ANNA, "Said while paused.", "m1")
        room.clock.now += NO_LINE_S + 1
        await room.notes.tick()
        assert room.notes.state == "paused"
        await room.notes.stop(False)

    async def test_notes_with_no_line_kept_have_no_words(self, tmp_path, services):
        room, jitsi = in_a_call(tmp_path, services)
        await room.notes.start(a_call(jitsi))
        await room.notes.stop(True)
        await room.notes.written()
        assert room.notes.state == "failed" and room.notes._outcome["code"] == "no_words"
