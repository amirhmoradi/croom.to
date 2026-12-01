"""The silence cut out before sending (spec 2026-11-30 AI in the room, phase 4), with the model that ships with the room (Silero VAD) and
a recording of known speech and known silences: silence-recording.wav, four sentences read by Flite 2.2's voice slt in a Debian 13
container (make_silence_recording.py), with silences of 1, 0.6, 8 and 12 seconds before them and 1.5 after, under a faint noise. No
recording of a real person.

What is held: no sentence loses a sample; the long silences are cut and the short pause is not; each join keeps a second of quiet; a
piece with no speech is not sent and is said to be silent; every time the speech service gives back is mapped to the meeting's own
clock; a measure that fails sends the piece whole; in a call each stream is cut by itself; and the room sends fewer seconds."""

import shutil
import wave
from pathlib import Path

import numpy as np
import pytest

from croom.notes.pieces import RATE, Piece, Span, split
from croom.notes.providers.base import Segment
from croom.notes.silence import MIN_CUT_S, MODEL, PAD_S, WINDOW, Cutter, Measure, kept, stretches
from croom.notes.writing import Tries, transcribe
from tests.unit.notes.fake_pw_record import FakePwRecord
from tests.unit.notes.test_room import Room, journal, journal_lines  # noqa: F401  (journal is a fixture)

RECORDING = Path(__file__).with_name("silence-recording.wav")
# Where each sentence is in the recording, as make_silence_recording.py printed it: (start, end, words), in seconds
SPEECH = (
    (1.0, 3.9, "Let us start with the budget for the new office."),
    (4.5, 7.08, "Marie will send the numbers by Friday."),
    (15.08, 18.49, "Next, the move. We agreed to wait until March."),
    (30.49, 31.825, "Yes, agreed."),
)
LENGTH_S = 33.325


def samples_of(path: Path) -> np.ndarray:
    with wave.open(str(path)) as w:
        return np.frombuffer(w.readframes(w.getnframes()), dtype="<i2")


def piece_of(tmp_path: Path, samples: np.ndarray, start_s: float = 0.0, name: str = "take-001-01.wav") -> Piece:
    path = tmp_path / name
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(samples.astype("<i2").tobytes())
    return Piece(path, start_s, len(samples) / RATE)


class Locating:
    """A speech service that hears the recording's sentences where they really are in the piece it is sent: each sentence's own samples
    are looked for in the piece, and its text is given back with the time it starts at in that piece. A sentence that lost a single
    sample is not found, and so not heard."""

    def __init__(self, recording: Path = RECORDING, speech=SPEECH):
        whole = samples_of(recording).tobytes()
        self.sentences = [(whole[int(a * RATE) * 2:int(b * RATE) * 2], text) for a, b, text in speech]
        self.sent = []

    async def transcribe(self, wav: bytes, language):
        samples = wav[44:]
        self.sent.append(len(samples) / (RATE * 2))
        found = []
        for sound, text in self.sentences:
            at = samples.find(sound)
            while at >= 0 and at % 2:           # a sample is two bytes
                at = samples.find(sound, at + 1)
            if at >= 0:
                found.append(Segment(text, at / (RATE * 2), (at + len(sound)) / (RATE * 2)))
        return found


@pytest.fixture(scope="module")
def measure():
    return Measure()


