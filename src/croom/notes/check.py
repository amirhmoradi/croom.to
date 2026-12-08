"""
Settings' Check of the meeting notes services (spec 2026-11-30 AI in the room, section 7.4).

The speech service is sent a recording that ships with the room (`check-recording.wav`, the sentence RECORDING_SENTENCE read by a
synthesized voice: Flite 2.2, CMU's speech synthesizer, voice "slt", whose licence lets its output be used and shipped freely; 16 kHz,
one channel, 6.4 seconds). Never the room's microphone: nothing records in this version. The language model is sent a fixed short
text, then a fixed text as long as the words of a one-hour meeting (about 9,000 words), with a code word at its start and another at
its end: a model that read it whole names both and says it read about as many tokens as were sent.

"The model read only part of it" is decided as the notes will decide it (section 7.3): the model reports fewer tokens than the text
can have at the fewest (one token for each 6 characters is more generous than any tokenizer known for English), or cannot name the
code word at the end and the one at the start. Ollama's default context of 4,096 tokens is caught by both.

The speech service and the short text are given CHECK_TIMEOUT_S each (a short answer takes seconds, and a server that hangs is said
sooner); the long text is given the language model's own time limit, `notes.text_timeout_seconds`, as the notes are (2026-12-08: a
model on a processor with no graphics card can need ten minutes or more for it). When that runs out, Check says so and what to change.

Every answer is said in the room's own words: what came back from the speech service and the model (the text they wrote), where each
one is, and whether the long text was read whole; never what a server said in an error, which can repeat part of a key, and never a
key. Check reads the settings as they are saved, and the keys from their file.
"""

import asyncio
import logging
import secrets
import time
from pathlib import Path
from typing import Any, Dict, List, Optional

from croom.core.config import NotesConfig
from croom.notes import network
from croom.notes.providers import provider_class
from croom.notes.providers.base import NotesError, Provider

logger = logging.getLogger(__name__)

RECORDING = Path(__file__).with_name("check-recording.wav")
RECORDING_SENTENCE = ("This is the room checking its speech service. The meeting will start at ten, and the notes go to everyone who "
                      "was there.")
SHORT_INSTRUCTIONS = "You are checking that you can be reached. Answer in one short sentence."
SHORT_TEXT = "In the room: We agreed to move the launch to Thursday. Sam will tell the customer by Monday."
LONG_INSTRUCTIONS = ("The text below is long. It gives a code word near its start and another at its very end. Reply with the two "
                     "code words, the first one first, separated by one space, and nothing else.")
CODE_WORDS = ("amber", "birch", "cobalt", "dune", "ember", "fjord", "garnet", "harbor", "indigo", "juniper", "kestrel", "lagoon",
              "meadow", "nectar", "orchid", "pebble", "quartz", "raven", "saffron", "tundra", "umber", "velvet", "willow", "zephyr")
_LINES = (
    "In the room: Let us start with the numbers from last week, then the plan for the launch.",
    "On the call: The supplier confirmed the parts, but the delivery moved by two days.",
    "In the room: That leaves us a day of margin before the first customer visit.",
    "On the call: Marketing wants the final screenshots by Wednesday at noon.",
    "In the room: We can give them the ones from the test build, with the new colours.",
    "On the call: Support asked whether the manual covers the new settings page.",
    "In the room: It does not yet. Someone needs to write two pages and check the pictures.",
    "On the call: I can take that if the screens stay as they are until Friday.",
    "In the room: They will. We freeze the design after this meeting.",
    "On the call: What about the budget for the trade fair in the spring?",
    "In the room: Finance has not answered. We ask again and decide next week.",
    "On the call: One more thing: the room on the third floor is booked twice on Tuesday.",
)
WORDS_OF_AN_HOUR = 9000           # a one-hour meeting, at 150 words a minute (section 8.2 of the spec)
CHARS_PER_TOKEN_AT_MOST = 6       # more than any tokenizer known gives English text: a whole reading reports at least chars / 6 tokens
CHECK_TIMEOUT_S = 180.0
SHOWN = 300                       # the characters of a reply shown on the page

SPEECH = "speech"
TEXT = "text"
TITLES = {SPEECH: "Speech service", TEXT: "Language model"}
NOT_SET = "Not set: type its address and its model's name, and save"


def long_text(first: str, last: str) -> str:
    """A text as long as the words of a one-hour meeting, with `first` near its start and `last` at its end."""
    lines = [f"The first code word is {first}."]
    words, number = 0, 0
    while words < WORDS_OF_AN_HOUR:
        line = f"Line {number + 1}. {_LINES[number % len(_LINES)]}"
        lines.append(line)
        words += len(line.split())
        number += 1
    lines.append(f"The last code word is {last}.")
    return "\n".join(lines)


def read_whole(tokens_read: Optional[int], sent: str) -> Optional[bool]:
    """Whether a model that says it read `tokens_read` tokens read all of `sent`: False when that is fewer than the text can have at
    the fewest, None when the model does not say."""
    if tokens_read is None:
        return None
    return tokens_read * CHARS_PER_TOKEN_AT_MOST >= len(sent)


def _quoted(text: str) -> str:
    text = " ".join(text.split())
    return "“" + (text if len(text) <= SHOWN else text[: SHOWN - 1] + "…") + "”"


class Result:
    """One service's part of the answer: {"service", "title", "ok", "where", "lines"}."""

    def __init__(self, service: str):
        self.service = service
        self.ok = False
        self.where = ""
        self.lines: List[str] = []

    def as_dict(self) -> Dict[str, Any]:
        return {"service": self.service, "title": TITLES[self.service], "ok": self.ok, "where": self.where, "lines": self.lines}


