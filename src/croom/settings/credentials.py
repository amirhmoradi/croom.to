"""
The room's key files from the Settings pages (spec 2026-10-29, section 4): the Google service-account key the calendar reads and the Zoom
SDK keys, uploaded from a laptop, read from a USB stick plugged into the TV Pi, or (Zoom) typed. A room that reads a Microsoft 365 room
mailbox has a third (spec 2026-11-29): the app registration's client secret, typed, or as a file {"client_secret": "..."}; it is kept out
of config.yaml like the others. The meeting notes services' keys (spec 2026-11-30 AI in the room) are kept the same way, typed or as a
file {"speech_key": "...", "text_key": "..."}. A room whose calendar is on a CalDAV server (spec 2026-12-07 CalDAV) has the
password of its account there, typed, or as a file {"password": "..."}. A room that joins Element Call has its Matrix account (spec 2026-12-08 Element
Call), as a file {"homeserver": "...", "user": "...", "password": "..."}: it has a password too, so the upload slot decides the kind.
A room that reports problems to a helpdesk (spec 2026-12-08 report a problem) has the helpdesk's key, typed, or as a file
{"helpdesk_token": "...", "glpi_app_token": "...", "helpdesk_mail_password": "..."}.

The root helper checks a key and saves it under /etc/croom for the room's user only (its save_credential job, which uses `summary` here
for the check); the config's path is then set to it through the ConfigEditor, and the room reads it when the room software restarts.
The pages are told what a key is and when it was saved, never what is in it: `describe` reads the file the config names and answers its
summary ("Key for <client_email>") and its time, or what is wrong with it.

This module is imported by the root helper as well: it stays with the standard library and the room's own constants.
"""

import json
import os
import re
from dataclasses import dataclass
from datetime import datetime
from typing import Any, Dict, Optional

from croom.admin.client import AdminError
from croom.building import keys as mqtt_keys
from croom.meeting import element_call_auth
from croom.meeting.jitsi_auth import problem_with as jitsi_problem
from croom.meeting.teams_auth import problem_with as teams_problem
from croom.meeting.teams_auth import summary as teams_summary
from croom.meeting.zoom_auth import PLACEHOLDER as ZOOM_PLACEHOLDER
from croom.meeting.zoom_auth import S2S_KEYS as ZOOM_S2S_KEYS
from croom.meeting.zoom_auth import SDK_KEYS as ZOOM_SDK_KEYS
from croom.links import jitsi_domain
from croom.notes import keys as notes_keys
from croom.report import keys as helpdesk_keys
from croom.settings.schema import SettingError

MAX_KEY_FILE = 64 * 1024          # a key file is a few KB
MAX_TYPED = 200                   # a typed SDK key or secret
MICROSOFT_SECRET = "client_secret"   # the one value of the Microsoft 365 credentials file (croom.calendar.providers.microsoft reads it)
CALDAV_PASSWORD = "password"         # the one value of the CalDAV credentials file (croom.calendar.providers.caldav reads it)
# CalDAV's and the MQTT broker's key files are both {"password": "..."}: the shape alone cannot tell them apart
PASSWORD_FILE = "a password file (CalDAV or the MQTT broker's)"
# Element Call's room account has a password as well, beside the homeserver and the user that tell it apart
ELEMENT_CALL_ACCOUNT = "an Element Call room account"
MAX_PASSWORD = 1024                  # a typed CalDAV password
# The portal shows a secret's Value once, and beside it its Secret ID, which is the easy one to copy by mistake: an ID is all it is
SECRET_ID = re.compile(r"[0-9a-fA-F]{8}(-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}")
ANY_KEY = ("The key must be a Google service-account key, Zoom credentials, a Microsoft 365 client secret, a Jitsi server key, a Teams "
           "key, the meeting notes services' keys, a CalDAV password, the MQTT broker's password, an Element Call room account or a "
           "helpdesk key")


@dataclass(frozen=True)
class Kind:
    """One kind of key file: its config setting (and that setting's page), and the name the helper saves it as."""
    key: str
    setting: str
    page: str
    file_name: str
    label: str


