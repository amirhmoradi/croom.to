"""
The room computer's time zone (Settings, Room).

There is one time zone in a room computer, the machine's own: the agent's clock, the booking hours and the TV's browser all read it,
and nothing reads a zone from config.yaml. So Settings shows the machine's zone and changes the machine's zone, through the root
helper's `set_timezone` (which runs `timedatectl set-timezone`), and the change is in force for the room software from its next start.
The `timezone` line an older config has under `room` is not read.

The zone is read without the helper: systemd keeps /etc/localtime as a link into the zone files, and Debian keeps the name in
/etc/timezone as well. A machine where neither names a zone (a copied file, a container) has no name to show: Settings then shows
none, and choosing one sets it.

Every other screen of a room (a table Pi, a door sign, a phone) shows times in its own device's time zone.
"""

import os
import re
import zoneinfo
from pathlib import Path
from typing import Any, Optional

LOCALTIME = Path("/etc/localtime")
NAMED = Path("/etc/timezone")
# What a zone's name is made of ("Europe/Paris", "America/Argentina/Buenos_Aires", "Etc/GMT+1"). A name is checked against the
# machine's own list as well; this is the form of one, so that nothing else is ever handed to a command.
ZONE_NAME = re.compile(r"[A-Za-z][A-Za-z0-9_+-]*(/[A-Za-z0-9][A-Za-z0-9_+-]*){0,2}")


def is_zone(name: Any) -> bool:
    """Whether `name` is a time zone this machine knows, by the name `timedatectl` takes."""
    return isinstance(name, str) and len(name) <= 64 and ZONE_NAME.fullmatch(name) is not None and name in zoneinfo.available_timezones()


def system_zone(localtime: Optional[Path] = None, named: Optional[Path] = None) -> Optional[str]:
    """The machine's time zone by name ("Europe/Paris"), or None where the machine does not say which it is."""
    localtime = LOCALTIME if localtime is None else localtime
    named = NAMED if named is None else named
    try:
        name = os.readlink(localtime).partition("zoneinfo/")[2]      # ../usr/share/zoneinfo/Europe/Paris
    except OSError:
        name = ""
    if is_zone(name):
        return name
    try:
        name = named.read_text(encoding="ascii", errors="replace").strip()
    except OSError:
        return None
    return name if is_zone(name) else None
