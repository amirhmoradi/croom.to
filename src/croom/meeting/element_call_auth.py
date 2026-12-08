"""
The room's Matrix account for Element Call (spec 2026-12-08 Element Call, decision 5, way (b)): /etc/croom/element-call-credentials.json,
mode 600, the room's user's, saved by the root helper from Settings (Upload or From USB stick) as the room's other keys are:

    {"homeserver": "matrix.example.org", "user": "@room-4:example.org", "password": "..."}

`homeserver` is the host of the homeserver the account is on, as the call server's config.json names it (its base_url's host, with the
port when it has one). The room types `user` and `password` into Element Call's own sign-in page, on a call server whose config.json
names that homeserver and on no other; the password is never in config.yaml, a URL, a log line or an error, and never read back to a
page, which is told only the account's name and since when it is saved. It is not encrypted on the disk: whoever has the card has it,
as SECURITY.md says of the others.

Standard library only (and the room's links module): the root helper imports this module to check the file before it saves it.
"""

import json
import re
from typing import Any, Dict, Optional

from croom.links import jitsi_domain

FIELDS = ("homeserver", "user", "password")
PLACEHOLDER = "REPLACE"
MAX_PASSWORD = 1024
# A Matrix user ID: @, the local part, a colon and the homeserver's name (the spec's own grammar is looser in old IDs; Element Call's
# sign-in page takes the whole ID)
USER_ID = re.compile(r"^@[^:\s]{1,255}:[A-Za-z0-9.\-\[\]:]{1,255}$")
SHAPE = '{"homeserver": "matrix.example.org", "user": "@room:example.org", "password": "the account\'s password"}'


def _text(data: Dict[str, Any], key: str) -> str:
    value = data.get(key) if isinstance(data, dict) else None
    if not isinstance(value, str) or not value.strip() or value.strip().startswith(PLACEHOLDER):
        return ""
    return value


def problem_with(data: Dict[str, Any]) -> Optional[str]:
    """What is wrong with a key file's content, in one sentence that never repeats the password; None when it is one."""
    missing = [key for key in FIELDS if not _text(data, key)]
    if missing:
        return f"it has no {', '.join(missing)}: an Element Call room account file is {SHAPE}"
    if not jitsi_domain(data["homeserver"]):
        return "its homeserver is not a server's name: the host of the homeserver, such as matrix.example.org"
    if not USER_ID.match(data["user"].strip()):
        return "its user is not a Matrix user ID such as @room:example.org"
    password = data["password"]
    if len(password) > MAX_PASSWORD or any(ord(ch) < 32 or ord(ch) == 127 for ch in password):
        return f"its password is not one line of at most {MAX_PASSWORD} characters"
    return None


def summary(data: Dict[str, Any]) -> str:
    """What Settings says of a good key file: the account and its homeserver, never the password."""
    return f"Room account {data['user'].strip()} on {jitsi_domain(data['homeserver'])}"


def read_account(path: str) -> Optional[Dict[str, str]]:
    """The account in the key file at `path`: {"homeserver" (as the room compares hosts), "user", "password"}; None when there is no
    file, it cannot be read, or it is not a room account."""
    if not path:
        return None
    try:
        with open(path, "rb") as f:
            raw = f.read(64 * 1024 + 1)
        data = json.loads(raw.decode("utf-8")) if len(raw) <= 64 * 1024 else None
    except (OSError, UnicodeDecodeError, ValueError):
        return None
    if not isinstance(data, dict) or problem_with(data):
        return None
    return {"homeserver": jitsi_domain(data["homeserver"]), "user": data["user"].strip(), "password": data["password"]}