KINDS: Dict[str, Kind] = {
    "google": Kind("google", "calendar.google_credentials_path", "calendar", "google-service-account.json", "Google service-account key"),
    "zoom": Kind("zoom", "meeting.zoom_credentials_path", "meetings", "zoom-credentials.json", "Zoom SDK keys"),
    "microsoft": Kind("microsoft", "calendar.microsoft_credentials_path", "calendar", "microsoft-credentials.json", "Microsoft 365 client secret"),
    # The key of a Jitsi Meet server that asks for a token (spec 2026-11-29): {"domain", "app_id", "app_secret"} or {"domain", "token"}
    "jitsi": Kind("jitsi", "meeting.jitsi_credentials_path", "meetings", "jitsi-credentials.json", "Jitsi server key"),
    # The organization's Azure Communication Services key, for Teams (spec 2026-11-29 Teams): {"connection_string": "endpoint=...;accesskey=..."}
    "teams": Kind("teams", "meeting.teams_credentials_path", "meetings", "teams-credentials.json", "Teams key"),
    # The meeting notes services' keys (spec 2026-11-30 AI in the room, section 7.4): {"speech_key": "...", "text_key": "..."}
    "notes": Kind("notes", "notes.credentials_path", "ai", "notes-credentials.json", "Meeting notes keys"),
    # The password of the room's account on a CalDAV server (spec 2026-12-07 CalDAV): {"password": "..."}
    "caldav": Kind("caldav", "calendar.caldav_credentials_path", "calendar", "caldav-credentials.json", "CalDAV password"),
    # The MQTT broker's password, for building systems (spec 2026-12-07): {"password": "..."}
    "mqtt": Kind("mqtt", "building.credentials_path", "ai", "mqtt-credentials.json", "MQTT broker password"),
    # The room's Matrix account, for Element Call (spec 2026-12-08 Element Call): {"homeserver", "user", "password"}
    "element_call": Kind("element_call", "meeting.element_call_credentials_path", "meetings", "element-call-credentials.json",
                         "Element Call room account"),
}
# The helpdesk's key, for Report a problem (spec 2026-12-08): {"helpdesk_token", "glpi_app_token"} or {"helpdesk_mail_password"}
KINDS["helpdesk"] = Kind("helpdesk", "helpdesk.credentials_path", "ai", "helpdesk-credentials.json", "Helpdesk key")


class CredentialError(ValueError):
    """A key refused, or a save that could not be finished, in words for the person at the screen. `status` is the HTTP status the room
    page is answered with."""

    def __init__(self, words: str, status: int = 400):
        super().__init__(words)
        self.status = status


# --- what a key file is


def _blank(data: Dict[str, Any], key: str) -> bool:
    value = data.get(key)
    return not isinstance(value, str) or not value.strip() or value.strip().startswith(ZOOM_PLACEHOLDER)


def what_it_is(data: Dict[str, Any]) -> Optional[str]:
    """What a JSON file uploaded as a key looks like, for a refusal that names it."""
    if data.get("type") == "service_account":
        return "a Google service-account key"
    if any(key in data for key in ZOOM_SDK_KEYS + ZOOM_S2S_KEYS):
        return "a Zoom credentials file"
    if "installed" in data or "web" in data:
        return "a Google OAuth client file"
    if MICROSOFT_SECRET in data:
        return "a Microsoft 365 client secret"
    if "domain" in data and any(key in data for key in ("app_id", "app_secret", "token")):
        return "a Jitsi server key"
    if "connection_string" in data or ("endpoint" in data and "access_key" in data):
        return "a Teams key"
    if any(key in data for key in notes_keys.FIELDS):
        return "a meeting notes key file"
    if "homeserver" in data and "user" in data:
        return ELEMENT_CALL_ACCOUNT
    if CALDAV_PASSWORD in data:
        return PASSWORD_FILE
    if any(key in data for key in helpdesk_keys.FIELDS):
        return "a helpdesk key file"
    return None


