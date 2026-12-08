"""
Report a problem at the room's pages (spec 2026-12-08 report a problem): what the control service gathers for a report, its routes, and
`status.report`. Kept beside the service rather than in it: the service draws the room page, and this file only reads what it holds.

- **POST /api/report** {"category", "note"} (JSON only; no PIN: it is for whoever is at the table): answered within 15 seconds with
  {"sent": true, "ticket"}, {"sent": false, "retrying": true, "code": "retrying"}, or a refusal with its code (off, too_soon, day_limit,
  refused, category) beside its English words, which the page words in the room's language.
- **POST /api/settings/credentials/helpdesk/typed** {"token", "app_token", "mail_password"}, behind the PIN: the helpdesk's key typed in
  Settings, saved by the root helper as the room's other keys are; a field left blank keeps what the room has. Never read back.
- **status.report**: {"on": true, "last": {"at", "ticket", "state"}} while Report a problem is on; no key at all when it is off.

The facts are read from the blocks /api/status already gives, the root helper's version, the room's devices as the dashboard is told of
them, and the parts' own problem fields; croom.report.build copies from them field by field.
"""

import asyncio
import logging
import time
from datetime import datetime
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional, Tuple

from aiohttp import web

import croom
from croom.core.config import HelpdeskConfig
from croom.dashboard.devices import room_devices
from croom.report.build import Facts, NOTE_MAX
from croom.report.room import Reporter
from croom.settings.schema import SettingError
from croom.settings.zone import system_zone

logger = logging.getLogger(__name__)

HELPDESK_PATHS = tuple(f"helpdesk.{name}" for name in ("enabled", "kind", "url", "allow_outside", "glpi_urgency", "glpi_category",
                                                       "zammad_group", "mail_to", "mail_host", "mail_port", "mail_security",
                                                       "mail_user", "mail_from", "asset_tag", "credentials_path"))
SETTINGS_KEPT_S = 10.0
HELPER_WAIT_S = 3.0       # the helper's two answers and the room's address, side by side: with the send's 12 s, the page hears within 15 s
MODEL = Path("/proc/device-tree/model")
OS_RELEASE = Path("/etc/os-release")
TV_REFUSED = "The TV refused the key this room was paired with: pair it again (Options, TV)"
TV_SILENT = "The TV does not answer on the network"
HTTPS_OFF_WORDS = "HTTPS is off"


def computer(model: Path = MODEL) -> str:
    """"Raspberry Pi" when the device tree names one, "PC" otherwise."""
    try:
        return "Raspberry Pi" if "Raspberry Pi" in model.read_text(errors="replace") else "PC"
    except OSError:
        return "PC"


def operating_system(path: Path = OS_RELEASE) -> str:
    """The operating system's name and version, as PRETTY_NAME of /etc/os-release gives it; "" when it cannot be read."""
    try:
        for line in path.read_text(errors="replace").splitlines():
            if line.startswith("PRETTY_NAME="):
                return line.split("=", 1)[1].strip().strip('"').strip("'")
    except OSError:
        pass
    return ""


