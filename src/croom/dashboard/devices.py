"""
The room's own devices, for the dashboard (spec 2026-11-29 room devices on the dashboard).

The table screen and the door signs do not speak to the dashboard: they check in with the room (croom.settings.checkin), and the room
tells the dashboard what it knows of them, in `room_devices`, over the connection it already has. room_devices() builds that message
from the registry's own lists, the ones Settings › Software draws its cards from (Registry.devices and Registry.waiting): which devices
there are, whether each has joined or waits to, whether it is checking in and how long ago it last did, the version it runs, what it
says it can't do, and whether an update is under way or failed.

It is built field by field, and nothing else of a device goes in. Not its token's hash, not its address, not its network (the Wi-Fi's
name, its addresses), not a job's arguments (a Wi-Fi password is one), not the networks a scan found, not the device's own words (why
an update failed, why the camera is off: they are free text that the room can't vouch for, and stay on the room's own page). The door
signs' camera login is not the registry's to give, and is nowhere near.

The room sends ages (seconds since), not times: the dashboard turns them into times by its own clock, so a room whose clock is wrong
does not put a door sign's last check-in in another year.
"""

import json
import time
from datetime import datetime
from typing import Any, Callable, Dict, List, Optional

from croom.settings.checkin import FAILED, Registry

MESSAGE = "room_devices"            # the message's type, which a dashboard that takes it names in auth_success's "accepts"
MAX_DEVICES = 32                    # the dashboard takes no more in one list (backend services/roomDevices.ts, MAX_ROOM_DEVICES)
MAX_BYTES = 32 * 1024               # of the message's JSON: half of what the dashboard reads in one message (64 KiB)
STATES = {"allowed": "joined", "pending": "waiting"}     # the registry's word for it, and the dashboard's
AGES = ("seenSecondsAgo", "secondsAgo")                  # what changes at every look, with nothing having changed


def _seconds_since(iso: Any, now: float) -> Optional[int]:
    try:
        return max(0, int(now - datetime.fromisoformat(iso).timestamp()))
    except (TypeError, ValueError):
        return None


def _update(card: Dict[str, Any], now: float) -> Optional[Dict[str, Any]]:
    """An update under way (asked for, handed out or running) or, with none, the last one when it failed; None otherwise. What it is
    an update to is a commit of the public repository or a release's version code. The device's words on a failure are not sent."""
    job, last = card.get("job"), card.get("last")
    if isinstance(job, dict) and job.get("type") == "update":
        args = job.get("args") or {}
        return {"state": "pending", "to": str(args.get("commit") or args.get("version_code") or "")[:64]}
    if isinstance(last, dict) and last.get("type") == "update" and last.get("state") == FAILED:
        return {"state": "failed", "secondsAgo": _seconds_since(last.get("at"), now)}
    return None


def _entry(card: Dict[str, Any], now: float) -> Dict[str, Any]:
    """One device as the dashboard is told of it, from its card (Registry._public): these fields, and no other."""
    return {
        "id": card["id"],                                   # the device's own random id: a name for it, not a secret (its token is)
        "kind": card["kind"],                               # "touch" or "sign"
        "name": str(card.get("name") or "")[:64],            # what the device calls itself: its hostname, the panel's name
        "state": STATES.get(card.get("state"), "waiting"),
        "online": bool(card.get("online")),                 # the room's own word: checked in within the last 20 seconds
        "seenSecondsAgo": card.get("seen_ago"),
        "version": str(card.get("version") or "")[:64],      # a commit of main (touch Pi) or the app's version code (door sign)
        "versionName": str(card.get("version_name") or "")[:64],
        "cannot": sorted(card.get("cannot") or {}),         # which things, not the device's words for why
        "update": _update(card, now),
    }


def room_devices(registry: Registry, clock: Callable[[], float] = time.time) -> Dict[str, Any]:
    """The payload of `room_devices`: {"devices": [...], "refused": n, "more": n}. The devices that have joined come first, oldest
    first, then those waiting to join; `refused` is how many the room has refused (it keeps nothing of them but that); `more` is how
    many devices were left out to keep the message within MAX_DEVICES and MAX_BYTES."""
    now = clock()
    cards = registry.devices() + registry.waiting()
    devices: List[Dict[str, Any]] = [_entry(card, now) for card in cards[:MAX_DEVICES]]
    payload = {"devices": devices, "refused": registry.refused_count(), "more": len(cards) - len(devices)}
    while devices and len(json.dumps(payload)) > MAX_BYTES:
        devices.pop()
        payload["more"] += 1
    return payload


def unchanging(payload: Dict[str, Any]) -> str:
    """The message without its ages, as one string: two lists that differ only in how long ago are the same list, and the room sends
    it again only as a refresh. A device that stops checking in changes "online", which is part of it."""
    def without_ages(value: Any) -> Any:
        if isinstance(value, dict):
            return {key: without_ages(item) for key, item in value.items() if key not in AGES}
        if isinstance(value, list):
            return [without_ages(item) for item in value]
        return value
    return json.dumps(without_ages(payload), sort_keys=True)