def _google_summary(data: Dict[str, Any]) -> str:
    if data.get("type") != "service_account":
        what = what_it_is(data)
        if what:
            raise CredentialError(f"This is {what}, not a Google service-account key")
        raise CredentialError('This is not a Google service-account key: it has no "type": "service_account"')
    for key in ("client_email", "private_key"):
        value = data.get(key)
        if not isinstance(value, str) or not value.strip():
            raise CredentialError(f"This Google key has no {key}: download a new key for the service account")
    return f"Key for {data['client_email'].strip()}"


def _zoom_summary(data: Dict[str, Any]) -> str:
    if data.get("type") == "service_account":
        raise CredentialError("This is a Google service-account key, not Zoom credentials")
    if what_it_is(data) == PASSWORD_FILE:
        raise CredentialError(f"This is {PASSWORD_FILE}, not Zoom credentials")
    for key in ZOOM_SDK_KEYS:
        if _blank(data, key):
            raise CredentialError(f"These Zoom credentials have no {key} (or it is still {ZOOM_PLACEHOLDER})")
    present = [key for key in ZOOM_S2S_KEYS if not _blank(data, key)]
    if present and len(present) != len(ZOOM_S2S_KEYS):
        missing = ", ".join(key for key in ZOOM_S2S_KEYS if key not in present)
        raise CredentialError(f"These Zoom credentials have no {missing}: the server-to-server values and room_user go together")
    if present:
        return f"Zoom Meeting SDK keys, joining as {data['room_user'].strip()}"
    return "Zoom Meeting SDK keys"


def _microsoft_secret(value: Any) -> str:
    """A client secret as the room keeps it; CredentialError, in words that never repeat it, when it is not one."""
    text = value.strip() if isinstance(value, str) else ""
    if not text:
        raise CredentialError('This file has no client_secret: a Microsoft 365 credentials file is {"client_secret": "the secret\'s Value"}')
    if len(text) > MAX_TYPED or any(ch.isspace() for ch in text):
        raise CredentialError(f"The client secret is one word of at most {MAX_TYPED} characters, as the app registration shows its Value")
    if SECRET_ID.fullmatch(text):
        raise CredentialError("This is the secret's ID, not the secret: copy the Value shown beside it when the secret was made")
    return text


def _microsoft_summary(data: Dict[str, Any]) -> str:
    what = what_it_is(data)
    if what and what != "a Microsoft 365 client secret":
        raise CredentialError(f"This is {what}, not a Microsoft 365 client secret")
    _microsoft_secret(data.get(MICROSOFT_SECRET))
    return "Client secret"


def _jitsi_summary(data: Dict[str, Any]) -> str:
    what = what_it_is(data)
    if what and what != "a Jitsi server key":
        raise CredentialError(f"This is {what}, not a Jitsi server key")
    problem = jitsi_problem(data)
    if problem:
        raise CredentialError(f"This is not a Jitsi server key: {problem}")
    server = jitsi_domain(data["domain"])
    return f"Token for {server}" if isinstance(data.get("token"), str) and data["token"].strip() else f"Application {data['app_id'].strip()} on {server}"


def _teams_summary(data: Dict[str, Any]) -> str:
    what = what_it_is(data)
    if what and what != "a Teams key":
        raise CredentialError(f"This is {what}, not a Teams key")
    problem = teams_problem(data)
    if problem:
        raise CredentialError(f"This is not a Teams key: {problem}")
    return teams_summary(data)


def _notes_summary(data: Dict[str, Any]) -> str:
    what = what_it_is(data)
    if what and what != "a meeting notes key file":
        raise CredentialError(f"This is {what}, not the meeting notes services' keys")
    problem = notes_keys.problem_with(data)
    if problem:
        raise CredentialError(f"This is not a meeting notes key file: {problem}")
    return notes_keys.summary(data)


