"""
The one small interface of the meeting notes providers (spec 2026-11-30 AI in the room, section 7.3).

Nothing of any one vendor's: plain text in, plain text out, no tools, no caching, no structured output, no setting of how a model
thinks. The organization types the address and the model's name; the room ships neither. A provider is made for one service (an
address, a model, a key) and answers `transcribe`, `write`, or both.

A failure is a NotesError in words for the person in Settings, never with what a server sent back: a server's answer can repeat
part of a key, and the words go to a page.
"""

from dataclasses import dataclass
from typing import Any, Dict, List, Optional

from croom.notes.network import Destination, Resolver, resolve, where

DEFAULT_TIMEOUT_S = 180.0


@dataclass(frozen=True)
class Segment:
    """A piece of text from the speech service, with its times in the recording when the service gives them."""
    text: str
    start_s: Optional[float] = None
    end_s: Optional[float] = None


@dataclass(frozen=True)
class Written:
    """What the language model wrote, and how many tokens it says it read (None when it does not say)."""
    text: str
    tokens_read: Optional[int]


class NotesError(Exception):
    """A provider's failure, in words. `kind` is one of: key (the key was refused or is missing), busy (429: too many requests, or no
    credit), timeout, unreachable, missing (no such address or model), refusal (the model declined), cut (the reply stopped at the
    length limit), context (the text is longer than the model's context), answer (the reply could not be read), refused (any other
    status), library (Anthropic's package is missing)."""

    def __init__(self, words: str, kind: str = "answer"):
        super().__init__(words)
        self.kind = kind


def status_error(status: int) -> NotesError:
    """The words for an HTTP status that is not a success."""
    if status in (401, 403):
        return NotesError(f"The service refused the room's key ({status}): check the key in Settings", "key")
    if status == 404:
        return NotesError("The service has no such address or model (404): check the address and the model's name", "missing")
    if status == 429:
        return NotesError("The service answered that there are too many requests, or no credit left (429): try again later", "busy")
    if status >= 500:
        return NotesError(f"The service had a problem of its own ({status}): try again later", "refused")
    return NotesError(f"The service refused the request ({status}): check the address and the model's name", "refused")


def timeout_error(seconds: float) -> NotesError:
    return NotesError(f"The service did not answer within {seconds:g} seconds", "timeout")


def unreachable_error() -> NotesError:
    return NotesError("The service could not be reached: check the address, and that the server is running", "unreachable")


class Provider:
    """One service, as the config names it: `address` (what the room adds its paths to), `model` (the model's name), `key` (the
    service's key, or None) and the time a request is given."""

    name = ""
    label = ""

    def __init__(self, address: str, model: str, key: Optional[str] = None, timeout_s: float = DEFAULT_TIMEOUT_S):
        self.address = (address or "").strip()
        self.model = (model or "").strip()
        self.key = key or None
        self.timeout_s = timeout_s

    def needs(self) -> Dict[str, Dict[str, str]]:
        """Which of address, key and model it asks for, for speech and for text: {"speech": {"address": "required", "model":
        "required", "key": "optional"}, "text": {...}}; a sentence it does not answer is not in it."""
        raise NotImplementedError

    def where(self, resolver: Resolver = resolve) -> Destination:
        """The host it sends to, and "on this network" or "outside this network". Resolves a name: call it in a thread."""
        return where(self.address, resolver)

    async def transcribe(self, wav: bytes, language: Optional[str]) -> List[Segment]:
        """The words in a WAV recording (16 kHz, one channel), in pieces with their times when the service gives them; `language`
        is the meeting's (en, fr, ...) or None for any. Raises NotesError."""
        raise NotesError(f"{self.label} has no speech service", "missing")

    async def write(self, instructions: str, text: str) -> Written:
        """What the model writes from `instructions` and `text`. Raises NotesError, and for a refusal or a reply that stopped at the
        length limit too: those are failures, never notes."""
        raise NotesError(f"{self.label} has no language model", "missing")


def number(value: Any) -> Optional[int]:
    """A count from a JSON answer: a whole number of zero or more, or None."""
    return value if isinstance(value, int) and not isinstance(value, bool) and value >= 0 else None