def _provider(kind: str, address: str, model: str, key: Optional[str], timeout_s: float, result: Result) -> Optional[Provider]:
    if not address.strip() or not model.strip():
        result.lines.append(NOT_SET)
        return None
    try:
        return provider_class(kind)(address, model, key, timeout_s)
    except KeyError:
        result.lines.append(f"{kind!r} is not a kind of service this room knows: choose one in Settings")
        return None


async def _placed(provider: Provider, role: str, allow_outside: bool, resolver, result: Result) -> bool:
    """Where the service is, said; False (with why) when nothing may be sent there."""
    try:
        destination = await asyncio.to_thread(provider.where, resolver)
    except ValueError as e:
        result.lines.append(f"{e}: check the address")
        return False
    result.where = destination.words
    refused = network.refusal(destination, allow_outside)
    if refused:
        result.lines.append(refused + ". Nothing was sent")
        return False
    if provider.needs().get(role, {}).get("key") == "required" and not provider.key:
        result.lines.append(f"{provider.label} needs a key: type it in Settings. Nothing was sent")
        return False
    return True


async def check_speech(notes: NotesConfig, key: Optional[str], resolver=network.resolve, timeout_s: float = CHECK_TIMEOUT_S,
                       recording: Optional[bytes] = None) -> Result:
    result = Result(SPEECH)
    provider = _provider(notes.speech_kind, notes.speech_address, notes.speech_model, key, timeout_s, result)
    if provider is None or not await _placed(provider, SPEECH, notes.allow_outside, resolver, result):
        return result
    wav = recording if recording is not None else await asyncio.to_thread(RECORDING.read_bytes)
    language = None if notes.language in ("", "any") else notes.language
    started = time.monotonic()
    try:
        segments = await provider.transcribe(wav, language)
    except NotesError as e:
        result.lines.append(str(e))
        return result
    seconds = time.monotonic() - started
    words = " ".join(segment.text for segment in segments)
    if not words.strip():
        result.lines.append(f"Answered in {seconds:.1f} s, with no words: check the model's name")
        return result
    result.ok = True
    result.lines.append(f"Answered in {seconds:.1f} s: {_quoted(words)}")
    result.lines.append(f"The recording says: {_quoted(RECORDING_SENTENCE)}")
    timed = segments and all(segment.start_s is not None for segment in segments)
    result.lines.append("With times for each piece of text" if timed else "Without times: the notes would have none")
    return result


async def check_text(notes: NotesConfig, key: Optional[str], resolver=network.resolve, timeout_s: float = CHECK_TIMEOUT_S,
                     code_words: Optional[List[str]] = None, long_timeout_s: Optional[float] = None) -> Result:
    """The short text within `timeout_s`, then the hour-long text within `long_timeout_s` (the language model's time limit in the
    settings when None)."""
    result = Result(TEXT)
    provider = _provider(notes.text_kind, notes.text_address, notes.text_model, key, timeout_s, result)
    if provider is None or not await _placed(provider, TEXT, notes.allow_outside, resolver, result):
        return result
    started = time.monotonic()
    try:
        short = await provider.write(SHORT_INSTRUCTIONS, SHORT_TEXT)
    except NotesError as e:
        result.lines.append(str(e))
        return result
    result.lines.append(f"Answered in {time.monotonic() - started:.1f} s: {_quoted(short.text)}")
    first, last = code_words or [secrets.choice(CODE_WORDS) for _ in range(2)]
    text = long_text(first, last)
    provider.timeout_s = long_timeout_s if long_timeout_s is not None else notes.text_timeout_seconds
    try:
        written = await provider.write(LONG_INSTRUCTIONS, text)
    except NotesError as e:
        if e.kind == "timeout":
            result.lines.append(f"A text as long as an hour's meeting: the model did not answer within {provider.timeout_s:g} seconds, "
                                "the Language model time limit. Notes of a long meeting may not be written in that time: raise the "
                                "limit in Settings, or use a faster server or a smaller model")
        elif e.kind == "context":
            result.lines.append("A text as long as an hour's meeting is longer than the model's context: raise its context length")
        else:
            result.lines.append(f"A text as long as an hour's meeting: {e}")
        return result
    reply = written.text.lower()
    named = first.lower() in reply and last.lower() in reply
    whole = read_whole(written.tokens_read, text)
    counted = f" ({written.tokens_read:,} tokens)" if written.tokens_read is not None else " (the model does not say how many tokens)"
    if whole is False or (whole is None and not named):
        result.lines.append("The model read only the first part of a text as long as an hour's meeting"
                            f"{counted}: raise its context length")
        return result
    if not named:          # it says it read it all: a model that cannot give back two words it was asked for
        result.lines.append(f"The model read the whole of a text as long as an hour's meeting{counted}, but did not give back the "
                            "two code words it was asked for: a model that cannot do that may not write good notes")
        return result
    result.ok = True
    result.lines.append(f"Read a text as long as an hour's meeting whole{counted}")
    return result


async def check(notes: NotesConfig, keys: Dict[str, str], resolver=network.resolve, timeout_s: float = CHECK_TIMEOUT_S) -> Dict[str, Any]:
    """Check both services, one after the other: {"ok", "enabled", "services": [speech, text]}. `keys` is croom.notes.keys.read's."""
    speech = await check_speech(notes, keys.get(SPEECH), resolver, timeout_s)
    text = await check_text(notes, keys.get(TEXT), resolver, timeout_s)
    for result in (speech, text):
        logger.info(f"Meeting notes check: the {TITLES[result.service].lower()} at {result.where or 'no address'}: "
                    f"{'answered' if result.ok else 'did not pass'}")
    return {"ok": speech.ok and text.ok, "enabled": bool(notes.enabled), "services": [speech.as_dict(), text.as_dict()]}