def _caldav_password(value: Any) -> str:
    """A CalDAV password as the room keeps it; CredentialError, in words that never repeat it, when it is not one."""
    if not isinstance(value, str) or not value:
        raise CredentialError('This file has no password: a CalDAV credentials file is {"password": "the password"}')
    if len(value) > MAX_PASSWORD or any(ord(ch) < 32 for ch in value):
        raise CredentialError(f"The password is at most {MAX_PASSWORD} characters, with no line breaks")
    return value


def _caldav_summary(data: Dict[str, Any]) -> str:
    what = what_it_is(data)
    if what and what != PASSWORD_FILE:
        raise CredentialError(f"This is {what}, not a CalDAV password")
    _caldav_password(data.get(CALDAV_PASSWORD))
    return "Password"


def _mqtt_summary(data: Dict[str, Any]) -> str:
    what = what_it_is(data)
    if what and what != PASSWORD_FILE:
        raise CredentialError(f"This is {what}, not the MQTT broker's password")
    problem = mqtt_keys.problem_with(data)
    if problem:
        raise CredentialError(f"This is not an MQTT key file: {problem}")
    return mqtt_keys.summary(data)


def _element_call_summary(data: Dict[str, Any]) -> str:
    what = what_it_is(data)
    if what and what != ELEMENT_CALL_ACCOUNT:
        raise CredentialError(f"This is {what}, not an Element Call room account: it needs homeserver, user and password")
    problem = element_call_auth.problem_with(data)
    if problem:
        raise CredentialError(f"This is not an Element Call room account: {problem}")
    return element_call_auth.summary(data)


_SUMMARIES = {"google": _google_summary, "zoom": _zoom_summary, "microsoft": _microsoft_summary, "jitsi": _jitsi_summary,
              "teams": _teams_summary, "notes": _notes_summary, "caldav": _caldav_summary}
_SUMMARIES["mqtt"] = _mqtt_summary
_SUMMARIES["element_call"] = _element_call_summary


def _helpdesk_summary(data: Dict[str, Any]) -> str:
    what = what_it_is(data)
    if what and what != "a helpdesk key file":
        raise CredentialError(f"This is {what}, not a helpdesk key")
    problem = helpdesk_keys.problem_with(data)
    if problem:
        raise CredentialError(f"This is not a helpdesk key file: {problem}")
    return helpdesk_keys.summary(data)


_SUMMARIES["helpdesk"] = _helpdesk_summary


def summary(kind: str, data: Any) -> str:
    """What a key file of `kind` is, in words that hold nothing secret ("Key for room@….iam.gserviceaccount.com"); CredentialError,
    naming what it is instead, when it is not that kind of key."""
    if kind not in KINDS:
        raise CredentialError(ANY_KEY)
    if not isinstance(data, dict):
        raise CredentialError("This is not a JSON file: a key file is the .json file the console downloads")
    return _SUMMARIES[kind](data)


def parse(content: str) -> Dict[str, Any]:
    """A key file's text as its JSON object; CredentialError when it is not one."""
    try:
        data = json.loads(content)
    except ValueError:
        data = None
    if not isinstance(data, dict):
        raise CredentialError("This is not a JSON file: a key file is the .json file the console downloads")
    return data


def typed_zoom(key: Any, secret: Any, current: Optional[Dict[str, Any]] = None) -> str:
    """The Zoom credentials file for an SDK key and secret typed at the page. The server-to-server values of the file the room has now
    (`current`) are kept: typing the SDK keys does not take away the room's own Zoom user."""
    errors = {}
    values = {}
    for name, value, label in (("key", key, "The SDK key"), ("secret", secret, "The SDK secret")):
        text = value.strip() if isinstance(value, str) else ""
        if not text:
            errors[name] = f"{label} can't be blank"
        elif len(text) > MAX_TYPED or any(ch.isspace() for ch in text):
            errors[name] = f"{label} is one word of at most {MAX_TYPED} characters, as the Zoom app's page shows it"
        values[name] = text
    if errors:
        raise SettingError(next(iter(errors.values())), errors)
    data: Dict[str, Any] = {"sdk_client_id": values["key"], "sdk_client_secret": values["secret"]}
    if isinstance(current, dict) and all(not _blank(current, name) for name in ZOOM_S2S_KEYS):
        data.update({name: current[name].strip() for name in ZOOM_S2S_KEYS})
    return json.dumps(data, indent=2) + "\n"


