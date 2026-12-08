"""
Writing the notes (spec 2026-11-30 AI in the room, section 9 point 7, section 7.3, phase 2).

Each piece goes to the speech service and is deleted once it is words. A piece that fails is tried again, after a wait that grows,
until an hour has passed since the first failure of this meeting's writing: then every piece left is deleted and the meeting has no
notes, which the table says. The words keep their mark, "In the room" (the room's microphone) or, in a call, "On the call" (what the
room's speaker played, phase 3), and their time since notes started; the two streams' words are merged in time order.

The words then go to the language model with the fixed instructions below, and the same tries again for a failure that may pass (a
timeout, too many requests, a server that cannot be reached or had a problem of its own). A refusal, a reply that stopped at the
length limit, and a text longer than the model's context are not tried again: they are failures, never notes. A model that says it
read fewer tokens than the text can have at the fewest (croom.notes.check.read_whole: one for each 6 characters) read only the first
part of the meeting, and no notes are made of what it wrote.

The failures are said in the room's own words (codes for the table's catalogs, with English beside them): never what a server sent.
"""

import asyncio
import logging
import time
from dataclasses import dataclass
from typing import Any, Awaitable, Callable, Dict, List, Optional

from croom.notes.check import read_whole
from croom.notes.pieces import Piece
from croom.notes.providers.base import NotesError, Provider

logger = logging.getLogger(__name__)

IN_THE_ROOM = "In the room"
ON_THE_CALL = "On the call"         # phase 3: what the room's speaker played, in a call
GIVE_UP_S = 3600.0
WAITS_S = (5.0, 15.0, 30.0, 60.0, 120.0, 300.0)     # between tries; the last is repeated until the hour is over
FINAL = ("refusal", "cut", "context", "library")    # failures that another try does not mend

INSTRUCTIONS = (
    "You write the notes of a meeting from its transcript. Each line of the transcript is a time, where the words were heard, and "
    "the words. Write in the meeting's own language: the language most of the transcript is in. Write these four parts, each under "
    "its heading, in plain text: a summary of the meeting; the decisions taken; the action items, with a person's name only when "
    "the transcript says that person's name for that item; the questions left open. Invent nothing: write only what the transcript "
    "says. Where the words are unclear or seem to be misheard, say so in that place rather than guess. If a part has nothing in "
    "it, write that it has nothing."
)
# Phase 3: in a call, the words of the call are those of what the room's speaker played, marked "On the call". The room's microphone
# may hear the speaker too, and whether the speakerphone keeps the call out of the microphone's stream is not established (spec,
# section 13): the model is told, and nothing here claims the double is removed.
CALL_INSTRUCTIONS = (
    " Lines marked \"On the call\" are what the people on the call said, and lines marked \"In the room\" what the room's microphone "
    "heard. The room's microphone may also have picked up the call from the room's speaker, so the same words may appear under both "
    "marks: count them once, as said on the call."
)


# Spec 2026-12-08 (notes from Jitsi's transcription): the words of a call taken from the Jitsi server's own transcription, each line
# from one person's microphone, a name being the one typed in the call (decision 1 (b)). The sentence above stays: whether the room's
# microphone picks up the far end from its speaker is not known.
LINES_INSTRUCTIONS = (
    " This transcript was made by the call's Jitsi server, each line from one person's own microphone; \"In the room\" is the room's "
    "microphone, for everyone at its table. A name after \"On the call\" is the name that person typed in the call, which nobody "
    "checked."
)


def instructions_for(words: List[Dict[str, Any]], from_server: bool = False) -> str:
    """The fixed instructions, with the sentence about the two marks when there are words from a call, and the one about the Jitsi
    server's transcription when the words are its lines."""
    return (INSTRUCTIONS + (CALL_INSTRUCTIONS if any(w.get("where") == ON_THE_CALL for w in words) else "")
            + (LINES_INSTRUCTIONS if from_server else ""))


