"""
What the dashboard may ask of a room (spec 2026-11-29 dashboard device authentication, section 5).

Two commands, and no others: `get_status` reads how the room is, and `configure_room` sets the room's name and location. The second goes
through the Settings pages' own editor (croom.settings.config_edit.ConfigEditor): the same check of each value, the same write of
/etc/croom/config.yaml by the root helper, the same "applies after a restart". So what the dashboard set is what the table screen's
Settings shows, and neither can write what the other would refuse.

The room's time zone is not among them. It is the room computer's own, which Settings on the room page shows and sets through the
root helper (croom.settings.zone): the dashboard is given the room's name and location, and no way to change the machine under it.

There is no command that runs a program, restarts or reboots the room, or updates its software, and DashboardClient answers a command
it has no handler for with a refusal.
"""

import logging
import time
from datetime import datetime, timezone
from typing import Any, Dict, Optional

from croom.admin.client import AdminError, AdminUnavailable
from croom.dashboard.client import CommandError, DashboardClient
from croom.settings.schema import SettingError

logger = logging.getLogger(__name__)

# The dashboard's name for each thing it may set, and the setting it is (croom.settings.schema)
ROOM_SETTINGS = {"name": "room.name", "location": "room.location"}
ROOM_PAGE = "room"
ONLY_NAME_AND_LOCATION = "The dashboard may set a room's name and location, and nothing else"
NO_SETTINGS = "This room's settings can't be changed from the dashboard: its room page, which holds Settings, is off"
NO_HELPER = "This room can't save settings now: its settings helper is not running"


def _version() -> str:
    from croom import __version__    # imported late, as in client.py: croom/__init__ imports the agent
    return __version__


async def configure_room(editor: Any, params: Dict[str, Any]) -> Dict[str, Any]:
    """Save the room's name, its location or both, as the Settings page's Save does. The answer is what was saved and whether it waits
    for a restart (a room's name and location do). CommandError, in the Settings page's own words, when a value is refused."""
    if editor is None:
        raise CommandError(NO_SETTINGS)
    if not isinstance(params, dict) or not params or any(key not in ROOM_SETTINGS for key in params):
        raise CommandError(ONLY_NAME_AND_LOCATION)
    changes = {ROOM_SETTINGS[key]: value for key, value in params.items()}
    try:
        answer = await editor.save(ROOM_PAGE, changes)
    except SettingError as e:
        raise CommandError(str(e)) from e
    except AdminUnavailable as e:
        raise CommandError(NO_HELPER) from e
    except AdminError as e:
        raise CommandError(str(e)) from e
    logger.info(f"The dashboard set {', '.join(answer['saved']) or 'nothing new'}")
    return {"saved": answer["saved"], "restart": answer["restart"], "pending_restart": answer["pending_restart"]}


def room_status(client: DashboardClient, editor: Any = None, meeting: Any = None, started: Optional[float] = None) -> Dict[str, Any]:
    """How the room is, for the dashboard's Read status: nothing secret, and nothing of a meeting but whether there is one."""
    status: Dict[str, Any] = {
        "software_version": _version(),
        "platform": client.config.get("device_info", {}).get("platform", "unknown"),
        "time": datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds"),
    }
    if started is not None:
        status["uptime_seconds"] = int(time.monotonic() - started)
    if editor is not None:
        try:
            values = editor.values(ROOM_PAGE)       # as config.yaml has them now, which is what Settings shows
            status["room"] = {"name": values.get("room.name"), "location": values.get("room.location")}
        except SettingError as e:
            status["room_problem"] = str(e)
        status["pending_restart"] = bool(editor.pending_restart)
    state = getattr(meeting, "state", None)
    if state is not None:
        status["meeting"] = getattr(state, "value", str(state))
    return status


def register_room_commands(client: DashboardClient, editor: Any = None, meeting: Any = None) -> None:
    """Give the dashboard client its two commands. `editor` is the Settings pages' ConfigEditor (None in a room whose room page is off:
    its name and location then can't be set from the dashboard); `meeting` is the meeting service, or None."""
    started = time.monotonic()

    async def configure(params: Dict[str, Any]) -> Dict[str, Any]:
        return await configure_room(editor, params)

    client.register_command("get_status", lambda params: room_status(client, editor, meeting, started))
    client.register_command("configure_room", configure)