def typed_microsoft(secret: Any) -> str:
    """The Microsoft 365 credentials file for a client secret typed (or pasted) at the page."""
    try:
        text = _microsoft_secret(secret)
    except CredentialError as e:
        words = "The client secret can't be blank" if not (isinstance(secret, str) and secret.strip()) else str(e)
        raise SettingError(words, {"secret": words}) from None
    return json.dumps({MICROSOFT_SECRET: text}, indent=2) + "\n"


def typed_caldav(password: Any) -> str:
    """The CalDAV credentials file for a password typed (or pasted) at the page. It is kept as it was typed: a password's spaces are
    its own."""
    try:
        text = _caldav_password(password)
    except CredentialError as e:
        words = "The password can't be blank" if not (isinstance(password, str) and password) else str(e)
        raise SettingError(words, {"password": words}) from None
    return json.dumps({CALDAV_PASSWORD: text}, indent=2) + "\n"


def read_key(path: str) -> Optional[Dict[str, Any]]:
    """The JSON object in a key file, or None when it can't be read as one (no file, not JSON, too large)."""
    try:
        with open(path, "rb") as f:
            raw = f.read(MAX_KEY_FILE + 1)
    except OSError:
        return None
    if len(raw) > MAX_KEY_FILE:
        return None
    try:
        data = json.loads(raw.decode("utf-8"))
    except (UnicodeDecodeError, ValueError):
        return None
    return data if isinstance(data, dict) else None


def describe(kind: str, path: Any) -> Optional[Dict[str, Any]]:
    """What the key file at `path` is, for the page: {"summary", "saved_at", "path"}, or {"path", "problem"} when it is not a key the
    room can use (the problem in words, for the person to upload it again); None when the config names no file."""
    if not isinstance(path, str) or not path.strip():
        return None
    path = path.strip()
    if not os.path.isabs(path):
        return {"path": path, "problem": f"{path} is not a file's full path: upload the key again"}
    try:
        saved = os.stat(path).st_mtime
    except FileNotFoundError:
        return {"path": path, "problem": f"There is no file at {path}: upload the key again"}
    except OSError as e:
        return {"path": path, "problem": f"{path} can't be read ({e.strerror or e}): upload the key again"}
    data = read_key(path)
    if data is None:
        return {"path": path, "problem": f"{path} can't be read as a key file: upload the key again"}
    try:
        words = summary(kind, data)
    except CredentialError as e:
        return {"path": path, "problem": f"{e}: upload the key again"}
    return {"summary": words, "saved_at": datetime.fromtimestamp(saved).astimezone().isoformat(timespec="seconds"), "path": path}


# --- the pages' way to the helper


