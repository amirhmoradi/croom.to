"""
The Matrix sessions of the room's Element Call account that the room could not sign out yet (task T-014, after spec 2026-12-08 Element
Call, section 11): a call server or the homeserver could not be reached, at the end of a meeting or when the room software started after
a crash or a power cut. Each is taken out of the TV browser's storage and kept here, in the room's data folder, until the homeserver
ends it; the room tries again when it starts and before each Element Call join. Settings › Check › Element Call says what is waiting.

    <data folder>/element-call-sign-out.json, mode 600, the room's user's:
    {"sessions": [{"homeserver": "matrix.example.org", "user_id": "@room:example.org", "device_id": "ABCDEF",
                   "access_token": "...", "since": "2026-12-08T09:15:00+00:00", "reason": "the homeserver could not be reached",
                   "password": ""}]}

A guest's session (spec section 13, task T-015) also keeps the random password Element Call's page gave the guest (`password`, empty
for the room's own account), so that the room deactivates the guest's account when the homeserver answers.

The token and the password are written here and nowhere else: never in a log line, an error or an answer to a page (`waiting` gives
everything but them, and says whether a session is a guest's).
Standard library only.
"""

import json
import os
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

FILE_NAME = "element-call-sign-out.json"
MAX_BYTES = 256 * 1024
MAX_SESSIONS = 32          # a homeserver down for weeks while the room joins every hour still fits
FIELDS = ("homeserver", "user_id", "device_id", "access_token", "since", "reason", "password")


def path_in(data_dir: Any) -> str:
    return str(Path(data_dir) / FILE_NAME)


def read(path: str) -> List[Dict[str, str]]:
    """The sessions kept at `path`, oldest first; none when there is no file or it cannot be read."""
    if not path:
        return []
    try:
        with open(path, "rb") as f:
            raw = f.read(MAX_BYTES + 1)
        data = json.loads(raw.decode("utf-8")) if len(raw) <= MAX_BYTES else None
    except (OSError, UnicodeDecodeError, ValueError):
        return []
    sessions = data.get("sessions") if isinstance(data, dict) else None
    if not isinstance(sessions, list):
        return []
    kept = []
    for entry in sessions:
        if (isinstance(entry, dict) and isinstance(entry.get("access_token"), str) and entry["access_token"]
                and isinstance(entry.get("homeserver"), str) and entry["homeserver"]):
            kept.append({key: str(entry.get(key) or "") for key in FIELDS})
    return kept


def write(path: str, sessions: List[Dict[str, str]]) -> None:
    """The sessions written to `path` (mode 600 from its first byte, replaced at once); the file removed when there are none."""
    if not sessions:
        try:
            os.unlink(path)
        except FileNotFoundError:
            pass
        return
    folder = os.path.dirname(path) or "."
    os.makedirs(folder, exist_ok=True)
    fd, temporary = tempfile.mkstemp(prefix=".element-call-sign-out-", dir=folder)   # mkstemp makes it 600
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            json.dump({"sessions": sessions[-MAX_SESSIONS:]}, f)
        os.chmod(temporary, 0o600)
        os.replace(temporary, path)
    except BaseException:
        try:
            os.unlink(temporary)
        except OSError:
            pass
        raise


def entry(homeserver: str, session: Dict[str, Any], reason: str, now: Optional[datetime] = None) -> Dict[str, str]:
    """A session read from Element Call's storage ({user_id, device_id, access_token, and a guest's password}), as it is kept."""
    return {"homeserver": homeserver, "user_id": str(session.get("user_id") or ""), "device_id": str(session.get("device_id") or ""),
            "access_token": str(session.get("access_token") or ""),
            "since": (now or datetime.now(timezone.utc)).isoformat(timespec="seconds"), "reason": reason,
            "password": str(session.get("password") or "")}


def waiting(path: str) -> List[Dict[str, str]]:
    """What may be said of the kept sessions: everything but the token and the password, and whether each is a guest's."""
    return [dict({key: value for key, value in kept.items() if key not in ("access_token", "password")},
                 guest="yes" if kept["password"] else "") for kept in read(path)]
