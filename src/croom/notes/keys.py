"""
The key file of the meeting notes services (spec 2026-11-30 AI in the room, section 7.4): /etc/croom/notes-credentials.json, mode
600, the room's user's, saved by the root helper from Settings (typed, Upload or From USB stick), as the room's other keys are. It
holds one key for each service that asks for one:

    {"speech_key": "...", "text_key": "...", "mail_password": "...", "send_secret": "..."}

Any may be left out: a server on the organization's network may need none. Phase 4: mail_password is the mail relay's password, for
the notes mailed to the booking's organizer (croom.notes.mail); unlike a key, it may hold a space. 2026-12-08: send_secret is the notes
destination's password or secret (croom.notes.destination: a folder's password or app password, a webhook's whsec_ secret), held to
the same rules as the mail relay's password. The key is never in config.yaml, never logged and
never read back to a page, which is told only that there is one, for which service, and since when. It is not encrypted on the disk:
whoever has the card has it, as SECURITY.md says of the others.

Standard library only: the root helper imports this module to check a key before it saves it.
"""

import json
from typing import Any, Dict, Optional

SPEECH_KEY = "speech_key"
TEXT_KEY = "text_key"
MAIL_PASSWORD = "mail_password"
SEND_SECRET = "send_secret"
KEYS = (SPEECH_KEY, TEXT_KEY)
FIELDS = (SPEECH_KEY, TEXT_KEY, MAIL_PASSWORD, SEND_SECRET)
PLACEHOLDER = "REPLACE_WITH_"
MAX_KEY = 512                    # a provider's key is one word of a few hundred characters at most
MAX_FILE = 64 * 1024
NO_KEY = ('it holds no key: a meeting notes key file is {"speech_key": "the speech service\'s key", '
          '"text_key": "the language model\'s key", "mail_password": "the mail relay\'s password", '
          '"send_secret": "the notes destination\'s password or secret"}, any of them alone')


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


def _password(value: Any) -> str:
    """The mail relay's password as the file has it: "" for none (blank, or the example file's placeholder); spaces inside are kept."""
    text = value if isinstance(value, str) else ""
    return "" if not text.strip() or text.strip().startswith(PLACEHOLDER) else text


def _bad_password(text: str) -> bool:
    return len(text) > MAX_KEY or any(ord(ch) < 32 or ord(ch) == 127 for ch in text)


def problem_with(data: Dict[str, Any]) -> Optional[str]:
    """What is wrong with a key file's content, in one sentence that repeats nothing secret; None when it is a key file."""
    keys = {name: _key(data.get(name)) for name in KEYS}
    passwords = {name: _password(data.get(name)) for name in (MAIL_PASSWORD, SEND_SECRET)}
    if not any(keys.values()) and not any(passwords.values()):
        return NO_KEY
    for name, text in keys.items():
        if text and _bad(text):
            return f"its {name} is not one word of at most {MAX_KEY} characters"
    for name, text in passwords.items():
        if text and _bad_password(text):
            return f"its {name} is not one line of at most {MAX_KEY} characters"
    return None


def summary(data: Dict[str, Any]) -> str:
    """What Settings says of a good key file: which services it holds a key for, never a key."""
    has_speech, has_text = (bool(_key(data.get(name))) for name in KEYS)
    has_password = bool(_password(data.get(MAIL_PASSWORD)))
    has_secret = bool(_password(data.get(SEND_SECRET)))
    secret = ", and the notes destination's password or secret" if has_secret else ""
    if has_speech and has_text:
        words = "Keys for the speech service and the language model"
    elif has_speech or has_text:
        words = "Key for the speech service" if has_speech else "Key for the language model"
    elif has_password:
        return "Password of the mail relay" + secret
    else:
        return "Password or secret of the notes destination"
    return words + (", and the mail relay's password" if has_password else "") + secret


def typed(speech: Any, text: Any, current: Optional[Dict[str, Any]] = None, password: Any = None, secret: Any = None) -> str:
    """The key file for keys typed at the page. A field left blank keeps the key the room has for that service (`current`, the file
    it has now), and the mail relay's password and the notes destination's secret likewise; KeyProblem when a typed key is not one, or
    when there would be no key at all."""
    keys: Dict[str, str] = {}
    for name, value, label in ((SPEECH_KEY, speech, "The speech service's key"), (TEXT_KEY, text, "The language model's key")):
        typed_now = _key(value)
        if typed_now and _bad(typed_now):
            raise KeyProblem(f"{label} is one word of at most {MAX_KEY} characters, as the provider shows it", name)
        kept = _key((current or {}).get(name)) if isinstance(current, dict) else ""
        if typed_now or kept:
            keys[name] = typed_now or kept
    for name, value, label in ((MAIL_PASSWORD, password, "The mail relay's password"),
                               (SEND_SECRET, secret, "The notes destination's password or secret")):
        typed_now = _password(value)
        if typed_now and _bad_password(typed_now):
            raise KeyProblem(f"{label} is one line of at most {MAX_KEY} characters", name)
        kept = _password((current or {}).get(name)) if isinstance(current, dict) else ""
        if typed_now or kept:
            keys[name] = typed_now or kept
    if not keys:
        raise KeyProblem("Type the speech service's key, the language model's key, or both", SPEECH_KEY)
    return json.dumps(keys, indent=2) + "\n"


def read(path: str) -> Dict[str, str]:
    """The keys in the file at `path`, by service ("speech", "text", "mail" for the relay's password, "send" for the notes destination's
    password or secret): an empty mapping when the config names no file, or the file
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
    found = {role: _key(data.get(name)) for role, name in (("speech", SPEECH_KEY), ("text", TEXT_KEY)) if _key(data.get(name))}
    if _password(data.get(MAIL_PASSWORD)):
        found["mail"] = _password(data.get(MAIL_PASSWORD))
    if _password(data.get(SEND_SECRET)):
        found["send"] = _password(data.get(SEND_SECRET))
    return found