class Credentials:
    """The Settings pages' key files. `editor` is the ConfigEditor (the config's path to a key is set through it), `admin` the root
    helper's client: its AdminUnavailable passes through for the caller to answer "Not available on this device"."""

    def __init__(self, editor, admin):
        self._editor = editor
        self._admin = admin

    @staticmethod
    def kind(key: str) -> Kind:
        """The kind named `key`; KeyError when there is no such kind."""
        return KINDS[key]

    def _path_of(self, kind: Kind) -> Any:
        return self._editor.values(kind.page).get(kind.setting)

    def status(self) -> Dict[str, Optional[Dict[str, Any]]]:
        """{"google": what its file is, or None, "zoom": …, "microsoft": …, "jitsi": …}: never what is in them. SettingError when the
        config can't be read."""
        return {key: describe(key, self._path_of(kind)) for key, kind in KINDS.items()}

    async def usb_files(self) -> Dict[str, Any]:
        answer = await self._admin.call("usb_files")
        return {"files": answer.get("files") or []}

    async def save(self, key: str, content: str) -> Dict[str, Any]:
        """Hand a key file's text to the helper, which checks and saves it; then point the config at it. The answer says what was
        saved ({"summary", "saved_at", "path"}) and that it applies after a restart. The helper's refusal passes through (AdminError)."""
        kind = self.kind(key)
        answer = await self._admin.call("save_credential", kind=key, content=content)
        path = str(answer.get("path") or "")
        try:
            await self._editor.save(kind.page, {kind.setting: path})
        except (SettingError, AdminError) as e:
            raise CredentialError(f"The key is saved, but the room's settings could not be pointed at it: {e}", 409) from e
        self._editor.note_restart()   # a new key in the same file is read at the next start as well
        saved = describe(key, path) or {}
        return {
            "kind": key,
            "summary": saved.get("summary") or answer.get("summary") or "",
            "saved_at": saved.get("saved_at") or datetime.now().astimezone().isoformat(timespec="seconds"),
            "path": path,
            "restart": True,
            "pending_restart": self._editor.pending_restart,
        }

    async def save_from_usb(self, key: str, path: Any) -> Dict[str, Any]:
        """The key file at `path` on a USB stick (one usb_files listed): read by the helper, then saved as an upload is."""
        self.kind(key)
        if not isinstance(path, str) or not path:
            raise CredentialError("Choose a key file on the USB stick")
        answer = await self._admin.call("read_usb_file", path=path)
        return await self.save(key, str(answer.get("content") or ""))

    async def save_typed_zoom(self, key: Any, secret: Any) -> Dict[str, Any]:
        """The Zoom SDK key and secret typed at the page, saved as the Zoom credentials file (keeping the room's own Zoom user)."""
        path = self._path_of(KINDS["zoom"])
        current = read_key(path.strip()) if isinstance(path, str) and os.path.isabs(path.strip()) else None
        return await self.save("zoom", typed_zoom(key, secret, current))

    async def save_typed_microsoft(self, secret: Any) -> Dict[str, Any]:
        """The app registration's client secret typed at the page, saved as the Microsoft 365 credentials file."""
        return await self.save("microsoft", typed_microsoft(secret))

    async def save_typed_caldav(self, password: Any) -> Dict[str, Any]:
        """The password of the room's account on its CalDAV server, typed at the page, saved as the CalDAV credentials file."""
        return await self.save("caldav", typed_caldav(password))

    async def save_typed_mqtt(self, password: Any) -> Dict[str, Any]:
        """The MQTT broker's password typed at the page (spec 2026-12-07 building systems), saved as its key file."""
        try:
            content = mqtt_keys.typed(password)
        except ValueError as e:
            raise SettingError(str(e), {"password": str(e)}) from None
        return await self.save("mqtt", content)

    async def save_typed_helpdesk(self, token: Any, app_token: Any, mail_password: Any) -> Dict[str, Any]:
        """The helpdesk's key typed at the page (spec 2026-12-08 report a problem), saved as its key file; a field left blank keeps
        what the room has for it."""
        path = self._path_of(KINDS["helpdesk"])
        current = read_key(path.strip()) if isinstance(path, str) and os.path.isabs(path.strip()) else None
        try:
            content = helpdesk_keys.typed(token, app_token, mail_password, current)
        except ValueError as e:
            raise SettingError(str(e), {"token": str(e)}) from None
        return await self.save("helpdesk", content)

    async def save_typed_notes(self, speech: Any, text: Any, password: Any = None, secret: Any = None) -> Dict[str, Any]:
        """The meeting notes services' keys, the mail relay's password (phase 4) and the notes destination's secret (2026-12-08), typed
        at the page, saved as their key file; a field left blank keeps what the room has for it."""
        path = self._path_of(KINDS["notes"])
        current = read_key(path.strip()) if isinstance(path, str) and os.path.isabs(path.strip()) else None
        try:
            content = notes_keys.typed(speech, text, current, password, secret)
        except notes_keys.KeyProblem as e:
            raise SettingError(str(e), {e.field: str(e)}) from None
        return await self.save("notes", content)
