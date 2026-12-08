"""
The report (spec 2026-12-08 report a problem, section 3.4): built field by field by `build`, from the state the room page and Settings
already draw from, which the control service gathers into `Facts`. Nothing else goes in: every field below is copied by name, and a
block the room keeps (the meeting's, the TV's, a device's card) is never passed on whole.

What is never in it: a picture from the camera or the door sign, a frame of the TV, a sound or a recording, the meeting notes or a
transcript; a meeting's title, link, id, passcode, participants, chat or dialog; a booking's title or organizer; the people counted in
the room; a device's token, address or network; a key or a key file's content; the Settings PIN; the room's config beyond the fields
below; any line of the room's log (its link and its titles cannot be cleaned out by patterns: the ticket says where to read it).

The problems the room has noted are a handful of short fields, mostly Croom's own sentences, that the room's own pages already show.
Before they go in (section 3.4.1): anything that reads as a link becomes <link>, an email address <address>, the titles and organizers
of today's bookings are taken out wherever they appear, line breaks become spaces, and each is cut to 300 characters.

The words of the report are English in every room (decided by the owner on 2026-12-08), so that one helpdesk rule matches every room;
the person's note is as they typed it. The JSON (`version` 1) is the same for GLPI, Zammad, the mail and the webhook.
"""

import re
from dataclasses import dataclass, field
from datetime import datetime
from typing import Any, Dict, List, Optional, Sequence, Tuple

VERSION = 1
NOTE_MAX = 500
PROBLEM_MAX = 300
PROBLEMS_MAX = 10
NAME_MAX = 120

# What is wrong, as the table offers it, and as the ticket names it (English in every room)
CATEGORIES: Dict[str, Tuple[str, str]] = {
    "sound": ("Sound", "Sound"),
    "camera": ("Camera", "Camera"),
    "tv": ("TV", "TV"),
    "call": ("Joining or in a call", "Call"),
    "bookings": ("Bookings", "Booking"),
    "door_sign": ("Door sign", "Door sign"),
    "table_screen": ("Table screen", "Table screen"),
    "laptop": ("Laptop mode", "Laptop mode"),
    "other": ("Something else", ""),
}
# The parts whose problems the report carries, in the order they are listed
PARTS = ("meeting", "calendar", "booking", "tv", "laptop", "dashboard", "https", "building", "key")
PART_NAMES = {"meeting": "Meeting", "calendar": "Calendar", "booking": "Booking", "tv": "TV", "laptop": "Laptop mode",
              "dashboard": "Dashboard", "https": "HTTPS", "building": "Building systems", "key": "Key file"}
LOG_HINT = ("The room's log is not sent. Read it at the table (Settings, then Logs, behind the PIN) or on the room computer: "
            "journalctl -u croom")

_LINK = re.compile(r"[A-Za-z][A-Za-z0-9+.-]*://\S*")
# A host and a path without a scheme ("zoom.us/j/123?pwd=..."): a link all the same
_BARE_LINK = re.compile(r"\b[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}(?::\d+)?/\S*")
_ADDRESS = re.compile(r"[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+")
_CONTROL = re.compile(r"[\x00-\x08\x0b-\x1f\x7f]")


def one_line(text: Any, limit: int) -> str:
    """Text on one line (line breaks and control characters become spaces), cut to `limit` characters."""
    value = " ".join(_CONTROL.sub(" ", str(text if text is not None else "")).split())
    return value if len(value) <= limit else value[:limit - 1].rstrip() + "…"


def clean(words: Any, titles: Sequence[str] = ()) -> str:
    """A problem's words as they may leave the room (section 3.4.1)."""
    text = str(words if words is not None else "")
    for title in sorted({t.strip() for t in titles if isinstance(t, str) and len(t.strip()) >= 2}, key=len, reverse=True):
        text = re.sub(re.escape(title), "<booking>", text, flags=re.IGNORECASE)
    text = _LINK.sub("<link>", text)
    text = _BARE_LINK.sub("<link>", text)
    text = _ADDRESS.sub("<address>", text)
    return one_line(text, PROBLEM_MAX)


def note_of(text: Any) -> str:
    """The person's note: their own words, at most NOTE_MAX characters, its line breaks kept and other control characters dropped."""
    value = str(text) if isinstance(text, str) else ""
    value = re.sub(r"\r\n?", "\n", value)
    value = _CONTROL.sub("", value).strip()
    return value[:NOTE_MAX]