class RoomReport:
    """The room's Report a problem, on the control service `service`. `reporter(config, gather)` makes the reporter from the settings'
    reader and the facts' gatherer: a test's own, or None for the room's."""

    def __init__(self, service, reporter: Optional[Callable[..., Reporter]] = None, log_count=None, model: Path = MODEL, os_release: Path = OS_RELEASE):
        self._service = service
        self._log_count = log_count
        self._model, self._os_release = model, os_release
        self._settings = self._read_settings()
        self._read_at = time.monotonic()
        service._editor.on_change(HELPDESK_PATHS, lambda values: self._refresh())
        self.reporter = (reporter or Reporter)(self.config, self.gather)

    # --- the settings, as saved

    def _read_settings(self) -> HelpdeskConfig:
        try:
            return self._service._editor.config().helpdesk
        except (SettingError, AttributeError):
            return HelpdeskConfig()

    def _refresh(self) -> None:
        self._settings, self._read_at = self._read_settings(), time.monotonic()

    def config(self) -> HelpdeskConfig:
        """Report a problem's settings as saved: read again after a save of them, and at least every SETTINGS_KEPT_S (a key saved by
        the root helper changes the file without a save of the page)."""
        if time.monotonic() - self._read_at >= SETTINGS_KEPT_S:
            self._refresh()
        return self._settings

    def status(self) -> Optional[Dict[str, Any]]:
        return self.reporter.status()

    async def stop(self) -> None:
        await self.reporter.stop()

    # --- the facts

    async def _helper_software(self) -> Optional[Dict[str, Any]]:
        """The room computer's commit, when it was installed, the one before, and the last update's record (the root helper's version
        and update_status jobs, asked together); None without the helper, or when both have not answered within HELPER_WAIT_S."""
        admin = self._service._admin
        if admin is None:
            return None
        try:
            version, update = await asyncio.wait_for(asyncio.gather(admin.call("version"), admin.call("update_status")), HELPER_WAIT_S)
        except Exception as e:  # noqa: BLE001 - the report says the software it knows
            logger.debug(f"The root helper did not say the room's version for a report: {type(e).__name__}")
            return None
        return {"available": True, "version": version.get("version"), "installed": version.get("installed"),
                "previous": version.get("previous"), "update": update if isinstance(update, dict) else None}

    async def _addresses(self) -> Dict[str, Any]:
        """The room page's address, or none when it is not worked out within HELPER_WAIT_S."""
        try:
            return await asyncio.wait_for(self._service._room_addresses(), HELPER_WAIT_S)
        except Exception as e:  # noqa: BLE001 - the report goes without the address
            logger.debug(f"The room's address was not worked out for a report: {type(e).__name__}")
            return {}

    def _titles(self) -> List[str]:
        """Today's bookings' titles and organizers, and the meeting's title: taken out of the problems' words."""
        service = self._service
        found = [service._title] if service._title else []
        try:
            for event in service._today_events():
                found += [getattr(event, "title", "") or "", getattr(event, "organizer", "") or ""]
        except Exception as e:  # noqa: BLE001 - the problems are cleaned of links and addresses all the same
            logger.debug(f"Today's bookings could not be read for a report: {e}")
        return [t for t in found if isinstance(t, str) and t.strip()]

    def _problems(self, status: Dict[str, Any], dashboard: Optional[Dict[str, Any]],
                  building: Optional[Dict[str, Any]]) -> List[Tuple[str, Any, Optional[str]]]:
        service = self._service
        meeting, calendar, tv, laptop = status["meeting"], status["calendar"], status["tv"], status["laptop"]
        problems: List[Tuple[str, Any, Optional[str]]] = []
        if meeting.get("state") == "error" and meeting.get("error"):      # as the table shows it: while the meeting block does
            problems.append(("meeting", meeting["error"], None))
        problem = getattr(service._calendar, "problem", None)
        if isinstance(problem, str) and problem:
            problems.append(("calendar", problem, calendar.get("offline_since")))
        booking = calendar.get("booking") if isinstance(calendar.get("booking"), dict) else {}
        if booking.get("problem"):
            problems.append(("booking", booking["problem"], booking.get("offline_since")))
        if tv.get("configured") and tv.get("refused"):
            problems.append(("tv", TV_REFUSED, None))
        elif tv.get("configured") and tv.get("paired") and not tv.get("reachable"):
            problems.append(("tv", TV_SILENT, None))
        if laptop.get("enabled") and laptop.get("problem"):
            problems.append(("laptop", laptop["problem"], None))
        if dashboard and dashboard.get("problem"):
            problems.append(("dashboard", dashboard["problem"], None))
        if service._https is not None and service._https_socket is None:
            problems.append(("https", service._https_problem or HTTPS_OFF_WORDS, None))
        if building and building.get("problem"):
            problems.append(("building", building["problem"], None))
        try:
            keys = service._credentials.status()
        except SettingError:
            keys = {}
        for kind, saved in keys.items():
            if isinstance(saved, dict) and saved.get("problem"):
                problems.append(("key", saved["problem"], None))
        return problems

    async def gather(self, category: str, note: str) -> Facts:
        service = self._service
        status = service._status()
        addresses, software = await asyncio.gather(self._addresses(), self._helper_software())
        config = self.reporter.settings()
        dashboard_client = getattr(service, "_dashboard", None)
        dashboard = dashboard_client.status() if dashboard_client is not None else None
        building = service.building.status() if service.building is not None else None
        model, release = await asyncio.to_thread(lambda: (computer(self._model), operating_system(self._os_release)))
        warnings, errors = self._log_count.counts() if self._log_count is not None else (0, 0)
        return Facts(
            category=category, note=note[:NOTE_MAX * 2] if isinstance(note, str) else "",
            at=datetime.now().astimezone(), time_zone=system_zone() or datetime.now().astimezone().tzname() or "",
            room={"name": service._room_name, "location": service._room_location, "asset_tag": config.asset_tag,
                  "address": addresses.get("url") or ""},
            croom_version=getattr(croom, "__version__", ""), tv_software=software,
            computer=model, operating_system=release,
            meeting=status["meeting"],
            calendar={"kind": status["calendar"].get("provider"), "connected": status["calendar"].get("connected"),
                      "offline_since": status["calendar"].get("offline_since")},
            tv=status["tv"], audio=status["audio"], mic=status["mic"], camera=status["camera"], laptop=status["laptop"],
            dashboard=dashboard, https_on=service._https_socket is not None, building=building,
            notes_offered="notes" in status, devices=room_devices(service._registry),
            problems=self._problems(status, dashboard, building), titles=self._titles(), warnings=warnings, errors=errors)

    # --- the routes

    async def handle_report(self, request: web.Request) -> web.Response:
        refused = self._service._require_json(request)
        if refused is not None:
            return refused
        data = await self._service._read_object(request)
        if data is None:
            return self._service._error_response("Send a JSON object", 400)
        category, note = data.get("category"), data.get("note", "")
        if not isinstance(category, str) or not isinstance(note, str):
            return self._service._error_response("Send the category and the note as text", 400, "category")
        answer = await self.reporter.report(category, note)
        if answer.get("sent") or answer.get("retrying"):
            return web.json_response(answer)
        status = {"off": 409, "too_soon": 429, "day_limit": 429, "category": 400, "error": 500}.get(answer.get("code"), 502)
        body = {"error": answer.get("error", ""), "code": answer.get("code", ""), "sent": False}
        if answer.get("last"):
            body["last"] = answer["last"]
        return web.json_response(body, status=status)

    async def handle_typed_key(self, request: web.Request) -> web.Response:
        service = self._service
        refused = service._settings_refusal(request, post=True)
        if refused is not None:
            return refused
        data = await service._read_object(request)
        if data is None:
            return service._error_response("Send a JSON object", 400)
        return await service._credential_answer(service._credentials.save_typed_helpdesk(data.get("token"), data.get("app_token"),
                                                                                         data.get("mail_password")))
