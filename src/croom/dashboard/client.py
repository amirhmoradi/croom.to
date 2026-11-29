"""
Dashboard client for Croom devices.

Enrolls the device with the management dashboard over REST, then keeps a
WebSocket session open for authentication, heartbeats and status updates.

Protocol: docs/superpowers/specs/2026-09-24-agent-startup-and-dashboard-enrollment-design.md,
section 4.4, and docs/superpowers/specs/2026-11-29-dashboard-device-authentication-design.md.
Every WebSocket message is {"type": <string>, "payload": {...}}.

The room proves itself with a device key. The dashboard hands it out once, in
answer to the enrollment token, and keeps only a hash of it; the room keeps it
in the state file (mode 600, in the data directory), never in config.yaml, and
never writes it to the log.

A room enrolled before device keys has an id and no key. It speaks as rooms did
then (the id alone in auth, and in every message), so a dashboard that has not
been updated yet still takes it, and rooms and dashboard can be updated in
either order. A dashboard with device keys refuses it, in words the room logs
and shows (Settings › Check › Dashboard): it enrols again with a new token.

The room also tells the dashboard of its own devices, the table screen and the
door signs (docs/superpowers/specs/2026-11-29-room-devices-on-dashboard-design.md):
`room_devices`, sent once authenticated, again when the list changes, and every
5 minutes as a refresh. Only a dashboard that names the message in
auth_success's "accepts" is sent it, so an older dashboard hears nothing new.
"""

import asyncio
import hashlib
import inspect
import json
import logging
import os
import stat
import tempfile
import time
import uuid
from datetime import datetime, timezone
from enum import Enum
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional
from urllib.parse import urlsplit, urlunsplit

import aiohttp

from croom.core.config import Config
from croom.core.service import Service
from croom.dashboard.devices import MESSAGE as ROOM_DEVICES_MESSAGE
from croom.dashboard.devices import unchanging
from croom.meeting.providers.base import MeetingState
from croom.platform.capabilities import Capabilities
from croom.platform.detector import PlatformInfo

logger = logging.getLogger(__name__)

# The backend (src/croom-dashboard/backend/src/websocket/server.ts) drops a
# device after 60 seconds without a heartbeat.
MAX_HEARTBEAT_INTERVAL = 55.0
MIN_HEARTBEAT_INTERVAL = 5.0
AUTH_TIMEOUT_SECONDS = 15.0
INITIAL_BACKOFF_SECONDS = 5.0
MAX_BACKOFF_SECONDS = 60.0
# The room's own devices (croom.dashboard.devices): how often the room looks whether the list changed, which is also the most often
# it sends it (the dashboard takes one in 5 seconds from a connection), and how often it sends it again unchanged
DEVICES_CHECK_SECONDS = 15.0
DEVICES_REFRESH_SECONDS = 300.0
UNKNOWN_DEVICE_MESSAGE = "Unknown device"   # what a dashboard from before device keys says of an id it does not have
ENROLL_PATH = "/api/provisioning/enroll"
WEBSOCKET_PATH = "/ws"
# The codes of an auth_error that mean "this room's id and key are not accepted" (backend websocket/server.ts)
REFUSED_CODES = ("enrol_again", "invalid_credentials")

# What the room says when it cannot be the dashboard's, in words for the person at the table screen (Settings › Check › Dashboard)
# and for the log. Each ends with what to do.
ENROL_AGAIN_HELP = (
    "To enrol it again: create a new token for this room on the dashboard's Provisioning page, enter it on the table screen "
    "under Settings, then AI & dashboard, as the Enrollment token, save, and restart the room software."
)
NOT_ENROLLED = "The dashboard is on, but this room is not enrolled with it and has no enrollment token. " + ENROL_AGAIN_HELP
TOKEN_REFUSED = (
    "The dashboard refused this room's enrollment token: a token works once, and for a limited time. " + ENROL_AGAIN_HELP
)
NO_KEY_GIVEN = (
    "The dashboard enrolled this room without giving it a device key: the dashboard is from before device keys. The room reports "
    "to it as rooms did then; once the dashboard is updated, this room needs a new token from its Provisioning page."
)
KEY_REFUSED = "The dashboard refused this room. It said: {words} " + ENROL_AGAIN_HELP