class TestTheRule:
    def test_half_a_second_is_kept_on_each_side_of_speech_and_only_a_silence_longer_than_a_second_is_cut(self):
        assert (PAD_S, MIN_CUT_S) == (0.5, 1.0)
        window = WINDOW / RATE
        speech = [(int(5 / window), int(6 / window)), (int(7.5 / window), int(8 / window)), (int(20 / window), int(21 / window))]
        keep = kept(speech, 30 * RATE)
        seconds = [(round(a / RATE, 2), round(b / RATE, 2)) for a, b in keep]
        # 6.0 to 7.5 is a pause of 1.5 seconds: with its margins only half a second is left, so it is kept whole
        assert len(seconds) == 2 and [x for s in seconds for x in s] == pytest.approx([4.5, 8.5, 19.5, 21.5], abs=0.04)

    def test_what_is_left_at_either_end_shorter_than_a_cut_stays(self):
        window = WINDOW / RATE
        keep = kept([(int(1.2 / window), int(3 / window)), (int(27 / window), int(29.4 / window))], 30 * RATE)
        assert keep[0][0] == 0 and keep[-1][1] == 30 * RATE

    def test_speech_starts_at_a_chance_of_one_half_and_goes_on_until_it_falls_below_0_35(self):
        chances = np.array([0.1, 0.49, 0.5, 0.4, 0.36, 0.34, 0.2, 0.9, 0.1, 0.6])
        assert stretches(chances) == [(2, 5), (7, 8), (9, 10)]
        assert stretches(np.array([0.1, 0.2])) == []

    def test_a_time_in_the_piece_sent_is_mapped_to_the_piece_as_recorded(self, tmp_path):
        piece = Piece(tmp_path / "p.wav", 600.0, 600.0, spans=(Span(0.0, 0.0, 4.0), Span(10.0, 4.0, 3.0), Span(40.0, 7.0, 2.0)))
        assert [piece.recorded_time(t) for t in (0.0, 3.5, 4.0, 5.5, 7.0, 8.5, 99.0)] == [0.0, 3.5, 10.0, 11.5, 40.0, 41.5, 42.0]
        assert Piece(tmp_path / "p.wav", 0.0, 10.0).recorded_time(3.25) == 3.25


class TestTheModel:
    def test_the_model_that_ships_with_the_room_is_silero_vad_v6_3(self):
        import hashlib

        assert MODEL.is_file() and MODEL.stat().st_size == 2204103
        assert hashlib.sha256(MODEL.read_bytes()).hexdigest() == "f6f4407b41e05e277e7f5cfd9b9ae957b1dfe763c6076a934734c0b448e09b31"
        credits = (MODEL.parent / "CREDITS.md").read_text(encoding="utf-8")
        for needle in ("snakers4/silero-vad", "v6.3", "MIT License", "Copyright (c) 2020-present Silero Team",
                       "f6f4407b41e05e277e7f5cfd9b9ae957b1dfe763c6076a934734c0b448e09b31"):
            assert needle in credits, needle

    def test_no_sentence_loses_a_sample_and_the_long_silences_are_cut(self, tmp_path, measure):
        samples = samples_of(RECORDING)
        assert abs(len(samples) / RATE - LENGTH_S) < 0.01
        keep = kept(stretches(measure.chances(samples)), len(samples))
        for start, end, words in SPEECH:          # each sentence whole inside what is kept
            assert any(a <= int(start * RATE) and int(end * RATE) <= b for a, b in keep), words
        assert len(keep) == 3                      # the first two sentences together (a pause of 0.6 s), then the third, then "Yes, agreed."
        assert keep[0][0] == 0                     # the second of quiet before the first sentence is not worth a cut
        cut_out = [(keep[n][1] / RATE, keep[n + 1][0] / RATE) for n in range(len(keep) - 1)]
        assert cut_out[0][0] > SPEECH[1][1] and cut_out[0][1] < SPEECH[2][0]      # within the 8 seconds of silence
        assert cut_out[1][0] > SPEECH[2][1] and cut_out[1][1] < SPEECH[3][0]      # within the 12 seconds
        assert all(b - a > MIN_CUT_S for a, b in cut_out)

    async def test_the_times_the_service_gives_back_are_the_meetings_own(self, tmp_path, measure):
        shutil.copy(RECORDING, tmp_path / "take-001.wav")
        pieces = split(tmp_path / "take-001.wav", 600.0)          # notes went on at ten minutes into the meeting, say
        service, cutter = Locating(), Cutter(measure)
        words = await transcribe(pieces, service, None, Tries(), cut=cutter)
        assert [w["text"] for w in words] == [text for _, _, text in SPEECH]          # every sentence heard: none lost a sample
        for word, (start, _, _) in zip(words, SPEECH):
            assert abs(word["start_s"] - (600.0 + start)) < 0.01, word
        assert [w["at"] for w in words] == ["00:10:01", "00:10:04", "00:10:15", "00:10:30"]
        assert sum(service.sent) == pytest.approx(cutter.sent_s) and cutter.recorded_s == pytest.approx(LENGTH_S, abs=0.01)
        assert cutter.sent_s < LENGTH_S - 15         # of 33.3 seconds, the 8 and the 12 of silence mostly go
        assert list(tmp_path.iterdir()) == []         # every piece deleted once it is words

    async def test_a_piece_with_no_speech_is_not_sent_and_is_said_to_be_silent(self, tmp_path, measure):
        quiet = np.random.default_rng(1).normal(0, 16, 20 * RATE).round().astype("<i2")      # a quiet room's noise, 20 seconds
        pieces = [piece_of(tmp_path, samples_of(RECORDING)[: 8 * RATE], 0.0, "a.wav"), piece_of(tmp_path, quiet, 8.0, "b.wav")]
        service, silent = Locating(), []
        words = await transcribe(pieces, service, None, Tries(), where="In the room", cut=Cutter(measure), silent=silent)
        assert len(service.sent) == 1 and [w["text"] for w in words] == [text for _, _, text in SPEECH[:2]]
        assert silent == [{"at": "00:00:08", "until": "00:00:28", "start_s": 8.0, "where": "In the room"}]
        assert list(tmp_path.iterdir()) == []

    def test_a_measure_that_fails_sends_the_piece_whole(self, tmp_path):
        piece = piece_of(tmp_path, samples_of(RECORDING))
        cutter = Cutter(Measure(tmp_path / "no-such-model.onnx"))
        assert cutter(piece) == piece and piece.path.stat().st_size == 44 + len(samples_of(RECORDING)) * 2
        assert "could not be loaded" in cutter.failed and cutter.sent_s == pytest.approx(LENGTH_S, abs=0.01)


