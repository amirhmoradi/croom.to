"""
Settings › Check (spec 2026-10-29, section 3): the `croom --check-…` commands, run inside the agent from the touch Pi, one button each,
answered in the words the commands print.

Each check runs in-process, its lines written to a StringIO, and is answered {"ok", "text"} within CHECK_TIMEOUT_S: what it had said by
then, and that it ran out of time, when it takes longer. A check that is still running when it is asked for again is refused, "Already
running"; the others go on side by side.

What each one looks at:
- **calendar** and **zoom**: `check_calendar` and `check_zoom` on the config file as it is now, as the commands load it (a key saved a
  moment ago is the one checked, before the restart that puts it to use).
- **tv**: the agent's own TV service (`check_running_tv`), which is connected to the TV already: a second connection beside it could show
  the TV's pairing prompt or take its place, so the check opens none and reads what the service knows. Without a TV service (a room
  where it could not be made) it is `check_tv` itself, on the config file.
- **laptop**: the running Laptop service's switch, looked at and never pressed (`LaptopService.check`); none when Laptop mode is off.
- **google**: whether the room's Google profile holds a Google session (`MeetingService.sign_in_state`): the cookie store is read, no
  browser is opened.
- **dashboard**: where the running dashboard client stands (`DashboardClient.status`): connected and as which device, or why not, in
  the client's own words, which end with what to do (for a room enrolled before device keys, the dashboard's refusal and how to
  enrol again). It opens no connection of its own, and the room's device key is never part of what it says.
- **https**: the room's own HTTPS listener (spec 2026-11-29): one real connection to it on the loopback, as a screen that trusts the
  room's authority and no other, and then what the certificate names, until when it and the authority last, and the authority's
  fingerprint. No key is part of what it says.
- **building**: where the running building systems' MQTT publisher stands (croom.building.publisher, spec 2026-12-07): the broker,
  connected since when and with which TLS version, or why not, and the topics it publishes. It opens no connection of its own, and
  the broker's password is never part of what it says.
- **helpdesk**: Report a problem's helpdesk as Settings has it (croom.report.send, spec 2026-12-08), which opens no ticket: GLPI's
  initSession, getActiveProfile (a warning when the rooms' account has GLPI's central interface) and killSession; Zammad's
  /api/v1/users/me (a warning for an agent or an administrator); the mail relay's connection and sign-in, and no mail; the webhook,
  a POST of {"event": "check"} with no room state. The key is never part of what it says.
- **notes_send**: Send a test to the meeting notes' destination (croom.notes.destination, spec 2026-12-08 notes to your tools): one
  request, no tries, as Settings has it saved: a short file "Croom test, <room>, <date and time>.md" into the folder (which a file drop
  cannot remove afterwards), or a webhook of type meeting_notes.test with no notes, and what came back in the room's words. Never a
  word of a meeting, and never the password or secret.
- **element_call**: Element Call's servers and room account as Settings has them, and each Matrix session of the room's account that
  the room could not sign out yet (croom.meeting.element_call_kept: a server could not be reached), with since when and why, and
  what to do. It opens no connection, and neither the password nor a session's token is part of what it says.

None of them is refused during a meeting: none presses, switches, wakes or takes anything the meeting is using. (The TV and the Laptop
switch are only looked at; Google's session is read from the profile's cookie store, which the meeting's browser leaves readable; the
calendar and Zoom checks ask Google and Zoom over the network; the dashboard check reads what the client already knows.)
"""

import asyncio
import io
import logging
import socket
import ssl
import time
from datetime import datetime, timezone
from typing import Any, Awaitable, Callable, Dict, Optional, Set, TextIO

from croom.core.config import Config
from croom.core.logs import logged
from croom.settings.schema import SettingError

logger = logging.getLogger(__name__)

CHECK_TIMEOUT_S = 60.0
ALREADY_RUNNING = "Already running"
NAMES = ("calendar", "tv", "laptop", "google", "zoom", "dashboard", "https")
NAMES += ("building",)       # building systems over MQTT (spec 2026-12-07)
NAMES += ("helpdesk",)       # Report a problem (spec 2026-12-08)
NAMES += ("notes_send",)     # Send a test to the meeting notes' destination (spec 2026-12-08 notes to your tools)
NAMES += ("element_call",)   # Element Call's account and the sessions the room could not sign out yet (task T-014)
HTTPS_CONNECT_S = 5.0             # the HTTPS check's own connection, to the room device itself
AUTHORITY_WARN_DAYS = 90          # the check does not pass once the authority has this little left: someone must make a new one