def _version() -> str:
    # Imported lazily: croom/__init__.py imports the agent, which imports this
    # module while the package is still initializing.
    from croom import __version__
    return __version__


class ConnectionState(Enum):
    """WebSocket connection state."""
    DISCONNECTED = "disconnected"
    CONNECTING = "connecting"
    CONNECTED = "connected"
    RECONNECTING = "reconnecting"


class MessageType(Enum):
    """Dashboard message types."""
    # Device -> Dashboard
    AUTH = "auth"
    HEARTBEAT = "heartbeat"
    STATUS = "status"
    METRICS = "metrics"
    MEETING_EVENT = "meeting_event"
    ROOM_DEVICES = ROOM_DEVICES_MESSAGE     # only to a dashboard that names it in auth_success's "accepts"
    # Dashboard -> Device
    AUTH_SUCCESS = "auth_success"
    AUTH_ERROR = "auth_error"
    ERROR = "error"
    COMMAND = "command"
    # Device -> Dashboard, in answer to a command
    COMMAND_RESULT = "command_result"


class CommandError(Exception):
    """A dashboard command this room refuses or could not carry out, in words for the person at the dashboard."""


def websocket_url(dashboard_url: str) -> str:
    """Derive the WebSocket endpoint from the dashboard's base HTTP(S) URL."""
    parts = urlsplit(dashboard_url.strip())
    scheme = {"http": "ws", "https": "wss"}.get(parts.scheme, parts.scheme)
    path = parts.path.rstrip("/") + WEBSOCKET_PATH
    return urlunsplit((scheme, parts.netloc, path, "", ""))


def load_state(path: Path) -> Optional[Dict[str, Any]]:
    """Read the enrollment state file; None when missing or unreadable."""
    try:
        with open(path, "r", encoding="utf-8") as f:
            data = json.load(f)
    except FileNotFoundError:
        return None
    except (OSError, ValueError) as e:
        logger.warning(f"Ignoring unreadable dashboard state file {path}: {e}")
        return None
    if not isinstance(data, dict):
        return None
    _keep_private(Path(path))
    return data


def _keep_private(path: Path) -> None:
    """The state file holds the room's device key: one that came back readable by others (copied from a backup, say) is closed again."""
    try:
        mode = stat.S_IMODE(path.stat().st_mode)
        if mode & 0o077:
            os.chmod(path, 0o600)
            logger.warning(f"The dashboard state file {path} was readable by other users (mode {mode:o}): set to 600")
    except OSError as e:
        logger.warning(f"Could not check the permissions of the dashboard state file {path}: {e}")


def token_fingerprint(token: str) -> str:
    """A short digest of an enrollment token, kept with the enrollment it bought: the room can then tell a token it has used from a new
    one, without keeping the token."""
    return hashlib.sha256(token.encode("utf-8")).hexdigest()[:16]


def save_state(path: Path, state: Dict[str, Any]) -> None:
    """Write the enrollment state file atomically with mode 0600."""
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(dir=path.parent, prefix=f".{path.name}.", suffix=".tmp")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            json.dump(state, f, indent=2)
        os.chmod(tmp_name, 0o600)
        os.replace(tmp_name, path)
    except BaseException:
        try:
            os.unlink(tmp_name)
        except OSError:
            pass
        raise


def clear_state(path: Path) -> None:
    """Delete the enrollment state file if it exists."""
    try:
        Path(path).unlink()
    except FileNotFoundError:
        pass