class TestInTheRoom:
    async def test_the_room_sends_fewer_seconds_and_the_notes_say_where_it_was_silent(self, tmp_path, services, journal):  # noqa: F811
        room = Room(tmp_path, services)                       # pieces of 10 seconds: the third is the 12 seconds of silence
        room.fake = room.notes._spawn = FakePwRecord(recording=RECORDING)
        await room.notes.start()
        link_id, key = room.link()
        room.clock.now += 60
        await room.notes.stop(True)
        await room.notes.written()
        assert room.notes.state == "written"
        sent = [r for r in services.requests if r[0].endswith("/audio/transcriptions")]
        assert len(sent) == 3                                  # four pieces, one silent
        kind, content = room.notes.page(link_id, key)
        assert kind == "notes" and len(content["silent"]) == 1
        silent = content["silent"][0]
        assert silent["where"] == "In the room" and "00:00:18" < silent["at"] < silent["until"] < "00:00:31"
        lines = journal_lines(journal)
        assert any(line.startswith("Of 33 seconds recorded, ") and "were sent to the speech service" in line for line in lines)
        assert not any("not cut" in line for line in lines)

    async def test_with_the_cutting_off_every_second_is_sent(self, tmp_path, services, journal):  # noqa: F811
        room = Room(tmp_path, services, cut_silence=False)
        room.fake = room.notes._spawn = FakePwRecord(recording=RECORDING)
        await room.notes.start()
        link_id, key = room.link()
        await room.notes.stop(True)
        await room.notes.written()
        assert len([r for r in services.requests if r[0].endswith("/audio/transcriptions")]) == 4
        assert room.notes.page(link_id, key)[1]["silent"] == []
        assert not any(line.startswith("Of ") for line in journal_lines(journal))


class TestInACall:
    async def test_each_stream_is_cut_by_itself_and_keeps_its_own_times(self, tmp_path, services):
        from tests.unit.notes.test_room_call import a_call, in_a_call

        room, jitsi = in_a_call(tmp_path, services)
        await room.notes.start(a_call(room, jitsi))
        link_id, key = room.link()
        await room.notes.stop(True)
        await room.notes.written()
        words = room.notes.page(link_id, key)[1]["words"]
        # The call's recording is six seconds of silence, then the far end's sentence: the silence is cut out, and the sentence keeps
        # its own time, not the start of the piece sent. The room's recording (two seconds between its sentences) starts at once.
        call = [w for w in words if w["where"] == "On the call"]
        assert call and call[0]["at"] == "00:00:05"
        assert {"at": "00:00:00", "where": "In the room", "text": "This is the room checking its speech service."} in words