class CheckBusy(Exception):
    """The check asked for is running already."""


class Checks:
    """The checks of one room. `load_config` gives the room's settings as the file has them now (ConfigEditor.config); `tv`, `laptop`,
    `meeting` and `dashboard` are the agent's running services (None where the room has none). `calendar_provider`, `zoom_api`, `tv_service_factory` and
    `discover` are what the checks reach Google, Zoom and the TV with (the real ones unless a test stands in for them). `https` gives
    where the room's HTTPS stands now: (its croom.control.https.RoomHttps or None when the config turns it off, the port it listens on
    or None, why it does not, whether Settings is kept to it)."""

    def __init__(self, load_config: Callable[[], Config], tv=None, laptop=None, meeting=None, calendar_provider=None, zoom_api=None,
                 tv_service_factory=None, discover=None, timeout: float = CHECK_TIMEOUT_S, dashboard=None, https=None, now=None,
                 building: Optional[Callable[[], Any]] = None, helpdesk=None, sender: Optional[Any] = None):
        self._https = https
        self._helpdesk = helpdesk                       # Report a problem's sender (croom.report.send.Sender), a test's own
        self._building = building or (lambda: None)     # gives the running MQTT publisher, or None
        self._now = now or (lambda: datetime.now(timezone.utc))
        self._load_config = load_config
        self._tv, self._laptop, self._meeting = tv, laptop, meeting
        self._dashboard = dashboard
        self._calendar_provider, self._zoom_api = calendar_provider, zoom_api
        self._tv_service_factory, self._discover = tv_service_factory, discover
        self._timeout = timeout
        self._running: Set[str] = set()
        self._runs: Dict[str, Callable[[TextIO], Awaitable[int]]] = {
            "calendar": self._calendar, "tv": self._tv_check, "laptop": self._laptop_check, "google": self._google, "zoom": self._zoom,
            "dashboard": self._dashboard_check, "https": self._https_check,
        }
        self._runs["building"] = self._building_check
        self._runs["helpdesk"] = self._helpdesk_check
        self._sender = sender                           # croom.notes.destination.Sender unless a test gives its own
        self._runs["notes_send"] = self._notes_send_check
        self._runs["element_call"] = self._element_call_check

    def running(self, name: str) -> bool:
        return name in self._running

    async def run(self, name: str) -> Dict[str, Any]:
        """{"ok": whether the check passed, "text": what it says}. KeyError for a check there is none of; CheckBusy while it runs."""
        check = self._runs[name]
        if name in self._running:
            raise CheckBusy(ALREADY_RUNNING)
        self._running.add(name)
        out = io.StringIO()
        try:
            try:
                code = await asyncio.wait_for(check(out), self._timeout)
            except asyncio.TimeoutError:
                print(f"The check did not finish within {self._timeout:g} seconds.", file=out)
                code = 1
            except SettingError as e:            # the config file could not be read
                print(e, file=out)
                code = 1
            except Exception as e:  # noqa: BLE001 - a check that breaks says so in its answer, as the command would on the screen
                logger.exception(f"Settings › Check › {logged(name)} failed")
                print(f"The check stopped: {type(e).__name__}: {e}", file=out)
                code = 1
        finally:
            self._running.discard(name)
        logger.info(f"Settings › Check › {logged(name)}: {'passed' if code == 0 else 'failed'}")
        return {"ok": code == 0, "text": out.getvalue().rstrip("\n")}

    # --- the checks

    # (Each command's module is imported when its check runs: the room page starts whether or not a check's libraries are there.)

    async def _calendar(self, out: TextIO) -> int:
        from croom.calendar.check import check_calendar
        return await check_calendar(self._load_config(), out, provider_factory=self._calendar_provider)

    async def _zoom(self, out: TextIO) -> int:
        from croom.meeting.zoom_check import check_zoom
        return await check_zoom(self._load_config(), out, api_factory=self._zoom_api)

    async def _tv_check(self, out: TextIO) -> int:
        from croom.tv.check import check_running_tv, check_tv
        if self._tv is not None:
            return check_running_tv(self._tv, out)
        return await check_tv(self._load_config(), out, service_factory=self._tv_service_factory, discover=self._discover)

    async def _laptop_check(self, out: TextIO) -> int:
        if self._laptop is not None:
            return await self._laptop.check(out)
        if self._load_config().laptop.enabled:
            print("Laptop mode is on in the settings, but the room software has not started it yet: restart the room software "
                  "(Restart now, on the Laptop switch page).", file=out)
        else:
            print("Laptop mode is off (the Laptop switch page): the room page has no Laptop button.", file=out)
        return 1

    async def _google(self, out: TextIO) -> int:
        if self._meeting is None or not hasattr(self._meeting, "sign_in_state"):
            print("The room's meetings are not running, so its Google sign-in cannot be looked at.", file=out)
            return 1
        state = await asyncio.to_thread(self._meeting.sign_in_state)
        if not state.get("configured"):
            print("The room has no Google profile folder (Google sign-in, on the Meetings page): set it, restart the room software, "
                  "then Sign in to Google.", file=out)
            return 1
        print(f"Google profile: {state.get('profile_dir')}", file=out)
        if state.get("active"):
            print("A sign-in to Google is open on the TV now: finish it with Done, or Cancel it.", file=out)
            return 1
        if not state.get("signed_in"):
            print("Not signed in: the profile holds no Google session. On the Meetings page, use Sign in to Google.", file=out)
            return 1
        print(f"Signed in as {state.get('address')}", file=out)
        platforms = _platforms(self._meeting)
        if platforms is not None and "google_meet" not in platforms:
            print("Google Meet is not one of the room's platforms (the Meetings page), so the room joins no Google Meet as this "
                  "account.", file=out)
        return 0


    async def _dashboard_check(self, out: TextIO) -> int:
        if self._dashboard is None:
            config = self._load_config().dashboard
            if config.enabled and config.url:
                print("The dashboard is on in the settings, but the room software has not started it yet: restart the room software "
                      "(Restart now, on the AI & dashboard page).", file=out)
            else:
                print("The dashboard is off, or has no address (the AI & dashboard page): this room reports to none.", file=out)
            return 1
        status = self._dashboard.status()
        print(f"Dashboard: {status['url']}", file=out)
        if status["connected"]:
            since = status.get("connected_since")
            when = f" since {time.strftime('%H:%M', time.localtime(since))}" if since else ""
            if status["has_key"]:
                print(f"Connected{when}, as device {status['device_id']}, with this room's own key.", file=out)
            else:
                print(f"Connected{when}, as device {status['device_id']}. The dashboard is from before device keys, and so is this "
                      "room's enrollment: once the dashboard is updated, the room needs a new token from its Provisioning page.",
                      file=out)
            return 0
        if status["problem"]:
            print(status["problem"], file=out)
            return 1
        if status["enrolled"]:
            print(f"Not connected now ({status['state']}): the dashboard does not answer at that address, or the network is down. "
                  f"The room keeps trying, {'with the key it has' if status['has_key'] else 'as the device it is enrolled as'}.",
                  file=out)
        else:
            print(f"Not enrolled yet ({status['state']}): the room is sending its enrollment token, and keeps trying.", file=out)
        return 1


    async def _https_check(self, out: TextIO) -> int:
        """HTTPS on the room's pages (spec 2026-11-29): a real connection to the room's own HTTPS port, as a screen that trusts the
        room's authority and nothing else, and what the certificate and the authority are. It has no command: it looks at the
        listener that is running."""
        room, port, problem, settings_only = self._https() if self._https is not None else (None, None, None, False)
        if room is None:
            print("HTTPS is turned off in this room's config (control.https_port): the room's pages are on plain HTTP only.", file=out)
            return 1
        if port is None:
            print(f"HTTPS is off: {problem or 'the room software has not opened it yet'}", file=out)
            print("The room's pages are on plain HTTP only.", file=out)
            return 1

        def connect() -> str:
            context = ssl.create_default_context(cafile=str(room.authority_file))
            context.minimum_version = ssl.TLSVersion.TLSv1_2   # as the room's listener: nothing older is offered or taken
            with socket.create_connection(("127.0.0.1", port), timeout=HTTPS_CONNECT_S) as raw:
                with context.wrap_socket(raw, server_hostname="127.0.0.1") as tls:
                    return tls.version() or "TLS"

        try:
            version = await asyncio.to_thread(connect)
        except ssl.SSLCertVerificationError as e:
            print(f"The room's certificate does not check against its own authority: {e.verify_message}.", file=out)
            print("Make a new authority (Security): every screen must then trust the room again.", file=out)
            return 1
        except (OSError, ssl.SSLError) as e:
            print(f"Port {port} did not answer over HTTPS: {e}", file=out)
            return 1
        status = room.status()
        now = self._now()
        code = 0
        print(f"HTTPS is on, port {port} ({version}): the room's certificate checks against its own authority.", file=out)
        names = [name for name in status["names"] if name != "localhost" and not name.startswith("127.")]
        ends = datetime.fromisoformat(status["certificate_until"])
        print(f"The certificate names {', '.join(names) or 'no address yet'}. It ends on {ends:%Y-%m-%d} (in {(ends - now).days} days); the "
              "room replaces it by itself before then, and when its address changes.", file=out)
        if status["left_out"]:
            print(f"Not in the certificate, because the authority signs for local names only: {', '.join(status['left_out'])}.", file=out)
        ends = datetime.fromisoformat(status["authority_until"])
        left = ends - now
        print(f"The authority ends on {ends:%Y-%m-%d} (in {left.days} days). Nothing renews it.", file=out)
        if left.days <= AUTHORITY_WARN_DAYS:
            print("Make a new authority soon (Security): every screen must then trust the room again.", file=out)
            code = 1
        print(f"The authority's fingerprint: {status['fingerprint']}", file=out)
        print("Settings is open over HTTPS only." if settings_only else
              "Settings answers plain HTTP too (Security: Settings over HTTPS only).", file=out)
        print("A screen is protected only when it opens the HTTPS address and trusts this authority.", file=out)
        return code


    async def _helpdesk_check(self, out: TextIO) -> int:
        """Report a problem (spec 2026-12-08): the helpdesk as Settings has it, reached as a report would be, and no ticket opened."""
        from croom.report import keys
        from croom.report.send import Sender

        config = self._load_config().helpdesk
        found = await asyncio.to_thread(keys.read, config.credentials_path)
        return await (self._helpdesk or Sender()).check(config, found, out)

    async def _building_check(self, out: TextIO) -> int:
        """Building systems over MQTT (spec 2026-12-07): what the running publisher knows. It opens no connection of its own."""
        service = self._building()
        if service is None:
            config = self._load_config().building
            if config.enabled and config.broker_host:
                print("Building systems over MQTT are on in the settings, but the room software has not started them yet: restart "
                      "the room software (Restart now, on the AI & dashboard page).", file=out)
            else:
                print("Building systems over MQTT are off, or have no broker (the AI & dashboard page): the room sends its state to "
                      "no broker.", file=out)
            return 1
        status = service.status()
        print(f"MQTT broker: {status['broker']}, port {status['port']}" + (f" ({status['where']})" if status.get("where") else ""),
              file=out)
        if status["user"]:
            print("Signed in with the user name in Settings and " + ("its password." if status["password"] else
                  "no password: save one in Settings if the broker asks for it."), file=out)
        else:
            print("No user name: the room connects without signing in.", file=out)
        if not status["connected"]:
            print(status["problem"] or "Not connected yet: the room keeps trying.", file=out)
            print("The room tries again after 5 seconds, then waits twice as long each time, up to a minute.", file=out)
            return 1
        since = status.get("since")
        when = f" since {time.strftime('%H:%M', time.localtime(since))}" if since else ""
        if status["tls"]:
            print(f"Connected{when}, with {status['tls']}: the broker's certificate and name were verified.", file=out)
        else:
            print(f"Connected{when}, with no encryption: the room's state crosses your network in the clear.", file=out)
        print(f"The room is {status['room']} to Home Assistant. It publishes, retained: {', '.join(status['topics'])}.", file=out)
        return 0


    async def _notes_send_check(self, out: TextIO) -> int:
        """Send a test to the meeting notes' destination (spec 2026-12-08 notes to your tools): one request, no tries."""
        from croom.notes import destination
        from croom.notes import keys as notes_keys
        config = self._load_config()
        notes = config.notes
        if not destination.offered(notes):
            print("Send the notes to is Nowhere else, or its address or user name is missing (the AI & dashboard page, Meeting notes): "
                  "the notes go nowhere but the room's own copy and the mail.", file=out)
            return 1
        address = destination.parse(notes.send_address)
        what = "WebDAV folder" if notes.send_kind == "webdav" else "Webhook"
        print(f"{what}: {address.host}, called “{destination.name_of(notes)}” on the table's card.", file=out)
        secret = (await asyncio.to_thread(notes_keys.read, notes.credentials_path)).get("send", "")
        sender = self._sender or destination.Sender()
        sent, code, host = await sender.test(notes, secret, config.room.name)
        if not sent:
            print(destination.words_of(code, host) + ".", file=out)
            if code in ("no_secret", "secret_refused"):
                print("The password or secret goes with the keys of the services (Type the keys, Upload or From USB stick).", file=out)
            return 1
        if notes.send_kind == "webdav":
            print("A short file named “Croom test, …” was left in the folder: the notes can be sent there. A file drop does not let "
                  "the room remove it.", file=out)
        else:
            print("A signed webhook of type meeting_notes.test, with no notes, was taken (a 2xx answer): the notes can be sent "
                  "there.", file=out)
        return 0

    async def _element_call_check(self, out: TextIO) -> int:
        """Element Call (task T-014): its servers and room account as Settings has them, and the Matrix sessions the room could not sign
        out yet (croom.meeting.element_call_kept), each without its token. It opens no connection."""
        from croom.links import jitsi_domains
        from croom.meeting import element_call_kept
        from croom.meeting.element_call_auth import read_account
        config = self._load_config()
        meeting = config.meeting
        ok = True
        if "element_call" not in (meeting.platforms or []):
            print("Element Call is not one of the room's platforms (the Meetings page): the room joins no Element Call call.", file=out)
            ok = False
        servers = jitsi_domains(meeting.element_call_domains)
        if servers:
            print(f"Element Call servers: {', '.join(servers)}", file=out)
        else:
            print("No Element Call servers are named (Element Call servers, on the Meetings page).", file=out)
            ok = False
        account = await asyncio.to_thread(read_account, meeting.element_call_credentials_path)
        if account is not None:
            print(f"Room account {account['user']} on {account['homeserver']}", file=out)
        else:
            print("No Element Call room account the room can read: upload it on the Meetings page (Element Call room account).",
                  file=out)
            ok = False
        try:
            path = element_call_kept.path_in(config.resolve_data_dir())
        except OSError as e:
            print(f"The room's data folder cannot be used ({e}): the sessions the room could not sign out are kept in memory only.",
                  file=out)
            return 1
        waiting = await asyncio.to_thread(element_call_kept.waiting, path)
        if not waiting:
            print("No Matrix session of the room's account is waiting to be signed out.", file=out)
            return 0 if ok else 1
        for one in waiting:
            try:
                since = datetime.fromisoformat(one["since"]).astimezone().strftime("%Y-%m-%d %H:%M")
            except ValueError:
                since = one["since"] or "an unknown time"
            guest = " A guest's: the room deactivates its account first." if one.get("guest") else ""
            print(f"Not signed out yet: the Matrix session of {one['user_id'] or 'the room'} (device {one['device_id'] or 'unknown'}) "
                  f"on {one['homeserver']}, kept since {since} ({one['reason'] or 'no reason kept'}).{guest}", file=out)
        print("The room tries again when it starts and before each Element Call join. The homeserver's administrator can sign these "
              "devices out now (in Synapse's admin API, or from any Matrix client signed in as the room's account); the room then "
              "forgets them at its next try.", file=out)
        if any(one.get("guest") for one in waiting):
            print("A guest's account can be deactivated by the homeserver's administrator now instead (in Synapse's admin API); the "
                  "room then forgets its session at its next try.", file=out)
        for homeserver in dict.fromkeys(one["homeserver"] for one in waiting if one["homeserver"] not in servers):
            print(f"{homeserver} is not one of the room's Element Call servers, so the room does not try it again: sign the device out "
                  f"there, then delete {path}.", file=out)
        return 1


def _platforms(meeting: Any) -> Optional[list]:
    """The platforms the running meetings were started with, or None when the service does not say."""
    config = getattr(meeting, "config", None)
    platforms = getattr(getattr(config, "meeting", None), "platforms", None)
    return list(platforms) if isinstance(platforms, (list, tuple)) else None
