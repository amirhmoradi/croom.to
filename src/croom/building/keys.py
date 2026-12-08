"""
The MQTT broker's password (spec 2026-12-07 building systems, decision 7): /etc/croom/mqtt-credentials.json, mode 600, the room's
user's, saved by the root helper from Settings (typed, Upload or From USB stick) as the room's other keys are:

    {"password": "..."}

It is never in config.yaml, never logged and never read back to a page, which is told only that there is one and since when. It is not
encrypted on the disk: whoever has the card has it, as SECURITY.md says of the others.

Standard library only: the root helper imports this module to check the file before it saves it.
"""

import json
from typing import Any, Dict, Optional

PASSWORD = "password"
FIELDS = (PASSWORD,)
PLACEHOLDER = "REPLACE_WITH_"
MAX_PASSWORD = 512
NO_PASSWORD = 'it holds no password: an MQTT key file is {"password": "the broker\'s password for the room"}'


def password_of(data: Any) -> str:
    """The password a key file holds: "" for none (blank, or the example file's placeholder); spaces inside are kept."""
    text = data.get(PASSWORD) if isinstance(data, dict) else None
    if not isinstance(text, str) or not text.strip() or text.strip().startswith(PLACEHOLDER):
        return ""
    return text


def _bad(text: str) -> bool:
    return len(text) > MAX_PASSWORD or any(ord(ch) < 32 or ord(ch) == 127 for ch in text)


def problem_with(data: Dict[str, Any]) -> Optional[str]:
    """What is wrong with a key file's content, in one sentence that repeats nothing secret; None when it is one."""
    password = password_of(data)
    if not password:
        return NO_PASSWORD
    if _bad(password):
        return f"its password is not one line of at most {MAX_PASSWORD} characters"
    return None


def summary(data: Dict[str, Any]) -> str:
    """What Settings says of a good key file: never the password."""
    return "Password for the MQTT broker"


def typed(password: Any) -> str:
    """The key file for a password typed at the page; ValueError, in words that never repeat it, when it is not one."""
    text = password if isinstance(password, str) else ""
    if not text.strip():
        raise ValueError("The password can't be blank")
    if _bad(text):
        raise ValueError(f"The password is one line of at most {MAX_PASSWORD} characters")
    return json.dumps({PASSWORD: text}, indent=2) + "\n"


def read_password(path: str) -> str:
    """The password in the key file at `path`, or "" when there is none, or the file cannot be read."""
    if not path:
        return ""
    try:
        with open(path, "rb") as f:
            raw = f.read(64 * 1024 + 1)
        data = json.loads(raw.decode("utf-8")) if len(raw) <= 64 * 1024 else None
    except (OSError, UnicodeDecodeError, ValueError):
        return ""
    password = password_of(data)
    return "" if problem_with(data or {}) else password