@dataclass
class Facts:
    """What the control service gathers for one report: each block as /api/status, Settings or the services have it. `build` copies
    from it field by field, by name."""
    category: str
    note: str
    at: datetime
    time_zone: str = ""
    room: Dict[str, Any] = field(default_factory=dict)          # name, location, asset_tag, address
    croom_version: str = ""
    tv_software: Optional[Dict[str, Any]] = None                 # the root helper's version and update_status, or None
    computer: str = ""                                          # "Raspberry Pi" or "PC"
    operating_system: str = ""                                  # PRETTY_NAME of /etc/os-release
    meeting: Dict[str, Any] = field(default_factory=dict)       # /api/status's meeting block
    calendar: Dict[str, Any] = field(default_factory=dict)      # kind, connected, offline_since
    tv: Dict[str, Any] = field(default_factory=dict)            # /api/status's tv block
    audio: Dict[str, Any] = field(default_factory=dict)
    mic: Dict[str, Any] = field(default_factory=dict)
    camera: Dict[str, Any] = field(default_factory=dict)
    laptop: Dict[str, Any] = field(default_factory=dict)
    dashboard: Optional[Dict[str, Any]] = None                  # DashboardClient.status(), or None with no dashboard
    https_on: bool = False
    building: Optional[Dict[str, Any]] = None                   # the MQTT publisher's status, or None where building systems are off
    notes_offered: bool = False
    devices: Dict[str, Any] = field(default_factory=dict)       # croom.dashboard.devices.room_devices's payload
    problems: List[Tuple[str, Any, Optional[str]]] = field(default_factory=list)   # (part, words, since: ISO time or None)
    titles: Sequence[str] = ()                                  # today's bookings' titles and organizers, taken out of the problems
    warnings: int = 0
    errors: int = 0


def _text(value: Any, limit: int = NAME_MAX) -> str:
    return one_line(value, limit) if isinstance(value, (str, int, float)) and not isinstance(value, bool) else ""


def _flag(value: Any) -> Optional[bool]:
    return value if isinstance(value, bool) else None


def _software(facts: Facts) -> Dict[str, Any]:
    tv = facts.tv_software if isinstance(facts.tv_software, dict) and facts.tv_software.get("available") else None
    update = tv.get("update") if tv and isinstance(tv.get("update"), dict) else {}
    return {
        "croom": _text(facts.croom_version, 64),
        "commit": _text(tv.get("version"), 64) if tv else "",
        "installed": _text(tv.get("installed"), 40) if tv else "",
        "previous": _text(tv.get("previous"), 64) if tv else "",
        "update": {"state": _text(update.get("state"), 32), "at": _text(update.get("at"), 40)} if update else None,
        "computer": _text(facts.computer, 32),
        "operating_system": _text(facts.operating_system, 120),
    }


def _device_name(state: Dict[str, Any]) -> Optional[str]:
    """A speaker's, a microphone's or a camera's name, when the room found one; None when it found none."""
    if not isinstance(state, dict) or not state.get("available"):
        return None
    device = state.get("device")
    if isinstance(device, dict):
        device = device.get("name") or device.get("description")
    return _text(device, 120) or "found"


def _now(facts: Facts) -> Dict[str, Any]:
    meeting, calendar, tv = facts.meeting or {}, facts.calendar or {}, facts.tv or {}
    laptop = facts.laptop if isinstance(facts.laptop, dict) and facts.laptop.get("enabled") else None
    dashboard = facts.dashboard if isinstance(facts.dashboard, dict) else None
    building = facts.building if isinstance(facts.building, dict) and facts.building.get("enabled") else None
    return {
        "meeting": {"state": _text(meeting.get("state"), 32), "platform": _text(meeting.get("platform"), 32) or None},
        "calendar": {"kind": _text(calendar.get("kind"), 32) or None, "reached": bool(calendar.get("connected")),
                     "offline_since": _text(calendar.get("offline_since"), 40) or None},
        "tv": {"set_up": bool(tv.get("configured")), "paired": bool(tv.get("paired")), "answers": bool(tv.get("reachable")),
               "on": bool(tv.get("on")), "refused": bool(tv.get("refused"))},
        "speaker": _device_name(facts.audio),
        "microphone": _device_name(facts.mic),
        "camera": _device_name(facts.camera),
        "laptop": {"holder": _text(laptop.get("holder"), 16), "switching": bool(laptop.get("switching"))} if laptop else None,
        "dashboard": {"state": _text(dashboard.get("state"), 32), "connected": bool(dashboard.get("connected"))} if dashboard else None,
        "https": bool(facts.https_on),
        "building": {"connected": bool(building.get("connected"))} if building else None,
        "notes_offered": bool(facts.notes_offered),
    }