def merged(*streams: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """The words of the streams in time order (each word's time since notes started); at the same time, the room's first."""
    return sorted((w for stream in streams for w in stream), key=lambda w: w["start_s"])

# What the table says when there are no notes, by code (the table's catalog words them; the English is beside each)
NO_WORDS = ("no_words", "No words were heard in the recording, so there are no notes")
SPEECH_FAILED = ("speech_failed", "The speech service could not turn the recording into words within an hour, so there are no notes. "
                                  "The recording was deleted")
MODEL_FAILED = ("model_failed", "The language model could not write the notes within an hour. The recording was deleted")
READ_PART = ("read_part", "The model read only the first part of the meeting: raise its context length. There are no notes")
TOO_LONG = ("too_long", "The meeting's words are longer than the model's context: raise its context length. There are no notes")
DECLINED = ("declined", "The model declined to write the notes. There are no notes")
CUT_SHORT = ("cut_short", "The model's notes stopped at its length limit, before their end. There are no notes")


class Failed(Exception):
    """A meeting that has no notes: `code` for the table, the English words as the message."""

    def __init__(self, reason, detail: str = ""):
        code, words = reason
        super().__init__(words)
        self.code = code
        self.detail = detail


@dataclass
class Tries:
    """The hour of tries of one meeting's writing: `clock` and `sleep` are the caller's (the tests' own)."""
    clock: Callable[[], float] = time.monotonic
    sleep: Callable[[float], Awaitable[Any]] = asyncio.sleep
    give_up_s: float = GIVE_UP_S
    failing_since: Optional[float] = None
    failures: int = 0
    pieces_sent: int = 0

    def over(self) -> bool:
        return self.failing_since is not None and self.clock() - self.failing_since >= self.give_up_s

    async def failed(self) -> bool:
        """Note a failure and wait before the next try; False when the hour is over and there is no next try."""
        if self.failing_since is None:
            self.failing_since = self.clock()
        if self.over():
            return False
        wait = WAITS_S[min(self.failures, len(WAITS_S) - 1)]
        self.failures += 1
        left = self.give_up_s - (self.clock() - self.failing_since)
        await self.sleep(max(0.0, min(wait, left)))
        return True                           # (a try at the hour's very end is the last: its failure finds the hour over)


def clock_words(seconds: float) -> str:
    """A time since notes started, as the words show it: 00:01:10."""
    seconds = max(0, int(seconds))
    return f"{seconds // 3600:02d}:{seconds % 3600 // 60:02d}:{seconds % 60:02d}"


async def transcribe(pieces: List[Piece], provider: Provider, language: Optional[str], tries: Tries,
                     where: str = IN_THE_ROOM, cut: Optional[Callable[[Piece], Optional[Piece]]] = None,
                     silent: Optional[List[Dict[str, Any]]] = None) -> List[Dict[str, Any]]:
    """The words of every piece, in order: [{"at", "start_s", "where", "text"}], each marked `where` (the stream it was heard in).
    Each piece's file is deleted once it is words; when the hour of tries is over, every piece left is deleted and Failed is raised.

    Phase 4: `cut` (croom.notes.silence.Cutter) cuts the silence out of each piece just before it is sent, and each time the service
    gives back is mapped to the piece as recorded; a piece it finds no speech in is not sent, and is added to `silent` as
    {"at", "until", "start_s", "where"}."""
    words: List[Dict[str, Any]] = []
    try:
        for piece in pieces:
            if cut is not None:
                whole = piece
                piece = await asyncio.to_thread(cut, piece)
                if piece is None:
                    if silent is not None:
                        silent.append({"at": clock_words(whole.start_s), "until": clock_words(whole.start_s + whole.seconds),
                                       "start_s": round(whole.start_s, 2), "where": where})
                    continue
            while True:
                try:
                    wav = await asyncio.to_thread(piece.path.read_bytes)
                    segments = await provider.transcribe(wav, language)
                    break
                except NotesError as e:
                    logger.info(f"A piece of the recording was not turned into words ({e.kind}): it is tried again")
                    if e.kind == "library" or not await tries.failed():
                        raise Failed(SPEECH_FAILED, str(e)) from None
            tries.pieces_sent += 1
            piece.path.unlink(missing_ok=True)
            for segment in segments:
                text = " ".join(segment.text.split())
                if not text:
                    continue
                at = piece.start_s + piece.recorded_time(segment.start_s or 0.0)
                words.append({"at": clock_words(at), "start_s": round(at, 2), "where": where, "text": text})
    finally:
        for piece in pieces:
            piece.path.unlink(missing_ok=True)
    return words


def transcript(words: List[Dict[str, Any]]) -> str:
    """The words as the model reads them: one line each, "00:01:10 In the room: the words" (and "On the call, Anna Schmidt: …" for a
    line of the Jitsi server's transcription whose person has a name)."""
    return "\n".join(f"{w['at']} {w['where']}{', ' + w['who'] if w.get('who') else ''}: {w['text']}" for w in words)


async def write(words: List[Dict[str, Any]], provider: Provider, tries: Tries, from_server: bool = False) -> str:
    """The notes the model writes from the words. Failed when it cannot, or read only part of them."""
    if not words:
        raise Failed(NO_WORDS)
    text = transcript(words)
    instructions = instructions_for(words, from_server)
    while True:
        try:
            written = await provider.write(instructions, text)
            break
        except NotesError as e:
            if e.kind == "context":
                raise Failed(TOO_LONG) from None
            if e.kind == "refusal":
                raise Failed(DECLINED) from None
            if e.kind == "cut":
                raise Failed(CUT_SHORT) from None
            logger.info(f"The language model did not write the notes ({e.kind}): it is tried again")
            if e.kind in FINAL or not await tries.failed():
                raise Failed(MODEL_FAILED, str(e)) from None
    if read_whole(written.tokens_read, instructions + "\n" + text) is False:
        raise Failed(READ_PART)
    return written.text
