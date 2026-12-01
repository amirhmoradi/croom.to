"""Writing the notes (spec 2026-11-30 AI in the room, section 9 point 7 and section 7.3): each piece to the speech service and deleted once
it is words, tried again for an hour at most; the words to the model with the fixed instructions; a model that read only the first part,
declined, stopped at its limit or could not take the text makes no notes. The hour is counted on a clock the test holds."""

import pytest

from croom.notes.pieces import Piece
from croom.notes.providers.base import NotesError, Segment, Written
from croom.notes.writing import INSTRUCTIONS, WAITS_S, Failed, Tries, transcribe, transcript, write


class Clock:
    def __init__(self):
        self.now = 0.0
        self.waits = []

    def __call__(self):
        return self.now

    async def sleep(self, seconds):
        self.waits.append(seconds)
        self.now += seconds


class Speech:
    """A speech service that fails `failures` times, then answers each piece with its name."""

    def __init__(self, failures=0, kind="busy"):
        self.failures, self.kind, self.sent = failures, kind, []

    async def transcribe(self, wav, language):
        self.sent.append((len(wav), language))
        if self.failures:
            self.failures -= 1
            raise NotesError("busy", self.kind)
        return [Segment(" Sam will tell the customer. ", 1.5, 3.0), Segment("   ", 3.0, 4.0), Segment("By Monday.", None, None)]


class Model:
    def __init__(self, reply="## Summary\nThe launch moves.", read=None, error=None, failures=0):
        self.reply, self.read, self.error, self.failures, self.asked = reply, read, error, failures, []

    async def write(self, instructions, text):
        self.asked.append((instructions, text))
        if self.failures:
            self.failures -= 1
            raise NotesError("timeout", "timeout")
        if self.error:
            raise NotesError("no", self.error)
        return Written(self.reply, self.read if self.read is not None else len(instructions + text) // 4)


def pieces(tmp_path, n=2):
    made = []
    for i in range(n):
        path = tmp_path / f"take-001-{i + 1:02d}.wav"
        path.write_bytes(b"RIFF" + bytes(40))
        made.append(Piece(path, 600.0 * i, 600.0))
    return made


def test_the_instructions_are_the_spec_s_fixed_ones():
    for words in ("Write in the meeting's own language", "a summary", "the decisions", "the action items, with a person's name only "
                  "when the transcript says that person's name", "the questions left open", "Invent nothing",
                  "Where the words are unclear"):
        assert words in INSTRUCTIONS


async def test_each_piece_becomes_words_marked_in_the_room_with_its_time_and_is_deleted(tmp_path):
    clock = Clock()
    made = pieces(tmp_path)
    words = await transcribe(made, Speech(), "fr", Tries(clock=clock, sleep=clock.sleep))
    assert words == [
        {"at": "00:00:01", "start_s": 1.5, "where": "In the room", "text": "Sam will tell the customer."},
        {"at": "00:00:00", "start_s": 0.0, "where": "In the room", "text": "By Monday."},
        {"at": "00:10:01", "start_s": 601.5, "where": "In the room", "text": "Sam will tell the customer."},
        {"at": "00:10:00", "start_s": 600.0, "where": "In the room", "text": "By Monday."},
    ]
    assert not any(p.path.exists() for p in made)
    assert transcript(words[:1]) == "00:00:01 In the room: Sam will tell the customer."


async def test_a_piece_that_fails_is_tried_again_after_waits_that_grow(tmp_path):
    clock = Clock()
    speech = Speech(failures=3)
    made = pieces(tmp_path, 1)
    words = await transcribe(made, speech, None, Tries(clock=clock, sleep=clock.sleep))
    assert len(words) == 2 and len(speech.sent) == 4 and clock.waits == list(WAITS_S[:3])


async def test_after_an_hour_of_failed_tries_the_sound_is_deleted_and_there_are_no_notes(tmp_path):
    clock = Clock()
    speech = Speech(failures=10_000, kind="unreachable")
    made = pieces(tmp_path, 3)
    with pytest.raises(Failed) as failed:
        await transcribe(made, speech, None, Tries(clock=clock, sleep=clock.sleep))
    assert failed.value.code == "speech_failed" and 3600 <= clock.now <= 3600 + max(WAITS_S)
    assert not any(p.path.exists() for p in made)          # every piece, the ones never sent included


async def test_the_model_is_given_the_instructions_and_the_words(tmp_path):
    clock = Clock()
    model = Model()
    words = [{"at": "00:00:04", "where": "In the room", "text": "We move the launch."}]
    assert await write(words, model, Tries(clock=clock, sleep=clock.sleep)) == "## Summary\nThe launch moves."
    assert model.asked == [(INSTRUCTIONS, "00:00:04 In the room: We move the launch.")]


async def test_a_model_that_read_only_the_first_part_makes_no_notes():
    clock = Clock()
    words = [{"at": "00:00:04", "where": "In the room", "text": "word " * 2000}]
    with pytest.raises(Failed) as failed:
        await write(words, Model(read=100), Tries(clock=clock, sleep=clock.sleep))
    assert failed.value.code == "read_part" and str(failed.value).startswith("The model read only the first part of the meeting: raise its context length")


@pytest.mark.parametrize("kind,code", [("context", "too_long"), ("refusal", "declined"), ("cut", "cut_short")])
async def test_a_refusal_a_reply_cut_short_or_a_text_too_long_is_never_notes_and_not_tried_again(kind, code):
    clock = Clock()
    model = Model(error=kind)
    with pytest.raises(Failed) as failed:
        await write([{"at": "00:00:00", "where": "In the room", "text": "Hello."}], model, Tries(clock=clock, sleep=clock.sleep))
    assert failed.value.code == code and len(model.asked) == 1


async def test_a_model_that_times_out_is_tried_again():
    clock = Clock()
    model = Model(failures=2)
    assert await write([{"at": "00:00:00", "where": "In the room", "text": "Hello."}], model, Tries(clock=clock, sleep=clock.sleep))
    assert len(model.asked) == 3


async def test_a_meeting_with_no_words_has_no_notes():
    clock = Clock()
    with pytest.raises(Failed) as failed:
        await write([], Model(), Tries(clock=clock, sleep=clock.sleep))
    assert failed.value.code == "no_words"