def _device(entry: Dict[str, Any]) -> Dict[str, Any]:
    """One table screen or door sign, with every field of room_devices's entries, and no other."""
    update = entry.get("update") if isinstance(entry.get("update"), dict) else None
    return {
        "id": _text(entry.get("id"), 64),
        "kind": _text(entry.get("kind"), 16),
        "name": _text(entry.get("name"), 64),
        "state": _text(entry.get("state"), 16),
        "online": bool(entry.get("online")),
        "seenSecondsAgo": entry.get("seenSecondsAgo") if isinstance(entry.get("seenSecondsAgo"), int) else None,
        "version": _text(entry.get("version"), 64),
        "versionName": _text(entry.get("versionName"), 64),
        "cannot": [_text(c, 32) for c in entry.get("cannot") or [] if isinstance(c, str)][:16],
        "update": {key: update[key] for key in ("state", "to", "secondsAgo") if key in update and isinstance(update[key], (str, int))}
        if update else None,
    }


def _devices(payload: Dict[str, Any]) -> Dict[str, Any]:
    payload = payload if isinstance(payload, dict) else {}
    entries = [e for e in payload.get("devices") or [] if isinstance(e, dict)]
    return {"devices": [_device(e) for e in entries],
            "refused": payload.get("refused") if isinstance(payload.get("refused"), int) else 0,
            "more": payload.get("more") if isinstance(payload.get("more"), int) else 0}


def _seconds_ago(since: Optional[str], at: datetime) -> Optional[int]:
    try:
        return max(0, int((at - datetime.fromisoformat(str(since))).total_seconds())) if since else None
    except (TypeError, ValueError):
        return None


def _problems(facts: Facts) -> List[Dict[str, Any]]:
    """At most PROBLEMS_MAX, newest first where the part keeps when, then the others in the parts' order; each cleaned."""
    found = []
    for order, (part, words, since) in enumerate(facts.problems):
        if part not in PARTS or not words:
            continue
        text = clean(words, facts.titles)
        if text:
            found.append((order, part, text, _seconds_ago(since, facts.at)))
    timed = sorted((p for p in found if p[3] is not None), key=lambda p: p[3])
    untimed = [p for p in found if p[3] is None]
    return [{"part": part, "words": text, "secondsAgo": ago} for _, part, text, ago in (timed + untimed)[:PROBLEMS_MAX]]


def build(facts: Facts) -> Dict[str, Any]:
    """The report, as JSON's types: the same for every way it is sent."""
    room = facts.room or {}
    category = facts.category if facts.category in CATEGORIES else "other"
    return {
        "version": VERSION,
        "category": category,
        "note": note_of(facts.note),
        "time": facts.at.isoformat(timespec="seconds"),
        "timeZone": _text(facts.time_zone, 64),
        "room": {"name": _text(room.get("name")), "location": _text(room.get("location")),
                 "assetTag": _text(room.get("asset_tag"), 64), "address": _text(room.get("address"), 200)},
        "software": _software(facts),
        "now": _now(facts),
        "devices": _devices(facts.devices),
        "problems": _problems(facts),
        "log": {"hours": 24, "warnings": max(0, int(facts.warnings)), "errors": max(0, int(facts.errors))},
    }


# --- the words of the ticket


def subject(report: Dict[str, Any]) -> str:
    word = CATEGORIES.get(report.get("category"), CATEGORIES["other"])[1]
    room = report.get("room", {}).get("name") or "a room"
    return f"Croom: {word} problem in {room}" if word else f"Croom: problem in {room}"


def _yes(value: Optional[bool]) -> str:
    return "yes" if value else "no"


