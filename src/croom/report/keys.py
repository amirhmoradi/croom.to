"""
The helpdesk's key (spec 2026-12-08 report a problem, section 3.5): /etc/croom/helpdesk-credentials.json, mode 600, the room's user's
(the room's software reads it to send a report), saved by the root helper from Settings (typed, Upload or From USB stick) as the room's
other keys are:

    {"helpdesk_token": "...", "glpi_app_token": "..."}     GLPI's remote access key, and the App-Token when its API client has one
    {"helpdesk_token": "..."}                              Zammad's token, or the webhook's bearer token
    {"helpdesk_mail_password": "..."}                      the mail relay's password

Names of their own, so that the file is not taken for another kind's (CalDAV's and the MQTT broker's are both {"password"}). It is
never in config.yaml, never logged and never read back to a page, which is told only what it holds and since when. It is not encrypted
on the disk: whoever has the card has it, as SECURITY.md says of the others.

Standard library only: the root helper imports this module to check the file before it saves it.
"""

import json
from typing import Any, Dict, Optional

TOKEN = "helpdesk_token"
APP_TOKEN = "glpi_app_token"
MAIL_PASSWORD = "helpdesk_mail_password"
FIELDS = (TOKEN, APP_TOKEN, MAIL_PASSWORD)
PLACEHOLDER = "REPLACE_WITH_"
MAX_VALUE = 512
MAX_FILE = 64 * 1024
NOTHING = ('it holds nothing: a helpdesk key file is {"helpdesk_token": "..."} (with "glpi_app_token" beside it when GLPI needs one), '
           'or {"helpdesk_mail_password": "..."}')


def _value(data: Any, name: str) -> str:
    text = data.get(name) if isinstance(data, dict) else None
    if not isinstance(text, str) or not text.strip() or text.strip().startswith(PLACEHOLDER):
        return ""
    return text.strip() if name != MAIL_PASSWORD else text      # a password's spaces are its own


def _bad(text: str) -> bool:
    return len(text) > MAX_VALUE or any(ord(ch) < 32 or ord(ch) == 127 for ch in text)


def problem_with(data: Dict[str, Any]) -> Optional[str]:
    """What is wrong with a key file's content, in one sentence that repeats nothing secret; None when it is one."""
    values = {name: _value(data, name) for name in FIELDS}
    if not any(values.values()):
        return NOTHING
    if values[APP_TOKEN] and not values[TOKEN]:
        return "it has a glpi_app_token and no helpdesk_token: GLPI needs the remote access key of the rooms' account as well"
    for name, value in values.items():
        if value and (_bad(value) or (name != MAIL_PASSWORD and any(ch.isspace() for ch in value))):
            return f"its {name} is not one line of at most {MAX_VALUE} characters" + ("" if name == MAIL_PASSWORD else " with no spaces")
    return None


def summary(data: Dict[str, Any]) -> str:
    """What Settings says of a good key file: what it holds, never a value."""
    parts = []
    if _value(data, TOKEN):
        parts.append("a token" + (" and GLPI's App-Token" if _value(data, APP_TOKEN) else ""))
    if _value(data, MAIL_PASSWORD):
        parts.append("the mail relay's password")
    return "Helpdesk key: " + " and ".join(parts)


def typed(token: Any, app_token: Any, mail_password: Any, current: Optional[Dict[str, Any]] = None) -> str:
    """The key file for what was typed at the page; a field left blank keeps what the room has for it (`current`). ValueError, in
    words that never repeat a value, when the result is not a key file."""
    data: Dict[str, str] = {}
    for name in FIELDS:
        kept = _value(current, name) if isinstance(current, dict) else ""
        if kept:
            data[name] = kept
    for name, value in ((TOKEN, token), (APP_TOKEN, app_token), (MAIL_PASSWORD, mail_password)):
        if isinstance(value, str) and value.strip():
            data[name] = value if name == MAIL_PASSWORD else value.strip()
    if not data:
        raise ValueError("Type the helpdesk's token or the mail relay's password")
    problem = problem_with(data)
    if problem:
        raise ValueError(problem[0].upper() + problem[1:])
    return json.dumps(data, indent=2) + "\n"


def read(path: str) -> Dict[str, str]:
    """{"token", "app_token", "mail_password"} from the key file at `path`, each "" when it has none, all "" when the file cannot be
    read or is not a key file."""
    empty = {"token": "", "app_token": "", "mail_password": ""}
    if not path:
        return empty
    try:
        with open(path, "rb") as f:
            raw = f.read(MAX_FILE + 1)
        data = json.loads(raw.decode("utf-8")) if len(raw) <= MAX_FILE else None
    except (OSError, UnicodeDecodeError, ValueError):
        return empty
    if not isinstance(data, dict) or problem_with(data):
        return empty
    return {"token": _value(data, TOKEN), "app_token": _value(data, APP_TOKEN), "mail_password": _value(data, MAIL_PASSWORD)}
