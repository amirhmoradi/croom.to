"""
The key file of the meeting notes services (spec 2026-11-30 AI in the room, section 7.4): /etc/croom/notes-credentials.json, mode
600, the room's user's, saved by the root helper from Settings (typed, Upload or From USB stick), as the room's other keys are. It
holds one key for each service that asks for one:

    {"speech_key": "...", "text_key": "..."}

Either may be left out: a server on the organization's network may need none. The key is never in config.yaml, never logged and
never read back to a page, which is told only that there is one, for which service, and since when. It is not encrypted on the disk:
whoever has the card has it, as SECURITY.md says of the others.

Standard library only: the root helper imports this module to check a key before it saves it.
"""

import json
from typing import Any, Dict, Optional

SPEECH_KEY = "speech_key"
TEXT_KEY = "text_key"
FIELDS = (SPEECH_KEY, TEXT_KEY)
PLACEHOLDER = "REPLACE_WITH_"
MAX_KEY = 512                    # a provider's key is one word of a few hundred characters at most
MAX_FILE = 64 * 1024
NO_KEY = ('it holds no key: a meeting notes key file is {"speech_key": "the speech service\'s key", '
          '"text_key": "the language model\'s key"}, either of them alone')


class KeyProblem(ValueError):
    """A typed key that is not one, in words that never repeat it; `field` is the key it is about."""

    def __init__(self, words: str, field: str):
        super().__init__(words)
        self.field = field


def _key(value: Any) -> str:
    """A key as the file has it: "" for none, and for the example file's placeholder (deploy/rooms/notes-credentials.example.json)."""
    text = value.strip() if isinstance(value, str) else ""
    return "" if text.startswith(PLACEHOLDER) else text


def _bad(text: str) -> bool:
    return len(text) > MAX_KEY or any(ch.isspace() or ord(ch) < 32 for ch in text)


def problem_with(data: Dict[str, Any]) -> Optional[str]:
    """What is wrong with a key file's content, in one sentence that repeats nothing secret; None when it is a key file."""
    keys = {name: _key(data.get(name)) for name in FIELDS}
    if not any(keys.values()):
        return NO_KEY
    for name, text in keys.items():
        if text and _bad(text):
            return f"its {name} is not one word of at most {MAX_KEY} characters"
    return None


def summary(data: Dict[str, Any]) -> str:
    """What Settings says of a good key file: which services it holds a key for, never a key."""
    has_speech, has_text = (bool(_key(data.get(name))) for name in FIELDS)
    if has_speech and has_text:
        return "Keys for the speech service and the language model"
    return "Key for the speech service" if has_speech else "Key for the language model"


def typed(speech: Any, text: Any, current: Optional[Dict[str, Any]] = None) -> str:
    """The key file for keys typed at the page. A field left blank keeps the key the room has for that service (`current`, the file
    it has now); KeyProblem when a typed key is not one, or when there would be no key at all."""
    keys: Dict[str, str] = {}
    for name, value, label in ((SPEECH_KEY, speech, "The speech service's key"), (TEXT_KEY, text, "The language model's key")):
        typed_now = _key(value)
        if typed_now and _bad(typed_now):
            raise KeyProblem(f"{label} is one word of at most {MAX_KEY} characters, as the provider shows it", name)
        kept = _key((current or {}).get(name)) if isinstance(current, dict) else ""
        if typed_now or kept:
            keys[name] = typed_now or kept
    if not keys:
        raise KeyProblem("Type the speech service's key, the language model's key, or both", SPEECH_KEY)
    return json.dumps(keys, indent=2) + "\n"


def read(path: str) -> Dict[str, str]:
    """The keys in the file at `path`, by service ("speech", "text"): an empty mapping when the config names no file, or the file
    cannot be read or is not a key file. What is wrong with it is Settings' to say (croom.settings.credentials.describe)."""
    if not isinstance(path, str) or not path.strip():
        return {}
    try:
        with open(path.strip(), "rb") as f:
            raw = f.read(MAX_FILE + 1)
        data = json.loads(raw.decode("utf-8")) if len(raw) <= MAX_FILE else None
    except (OSError, UnicodeDecodeError, ValueError):
        return {}
    if not isinstance(data, dict) or problem_with(data):
        return {}
    return {role: _key(data.get(name)) for role, name in (("speech", SPEECH_KEY), ("text", TEXT_KEY)) if _key(data.get(name))}