def _device_line(d: Dict[str, Any]) -> str:
    kind = {"touch": "Table screen", "sign": "Door sign"}.get(d["kind"], d["kind"] or "Device")
    parts = [f'{kind} "{d["name"] or d["id"]}" (id {d["id"]})', d["state"] or "waiting", "online" if d["online"] else "offline"]
    if d["seenSecondsAgo"] is not None:
        parts.append(f"seen {d['seenSecondsAgo']} s ago")
    if d["version"]:
        parts.append(f"version {d['version']}" + (f" ({d['versionName']})" if d["versionName"] else ""))
    if d["cannot"]:
        parts.append("cannot: " + ", ".join(d["cannot"]))
    update = d.get("update")
    if update:
        parts.append(f"update {update.get('state')}" + (f" to {update['to']}" if update.get("to") else "")
                     + (f", {update['secondsAgo']} s ago" if isinstance(update.get("secondsAgo"), int) else ""))
    return "- " + ", ".join(parts)


def body(report: Dict[str, Any]) -> str:
    """The ticket's plain text: a heading per part, one line per field, and where to read the log."""
    room, software, now, devices = report["room"], report["software"], report["now"], report["devices"]
    label = CATEGORIES.get(report["category"], CATEGORIES["other"])[0]
    lines = [subject(report), "",
             f"What is wrong: {label}",
             "Note: " + (report["note"] or "(none)"),
             f"Reported at: {report['time']}" + (f" ({report['timeZone']})" if report["timeZone"] else ""), "",
             "The room",
             f"Name: {room['name']}",
             f"Location: {room['location'] or '(none)'}",
             f"Asset tag: {room['assetTag'] or '(none)'}",
             f"Address: {room['address'] or '(unknown)'}", "",
             "Software",
             f"Croom: {software['croom'] or '(unknown)'}"]
    if software["commit"]:
        lines.append(f"Commit: {software['commit']}" + (f", installed {software['installed']}" if software["installed"] else "")
                     + (f"; the one before: {software['previous']}" if software["previous"] else ""))
    if software["update"]:
        lines.append(f"Last update: {software['update']['state'] or 'none'}" + (f", {software['update']['at']}" if software["update"]["at"] else ""))
    lines += [f"Computer: {software['computer'] or '(unknown)'}",
              f"Operating system: {software['operating_system'] or '(unknown)'}", "",
              "Now",
              f"Meeting: {now['meeting']['state'] or 'idle'}" + (f" ({now['meeting']['platform']})" if now["meeting"]["platform"] else ""),
              f"Calendar: {now['calendar']['kind'] or 'none'}, reached: {_yes(now['calendar']['reached'])}"
              + (f", not since {now['calendar']['offline_since']}" if now["calendar"]["offline_since"] else ""),
              f"TV: set up: {_yes(now['tv']['set_up'])}, paired: {_yes(now['tv']['paired'])}, answers: {_yes(now['tv']['answers'])}, "
              f"on: {_yes(now['tv']['on'])}" + (", refused the room's key" if now["tv"]["refused"] else ""),
              f"Speaker: {now['speaker'] or 'none found'}",
              f"Microphone: {now['microphone'] or 'none found'}",
              f"Camera: {now['camera'] or 'none found'}"]
    if now["laptop"]:
        lines.append(f"Laptop mode: the {now['laptop']['holder'] or 'room'} has the camera" + (", switching" if now["laptop"]["switching"] else ""))
    lines.append(f"Dashboard: {now['dashboard']['state']}" if now["dashboard"] else "Dashboard: off")
    lines.append(f"HTTPS: {'on' if now['https'] else 'off'}")
    if now["building"]:
        lines.append(f"Building systems (MQTT): {'connected' if now['building']['connected'] else 'not connected'}")
    lines += [f"Meeting notes offered: {_yes(now['notes_offered'])}", "", "Table screens and door signs"]
    lines += [_device_line(d) for d in devices["devices"]] or ["(none)"]
    if devices["refused"] or devices["more"]:
        lines.append(f"Refused: {devices['refused']}. Left out of this list: {devices['more']}.")
    lines += ["", "Problems the room has noted"]
    lines += [f"- {PART_NAMES[p['part']]}: {p['words']}" + (f" ({p['secondsAgo']} s ago)" if p["secondsAgo"] is not None else "")
              for p in report["problems"]] or ["(none)"]
    lines += ["", "The log",
              f"Warnings in the last 24 hours: {report['log']['warnings']}",
              f"Errors in the last 24 hours: {report['log']['errors']}",
              LOG_HINT]
    return "\n".join(lines) + "\n"