class DashboardClient(Service):
    """
    Dashboard connection service ("dashboard" under the ServiceManager).

    Handles enrollment, WebSocket authentication, heartbeats, status updates
    and reconnection with capped exponential backoff.
    """

    def __init__(self, config: Optional[Dict[str, Any]] = None, meeting: Any = None):
        """
        Args:
            config: Client configuration with:
                - url: Base HTTP(S) URL of the dashboard backend (default http://localhost:3001)
                - enrollment_token: One-time token from the dashboard's Provisioning page
                - room_name: Room display name (default "Conference Room")
                - device_info: Dict sent as deviceInfo when enrolling
                - heartbeat_interval: Seconds between heartbeats (default 30, clamped to 55)
                - state_file: Path of the enrollment state file (default ./dashboard-state.json)
                - initial_backoff / max_backoff: Reconnect delays in seconds (default 5 / 60)
                - auth_timeout: Seconds to wait for the dashboard's reply to auth (default 15)
                - devices_check_interval / devices_refresh_interval: Seconds between two looks at the room's own devices, and
                  between two sends of an unchanged list (default 15 / 300)
            meeting: The meeting service, whose calls go to the dashboard's meeting stats (None: no calls are reported)
        """
        super().__init__("dashboard")
        self.config = config or {}
        self._url = str(self.config.get("url", "http://localhost:3001")).strip().rstrip("/")
        self._enrollment_token = self.config.get("enrollment_token") or ""
        self._room_name = self.config.get("room_name", "Conference Room")
        self._device_info: Dict[str, Any] = self.config.get("device_info") or {"name": self._room_name}
        self._heartbeat_interval = self._clamp_heartbeat(self.config.get("heartbeat_interval", 30))
        self._state_file = Path(self.config.get("state_file", "dashboard-state.json"))
        self._initial_backoff = float(self.config.get("initial_backoff", INITIAL_BACKOFF_SECONDS))
        self._max_backoff = float(self.config.get("max_backoff", MAX_BACKOFF_SECONDS))
        self._auth_timeout = float(self.config.get("auth_timeout", AUTH_TIMEOUT_SECONDS))
        self._devices_check = float(self.config.get("devices_check_interval", DEVICES_CHECK_SECONDS))
        self._devices_refresh = float(self.config.get("devices_refresh_interval", DEVICES_REFRESH_SECONDS))

        self._device_id: Optional[str] = None
        self._device_key: Optional[str] = None           # the room's proof of who it is: never logged, never in a message but auth
        self._token_fingerprint: Optional[str] = None    # of the token the key was got with (token_fingerprint)
        self._state_read = False
        self._refused = False                           # the dashboard does not accept the id and key the room has
        self._problem: Optional[str] = None              # why the room is not the dashboard's, in words; None while all is well
        self._connected_at: Optional[float] = None       # time.time() of the authentication the open session began with
        self._connection_state = ConnectionState.DISCONNECTED
        self._running = False
        self._backoff = self._initial_backoff

        self._session: Optional[aiohttp.ClientSession] = None
        self._ws: Optional[aiohttp.ClientWebSocketResponse] = None
        self._connection_task: Optional[asyncio.Task] = None
        self._heartbeat_task: Optional[asyncio.Task] = None
        self._devices_source: Optional[Callable[[], Dict[str, Any]]] = None    # the room's own devices, as a room_devices payload
        self._devices_task: Optional[asyncio.Task] = None
        self._accepts: frozenset = frozenset()          # the messages beyond the first protocol's that this dashboard said it takes

        self._command_handlers: Dict[str, Callable] = {}
        self._command_tasks: set = set()
        self._on_connected: List[Callable] = []
        self._on_disconnected: List[Callable] = []
        self._on_config_update: List[Callable[[Dict], None]] = []

        # The call the room is in as the dashboard knows it, (id, platform): its joined and its left carry the one id, which the
        # dashboard pairs into the call's length (backend routes/metrics.ts, pairMeetings)
        self._meeting = meeting
        self._call: Optional[tuple] = None
        self._reports: set = set()
        if meeting is not None:
            meeting.add_state_callback(self._on_meeting_state)

    @staticmethod
    def _clamp_heartbeat(value: Any) -> float:
        interval = float(value)
        if interval > MAX_HEARTBEAT_INTERVAL:
            logger.warning(
                f"heartbeat_interval {interval:.0f}s exceeds the dashboard timeout; "
                f"using {MAX_HEARTBEAT_INTERVAL:.0f}s"
            )
            return MAX_HEARTBEAT_INTERVAL
        if interval < MIN_HEARTBEAT_INTERVAL:
            logger.warning(
                f"heartbeat_interval {interval:g}s is below the minimum; "
                f"using {MIN_HEARTBEAT_INTERVAL:g}s (every heartbeat is a dashboard database write)"
            )
            return MIN_HEARTBEAT_INTERVAL
        return interval

    @classmethod
    def from_config(
        cls,
        config: Config,
        platform_info: PlatformInfo,
        capabilities: Capabilities,
        meeting: Any = None,
    ) -> "DashboardClient":
        """Build the client from the agent's Config plus detected platform and capabilities."""
        return cls(meeting=meeting, config={
            "url": config.dashboard.url,
            "enrollment_token": config.dashboard.enrollment_token,
            "room_name": config.room.name,
            "heartbeat_interval": config.dashboard.heartbeat_interval_seconds,
            "state_file": str(config.resolve_data_dir() / "dashboard-state.json"),
            "device_info": {
                "name": config.room.name,
                "platform": platform_info.device.value,
                "softwareVersion": _version(),
                "capabilities": capabilities.to_dict(),
            },
        })

    # ------------------------------------------------------------------
    # Properties
    # ------------------------------------------------------------------

    @property
    def connection_state(self) -> ConnectionState:
        """WebSocket connection state (Service.state is the lifecycle state)."""
        return self._connection_state

    @property
    def device_id(self) -> Optional[str]:
        """Device id assigned by the dashboard, or None before enrollment."""
        return self._device_id

    @property
    def is_connected(self) -> bool:
        return (
            self._connection_state == ConnectionState.CONNECTED
            and self._ws is not None
            and not self._ws.closed
        )

    @property
    def problem(self) -> Optional[str]:
        """Why the room is not the dashboard's (refused, not enrolled), in words that end with what to do; None while there is none."""
        return self._problem

    def status(self) -> Dict[str, Any]:
        """Where the room stands with the dashboard, for Settings › Check › Dashboard. The device key is never part of it."""
        return {
            "url": self._url,
            "state": self._connection_state.value,
            "connected": self.is_connected,
            "connected_since": self._connected_at if self.is_connected else None,
            "device_id": self._device_id,
            "enrolled": bool(self._device_id),
            "has_key": bool(self._device_key),      # False for a room enrolled before device keys, which has only its id
            "problem": self._problem,
        }

    def _set_problem(self, words: Optional[str]) -> None:
        """Keep why the room is not the dashboard's, and log it when it changes: once, not at every retry."""
        if words and words != self._problem:
            logger.error(words)
        self._problem = words

    # ------------------------------------------------------------------
    # Lifecycle
    # ------------------------------------------------------------------

    async def start(self) -> None:
        await self.connect()

    async def stop(self) -> None:
        await self.disconnect()

    async def connect(self) -> bool:
        """Start the background connection loop and return immediately."""
        if self._running:
            return self.is_connected
        self._running = True
        self._backoff = self._initial_backoff
        self._session = aiohttp.ClientSession()
        self._connection_task = asyncio.create_task(self._connection_loop())
        return self.is_connected

    async def disconnect(self) -> None:
        """Report offline, stop the loops and close the socket and session."""
        if not self._running:
            return
        self._running = False
        await self._cancel(self._heartbeat_task)
        self._heartbeat_task = None
        await self._cancel(self._devices_task)
        self._devices_task = None
        if self.is_connected:
            await self.send_status("offline")
        await self._cancel(self._connection_task)
        self._connection_task = None
        if self._ws is not None and not self._ws.closed:
            await self._ws.close()
        self._ws = None
        if self._session is not None:
            await self._session.close()
            self._session = None
        self._connection_state = ConnectionState.DISCONNECTED

    @staticmethod
    async def _cancel(task: Optional[asyncio.Task]) -> None:
        if task is None or task.done() or task is asyncio.current_task():
            return
        task.cancel()
        try:
            await task
        except (asyncio.CancelledError, Exception):
            pass

    # ------------------------------------------------------------------
    # Connection loop
    # ------------------------------------------------------------------

    async def _connection_loop(self) -> None:
        while self._running:
            try:
                if not await self._ensure_enrolled():
                    if not self._enrollment_token:
                        return  # nothing to do until a token is configured
                    raise ConnectionError("enrollment failed")
                self._connection_state = ConnectionState.CONNECTING
                await self._run_session()
            except asyncio.CancelledError:
                raise
            except Exception as e:
                logger.warning(f"Dashboard connection error: {e}")
            if not self._running:
                break
            self._connection_state = ConnectionState.RECONNECTING
            logger.info(f"Retrying dashboard connection in {self._backoff:.0f}s")
            await asyncio.sleep(self._backoff)
            self._backoff = min(self._backoff * 2, self._max_backoff)
        self._connection_state = ConnectionState.DISCONNECTED

    def _read_state(self) -> None:
        """Take the room's id and key from the state file, once. A file for another dashboard is not this one's enrollment; a file
        with an id and no key is an enrollment from before device keys."""
        self._state_read = True
        state = load_state(self._state_file)
        if not state or not state.get("device_id") or state.get("dashboard_url") != self._url:
            return
        self._device_id = state["device_id"]
        self._token_fingerprint = state.get("token_fingerprint")
        if isinstance(state.get("device_key"), str) and state["device_key"]:
            self._device_key = state["device_key"]
            logger.info(f"Using enrolled device id {self._device_id}")
        else:
            logger.info(f"Using enrolled device id {self._device_id}, from before device keys: the room has no key for it")

    async def _ensure_enrolled(self) -> bool:
        """Load or obtain the room's id and key. False when enrollment is not possible."""
        if not self._state_read:
            self._read_state()
        if self._device_id and not self._refused:
            # With its key. Or with the id alone, as rooms enrolled before device keys always did: a dashboard from before keys
            # takes that, and one with keys answers in words what to do (_on_auth_error), which is the next thing the room says.
            return True
        token = self._enrollment_token
        if token and (not self._device_key or token_fingerprint(token) != self._token_fingerprint):
            return await self._enroll()       # a token the room has not used with this dashboard's keys: the way in, or back in
        if self._device_key:
            # Refused, and no new token to enrol with. The key is kept and tried again at each retry: a dashboard put back from
            # a backup knows it again. The words are in the log and on Settings › Check › Dashboard meanwhile.
            return True
        if self._problem is None:      # a room refused for having no key keeps the dashboard's words about it
            self._set_problem(NOT_ENROLLED)
        return False

    async def _enroll(self) -> bool:
        url = f"{self._url}{ENROLL_PATH}"
        payload = {"token": self._enrollment_token, "deviceInfo": self._device_info}
        logger.info(f"Enrolling with dashboard at {url}")
        try:
            async with self._session.post(
                url, json=payload, timeout=aiohttp.ClientTimeout(total=30)
            ) as response:
                if response.status != 200:
                    body = (await response.text())[:200]
                    logger.error(f"Enrollment rejected by dashboard ({response.status}): {body}")
                    # The token is not one that waits (409: a dashboard before device keys). A room the dashboard has just
                    # refused for having no key goes on saying that: the dashboard's words already say to get a new token
                    if response.status in (401, 409) and not self._refused:
                        self._set_problem(TOKEN_REFUSED)
                    return False
                data = await response.json()
        except (aiohttp.ClientError, asyncio.TimeoutError, OSError, ValueError) as e:
            logger.error(f"Enrollment request failed: {e}")
            return False
        # The answer holds the device key: it is never logged, whole or in part
        device_id = data.get("deviceId") if isinstance(data, dict) else None
        if not device_id:
            logger.error("Enrollment response did not include a deviceId")
            return False
        device_key = data.get("deviceKey")
        if not isinstance(device_key, str) or not device_key:
            device_key = None      # a dashboard from before device keys: the room is its room as rooms were then
            logger.warning(NO_KEY_GIVEN)
        reported = data.get("websocketUrl")
        if reported and reported != websocket_url(self._url):
            logger.info(
                f"Dashboard reports WebSocket URL {reported}; "
                f"using {websocket_url(self._url)} derived from dashboard.url"
            )
        self._device_id = device_id
        self._device_key = device_key
        self._token_fingerprint = token_fingerprint(self._enrollment_token)
        self._refused = False
        state = {
            "device_id": device_id,
            "dashboard_url": self._url,
            "enrolled_at": datetime.now(timezone.utc).isoformat(),
            "token_fingerprint": self._token_fingerprint,
        }
        if device_key is not None:
            state["device_key"] = device_key
        save_state(self._state_file, state)
        self._set_problem(None)
        logger.info(f"Enrolled with dashboard as device {device_id}"
                    + (f"; its key is kept in {self._state_file}" if device_key is not None else ""))
        return True

    async def _run_session(self) -> None:
        """Hold one WebSocket session until it closes."""
        ws_url = websocket_url(self._url)
        logger.info(f"Connecting to dashboard: {ws_url}")
        async with self._session.ws_connect(ws_url, heartbeat=20) as ws:
            self._ws = ws
            try:
                # The one message that carries the key. The dashboard closes a connection that has not sent it within 10 seconds.
                # A room enrolled before device keys has none to send: the id alone, as it always sent
                auth = {"deviceId": self._device_id}
                if self._device_key:
                    auth["deviceKey"] = self._device_key
                await self._send(MessageType.AUTH, auth)
                # The backend answers auth with auth_success or auth_error (after its welcome). A silent
                # peer (broken proxy, backend catch-all) must not hold the session open.
                loop = asyncio.get_running_loop()
                deadline = loop.time() + self._auth_timeout
                while self._connection_state != ConnectionState.CONNECTED:
                    try:
                        message = await asyncio.wait_for(ws.receive(), timeout=max(deadline - loop.time(), 0))
                    except asyncio.TimeoutError:
                        logger.warning(
                            f"No authentication reply from the dashboard within {self._auth_timeout:g}s"
                        )
                        return
                    if not await self._handle_ws_message(message):
                        return
                async for message in ws:
                    if not await self._handle_ws_message(message):
                        break
            finally:
                was_connected = self._connection_state == ConnectionState.CONNECTED
                self._ws = None
                await self._cancel(self._heartbeat_task)
                self._heartbeat_task = None
                await self._cancel(self._devices_task)
                self._devices_task = None
                for task in list(self._command_tasks):    # a command that was still running has nobody to answer
                    await self._cancel(task)
                self._connection_state = ConnectionState.DISCONNECTED
                if was_connected:
                    logger.warning("Dashboard connection closed")
                    self._fire(self._on_disconnected)

    # ------------------------------------------------------------------
    # Incoming messages
    # ------------------------------------------------------------------

    async def _handle_ws_message(self, message: aiohttp.WSMessage) -> bool:
        """Dispatch one WebSocket frame. Returns False when the session should end."""
        if message.type == aiohttp.WSMsgType.TEXT:
            return await self._handle_text(message.data)
        if message.type in (
            aiohttp.WSMsgType.CLOSE,
            aiohttp.WSMsgType.CLOSING,
            aiohttp.WSMsgType.CLOSED,
            aiohttp.WSMsgType.ERROR,
        ):
            return False
        return True

    async def _handle_text(self, raw: str) -> bool:
        """Handle one text frame. Returns False when the session should end."""
        try:
            data = json.loads(raw)
        except ValueError:
            logger.warning(f"Ignoring malformed dashboard message: {raw[:100]!r}")
            return True
        if not isinstance(data, dict):
            logger.warning("Ignoring non-object dashboard message")
            return True
        msg_type = data.get("type", "")
        payload = data.get("payload") or {}
        if not isinstance(payload, dict):
            payload = {}
        if msg_type == MessageType.AUTH_SUCCESS.value:
            await self._on_auth_success(payload)
        elif msg_type == MessageType.AUTH_ERROR.value:
            self._on_auth_error(str(payload.get("code", "")), str(payload.get("message", "")))
            return False
        elif msg_type == MessageType.ERROR.value:
            logger.error(f"Dashboard error: {payload.get('message', '')}")
            if self._connection_state != ConnectionState.CONNECTED:
                logger.warning("Dashboard rejected the session before authentication; reconnecting")
                return False
        elif msg_type == MessageType.COMMAND.value:
            if self._connection_state == ConnectionState.CONNECTED:    # only from the dashboard the room has authenticated with
                # Carried out beside the session, which goes on reading (and answering the socket's pings) meanwhile
                task = asyncio.get_running_loop().create_task(self._handle_command(payload))
                self._command_tasks.add(task)
                task.add_done_callback(self._command_tasks.discard)
        else:
            logger.debug(f"Ignoring dashboard message type {msg_type!r}")
        return True

    async def _on_auth_success(self, payload: Dict[str, Any]) -> None:
        self._backoff = self._initial_backoff
        self._connection_state = ConnectionState.CONNECTED
        self._connected_at = time.time()
        self._refused = False
        self._set_problem(None)
        logger.info(f"Authenticated with dashboard as device {self._device_id}")
        self._fire(self._on_connected)
        config = payload.get("config")
        if isinstance(config, dict):
            self._fire(self._on_config_update, config)
        await self.send_status(
            "online", f"croom {_version()} on {self._device_info.get('platform', 'unknown')}"
        )
        await self._cancel(self._heartbeat_task)
        self._heartbeat_task = asyncio.create_task(self._heartbeat_loop())
        # What this dashboard takes beyond the first protocol's messages. One from before it said so takes none of them
        accepts = payload.get("accepts")
        self._accepts = frozenset(name for name in accepts if isinstance(name, str)) if isinstance(accepts, list) else frozenset()
        await self._cancel(self._devices_task)
        self._devices_task = None
        if self._devices_source is not None:
            if ROOM_DEVICES_MESSAGE in self._accepts:
                self._devices_task = asyncio.create_task(self._devices_loop())
            else:
                logger.info("This dashboard does not take the room's list of its own devices (it is from before it did): none is sent")

    def _on_auth_error(self, code: str, message: str) -> None:
        """The dashboard refused the room's id and key. They are kept (the state file is not deleted on a dashboard's say-so): the
        room enrols again when it is given a token it has not used, and says what to do until then."""
        if code in REFUSED_CODES or message == UNKNOWN_DEVICE_MESSAGE:
            self._refused = True
            self._set_problem(KEY_REFUSED.format(words=message or code))
        else:
            logger.error(f"Dashboard authentication failed: {message or code}")

    async def _handle_command(self, payload: Dict[str, Any]) -> None:
        """Carry out one command of the dashboard's and acknowledge it: {"requestId", "success", "data"} or {..., "error"} in words.
        The room does what it has a handler for and nothing else."""
        command = str(payload.get("command", ""))
        request_id = payload.get("requestId")
        params = payload.get("params")
        handler = self._command_handlers.get(command)
        result: Dict[str, Any]
        if handler is None:
            logger.warning(f"No handler for dashboard command {command!r}")
            result = {"success": False, "error": f"This room does not know the command {command[:50]!r}"}
        else:
            try:
                data = handler(params if isinstance(params, dict) else {})
                if inspect.isawaitable(data):
                    data = await data
                result = {"success": True}
                if isinstance(data, dict):
                    result["data"] = data
                logger.info(f"Dashboard command {command!r} done")
            except CommandError as e:
                logger.warning(f"Dashboard command {command!r} refused: {e}")
                result = {"success": False, "error": str(e)}
            except Exception as e:
                logger.error(f"Dashboard command {command!r} failed: {e}")
                result = {"success": False, "error": f"The room could not do it ({type(e).__name__}): see the room's log"}
        if isinstance(request_id, str) and request_id:
            await self._send(MessageType.COMMAND_RESULT, {"requestId": request_id, **result})

    def _fire(self, callbacks: List[Callable], *args: Any) -> None:
        for callback in list(callbacks):
            try:
                callback(*args)
            except Exception as e:
                logger.error(f"Dashboard callback error: {e}")

    async def _heartbeat_loop(self) -> None:
        try:
            while self._running and self.is_connected:
                await asyncio.sleep(self._heartbeat_interval)
                if not self.is_connected:
                    break
                await self._send(MessageType.HEARTBEAT, self._named({}))
        except asyncio.CancelledError:
            pass

    async def _devices_loop(self) -> None:
        """Tell the dashboard of the room's own devices: now, then whenever the list has changed (looked at every
        DEVICES_CHECK_SECONDS, so never sent more often than that), and every DEVICES_REFRESH_SECONDS when it has not. A list that
        could not be sent is tried again at the next look."""
        loop = asyncio.get_running_loop()
        sent: Optional[str] = None
        sent_at = 0.0
        failed = False
        try:
            while self._running and self.is_connected:
                payload, what = None, None
                try:
                    payload = self._devices_source()
                    what = unchanging(payload)      # the list without its ages: what a change is a change of
                    failed = False
                except Exception as e:
                    if not failed:      # once, not at every look
                        logger.error(f"The room's own devices could not be listed for the dashboard: {type(e).__name__}: {e}")
                    failed = True
                if what is not None and (what != sent or loop.time() - sent_at >= self._devices_refresh):
                    if await self._send(MessageType.ROOM_DEVICES, self._named(payload)):
                        sent, sent_at = what, loop.time()
                await asyncio.sleep(self._devices_check)
        except asyncio.CancelledError:
            pass

    # ------------------------------------------------------------------
    # Outgoing messages
    # ------------------------------------------------------------------

    def _named(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        """A message's payload as this room sends it. With its key, no message but auth names the device: the dashboard records
        what a connection sends for the device that authenticated on it. Without one (enrolled before device keys) every message
        names it, as a dashboard from before keys needs."""
        return payload if self._device_key else {"deviceId": self._device_id, **payload}

    async def _send(self, msg_type: MessageType, payload: Dict[str, Any]) -> bool:
        ws = self._ws
        if ws is None or ws.closed:
            logger.debug(f"Not connected to dashboard; dropping {msg_type.value}")
            return False
        try:
            await ws.send_str(json.dumps({"type": msg_type.value, "payload": payload}))
            return True
        except Exception as e:
            logger.error(f"Failed to send {msg_type.value} to dashboard: {e}")
            return False

    async def send_status(self, status: str, message: Optional[str] = None) -> bool:
        """Send a status update: status is 'online', 'offline' or 'error'."""
        payload: Dict[str, Any] = {"status": status}
        if message:
            payload["message"] = message
        return await self._send(MessageType.STATUS, self._named(payload))

    async def send_metrics(self, metrics_type: str, data: Dict[str, Any]) -> bool:
        """Send one metrics record of the given type."""
        return await self._send(MessageType.METRICS, self._named({"type": metrics_type, "data": data}))

    async def send_meeting_event(self, event: str, meeting_id: str, platform: str) -> bool:
        """Send a meeting event: event is 'joined' or 'left'."""
        return await self._send(
            MessageType.MEETING_EVENT,
            self._named({"event": event, "meetingId": meeting_id, "platform": platform}),
        )

    def _on_meeting_state(self, state: MeetingState) -> None:
        """The meeting service's state callback: a call that connects is "joined", and its end (idle, or an error) is "left".
        A state can come more than once (the meeting service hands each on once per join it has had), so each is sent once."""
        if state == MeetingState.CONNECTED and self._call is None:
            info = getattr(self._meeting, "current_meeting", None)
            self._call = (uuid.uuid4().hex, getattr(info, "platform", None) or "unknown")
            self._report("joined")
        elif state in (MeetingState.IDLE, MeetingState.ERROR) and self._call is not None:
            self._report("left")
            self._call = None

    def _report(self, event: str) -> None:
        # ponytail: an event is dropped while the dashboard is out of reach (the call then is not counted); queue them if rooms lose it often
        task = asyncio.get_running_loop().create_task(self.send_meeting_event(event, *self._call))
        self._reports.add(task)
        task.add_done_callback(self._reports.discard)

    # ------------------------------------------------------------------
    # Callbacks
    # ------------------------------------------------------------------

    def register_command(self, command: str, handler: Callable) -> None:
        """Register a handler for a dashboard 'command' message (sync or async). It is given the command's params (a dict) and
        answers a dict for the dashboard, or raises CommandError with the words of its refusal."""
        self._command_handlers[command] = handler
        logger.debug(f"Registered command handler: {command}")

    def report_devices(self, source: Callable[[], Dict[str, Any]]) -> None:
        """Give the client the room's own devices to tell the dashboard of: `source` answers the payload of a room_devices
        message as things are now (croom.dashboard.devices.room_devices). It is asked every DEVICES_CHECK_SECONDS while the room
        is connected to a dashboard that takes the message."""
        self._devices_source = source

    def on_connected(self, callback: Callable) -> None:
        """Register a callback for a successful authentication."""
        self._on_connected.append(callback)

    def on_disconnected(self, callback: Callable) -> None:
        """Register a callback for a lost connection."""
        self._on_disconnected.append(callback)

    def on_config_update(self, callback: Callable[[Dict], None]) -> None:
        """Register a callback for the config delivered with auth_success."""
        self._on_config_update.append(callback)
