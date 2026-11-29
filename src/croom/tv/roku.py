"""A Roku TV (TCL, Hisense, Sharp, onn and others sell them), told what to do through Roku's External Control Protocol:
plain HTTP on port 8060, adapted to the room's TV client interface.

Reference: Roku's "External Control Protocol (ECP)" developer page, and ctalkington/python-rokuecp for what a TV answers in
practice (its power modes, its inputs as apps of type "tvin"). There is nothing to accept on the TV: it answers anyone on its
network while its setting "Control by mobile apps" allows it. What stands for the pairing is the TV's serial number, so that
another Roku that is later given the same address is not taken for the room's TV.

The TV says whether it is on and which input or app it shows. It does not say its volume or whether it is muted.
"""

import asyncio
import contextlib
import logging
import re
import xml.etree.ElementTree as ET
from types import SimpleNamespace
from typing import Any, Dict, List, Optional

import aiohttp
from yarl import URL

from croom.tv.client import StateCallback
from croom.tv.errors import TvError
from croom.tv.names import one_line

logger = logging.getLogger(__name__)

PORT = 8060
MAX_ANSWER_BYTES = 262144           # a TV's list of apps is a few kilobytes
ALLOW = ("switch Control by mobile apps to Enabled on the TV (Settings › System › Advanced system settings › "
         "Control by mobile apps)")

_KEYS = {
    "LEFT": "Left", "RIGHT": "Right", "UP": "Up", "DOWN": "Down", "ENTER": "Select", "BACK": "Back", "HOME": "Home",
    "INFO": "Info", "PLAY": "Play", "PAUSE": "Play", "REWIND": "Rev", "FASTFORWARD": "Fwd",
    "MUTE": "VolumeMute", "VOLUMEUP": "VolumeUp", "VOLUMEDOWN": "VolumeDown",
    "CHANNELUP": "ChannelUp", "CHANNELDOWN": "ChannelDown", "POWER": "Power",
    **{str(number): f"Lit_{number}" for number in range(10)},
}
_HDMI = re.compile(r"tvinput\.hdmi([1-9][0-9]?)")
_APP_ID = re.compile(r"[\w.]{1,64}")


class RokuPairError(ConnectionRefusedError):
    """What answers at the TV's address is not the TV the room was set up with."""


def parsed(page: str, root: str) -> ET.Element:
    """One of the TV's answers as XML, when it is the one that was asked for. Nothing in it is expanded."""
    if "<!DOCTYPE" in page or "<!ENTITY" in page:
        raise ValueError("the answer is not plain XML")
    element = ET.fromstring(page)
    if element.tag != root:
        raise ValueError(f"the answer is not a {root}")
    return element


def device_info(page: str) -> Dict[str, str]:
    """`/query/device-info` as a dictionary of its fields."""
    return {child.tag: (child.text or "").strip() for child in parsed(page, "device-info")}


def name_of(info: Dict[str, str]) -> str:
    """What the TV is called: the name its owner gave it, else the one it gives itself."""
    return one_line(info.get("user-device-name") or info.get("friendly-device-name") or info.get("default-device-name"))


def mac_of(info: Dict[str, str]) -> str:
    """The address of the network interface the TV is using, for Wake-on-LAN."""
    wired = info.get("network-type", "").casefold() == "ethernet"
    return info.get("ethernet-mac" if wired else "wifi-mac", "")


class RokuClient:
    """The TV's HTTP service, asked now and then what the TV shows, owned by the TV service."""

    supported_keys = frozenset(_KEYS)
    POLL_INTERVAL = 5.0
    TIMEOUT = 3.0
    CLOSE_TIMEOUT = .5
    KEY_DELAY = .15

    def __init__(self, host: str, key: Optional[str], port: int = PORT):
        self.host, self.port = host, port
        self.client_key = key
        self.tv_info = SimpleNamespace(hello_info={}, system_info={})
        self.tv_state = SimpleNamespace(
            power_state={}, is_on=None, volume=None, muted=None, current_input=None,
            current_app_id=None, current_channel={}, channel_number=None, channels=[], inputs={},
        )
        self._session: Optional[aiohttp.ClientSession] = None
        self._alive = False
        self._poller: Optional[asyncio.Task] = None
        self._callbacks: List[StateCallback] = []
        self._apps: List[Dict[str, str]] = []

    def _url(self, path: str) -> URL:
        return URL.build(scheme="http", host=self.host, port=self.port, path="/" + path)

    async def _ask(self, method: str, path: str) -> str:
        """One request to the TV, and its answer as text. A redirect is not followed and a long answer is not read: the TV is
        asked at its own address and nowhere else."""
        if self._session is None:
            raise ConnectionError("The Roku TV is disconnected")
        async with self._session.request(method, self._url(path), allow_redirects=False) as response:
            if response.status in (401, 403):
                raise TvError(f"The Roku TV refused that: {ALLOW}")
            if response.status not in (200, 202, 204):
                raise ConnectionError(f"The Roku TV answered {response.status}")
            body = await response.content.read(MAX_ANSWER_BYTES + 1)
            if len(body) > MAX_ANSWER_BYTES:
                raise ConnectionError("The Roku TV answered with more than can be read")
            return body.decode("utf-8", errors="replace")

    async def connect(self) -> bool:
        if self.is_connected():
            with contextlib.suppress(aiohttp.ClientError, asyncio.TimeoutError, ConnectionError, ValueError):
                await self._refresh()
                return True
        await self.disconnect()
        self._session = aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=self.TIMEOUT))
        try:
            try:
                info = device_info(await self._ask("GET", "query/device-info"))
            except (ValueError, ET.ParseError) as e:
                raise ConnectionError("What answers at the TV's address is not a Roku") from e
            serial = info.get("serial-number") or info.get("device-id") or ""
            if not serial:
                raise ConnectionError("The Roku TV did not say which TV it is")
            if self.client_key is not None and self.client_key != serial:
                raise RokuPairError("Another Roku answers at the TV's address")
            if info.get("ecp-setting-mode", "enabled").casefold() in ("limited", "disabled"):
                raise TvError(f"The Roku TV does not take commands from the network: {ALLOW}")
            self.client_key = serial
            self._alive = True
            self._take_info(info)
            await self._read_apps()
            if self.tv_state.is_on:
                await self._read_active()
        except BaseException:
            await self.disconnect()
            raise
        self._poller = asyncio.create_task(self._poll())
        return True

    async def disconnect(self) -> None:
        self._alive = False
        session, self._session = self._session, None
        poller, self._poller = self._poller, None
        self.tv_state.power_state = {}
        self.tv_state.is_on = False
        if poller and poller is not asyncio.current_task():
            poller.cancel()
            with contextlib.suppress(asyncio.CancelledError, Exception):
                await asyncio.wait_for(asyncio.gather(poller, return_exceptions=True), self.CLOSE_TIMEOUT)
        if session is not None:
            with contextlib.suppress(Exception):
                await asyncio.wait_for(session.close(), self.CLOSE_TIMEOUT)

    def is_connected(self) -> bool:
        return bool(self._alive and self._session is not None and not self._session.closed)

    async def register_state_update_callback(self, callback: StateCallback) -> None:
        if callback not in self._callbacks:
            self._callbacks.append(callback)

    async def _notify(self) -> None:
        for callback in self._callbacks:
            try:
                await asyncio.wait_for(callback(self.tv_state), self.CLOSE_TIMEOUT)
            except Exception:
                logger.debug("Roku state callback failed", exc_info=True)

    def _take_info(self, info: Dict[str, str]) -> None:
        name = name_of(info)
        model = one_line(" ".join(part for part in (info.get("vendor-name"), info.get("model-name")) if part))
        self.tv_info.hello_info = {"deviceName": name} if name else {}
        self.tv_info.system_info = {"modelName": model} if model else {}
        mode = info.get("power-mode", "")
        # PowerOn is on. DisplayOff, Ready, Headless and PowerOff are the ways a Roku TV is not showing a picture.
        power: Dict[str, Any] = {"state": "Active" if mode == "PowerOn" else "Active Standby"} if mode else {}
        self.tv_state.power_state = power
        self.tv_state.is_on = power["state"] == "Active" if power else None
        if not self.tv_state.is_on:
            self.tv_state.current_input = self.tv_state.current_app_id = None

    async def _read_apps(self) -> None:
        """The TV's inputs and apps. Its HDMI sockets are apps of type "tvin", named as the person at the TV named them."""
        inputs: Dict[str, Dict[str, str]] = {}
        apps: List[Dict[str, str]] = []
        with contextlib.suppress(ValueError, ET.ParseError):
            for app in parsed(await self._ask("GET", "query/apps"), "apps").iter("app"):
                ident, title = app.get("id") or "", one_line(app.text)
                socket = _HDMI.fullmatch(ident)
                if socket:
                    name = f"HDMI_{socket.group(1)}"
                    inputs[name] = {"id": name, "label": title or name.replace("_", " ")}
                elif ident and app.get("type") != "tvin" and _APP_ID.fullmatch(ident):
                    apps.append({"id": ident, "title": title or ident})
        self.tv_state.inputs = dict(sorted(inputs.items(), key=lambda item: int(item[0][5:])))
        self._apps = apps

    async def _read_active(self) -> Optional[str]:
        """What is on the screen: an HDMI socket, or an app by its id (the home screen has none, and is called Roku)."""
        try:
            active = parsed(await self._ask("GET", "query/active-app"), "active-app").find("app")
        except (ValueError, ET.ParseError):
            return None
        if active is None:
            return None
        ident = active.get("id") or one_line(active.text) or None
        socket = _HDMI.fullmatch(ident or "")
        self.tv_state.current_app_id = ident
        self.tv_state.current_input = f"HDMI_{socket.group(1)}" if socket else None
        return ident

    async def _refresh(self) -> None:
        self._take_info(device_info(await self._ask("GET", "query/device-info")))
        if self.tv_state.is_on:
            await self._read_active()

    def _shown(self):
        return self.tv_state.power_state, self.tv_state.current_input, self.tv_state.current_app_id

    async def _say_changes(self) -> None:
        previous = self._shown()
        await self._refresh()
        if self._shown() != previous:
            await self._notify()

    async def _poll(self) -> None:
        """The TV pushes nothing: it is asked now and then, and one that has stopped answering is told of at once."""
        while self._alive:
            await asyncio.sleep(self.POLL_INTERVAL)
            if not self._alive:
                return
            try:
                await self._say_changes()
            except (aiohttp.ClientError, asyncio.TimeoutError, ConnectionError, ValueError, ET.ParseError, TvError):
                if self._alive:
                    self._alive = False
                    self._poller = None
                    self.tv_state.power_state = {}
                    self.tv_state.is_on = False
                    await self._notify()
                return

    async def _key(self, name: str) -> Dict[str, Any]:
        await self._ask("POST", f"keypress/{name}")
        return {}

    async def button(self, name: str) -> None:
        if name not in _KEYS:
            raise TvError(f"The Roku TV does not support this remote key: {name}")
        await self._key(_KEYS[name])

    async def power_off(self) -> None:
        await self._key("PowerOff")
        await self._say_changes()

    async def power_on(self) -> Dict[str, Any]:
        await self._key("PowerOn")
        await self._say_changes()
        return {}

    async def volume_up(self) -> Dict[str, Any]:
        return await self._key("VolumeUp")

    async def volume_down(self) -> Dict[str, Any]:
        return await self._key("VolumeDown")

    async def set_volume(self, volume: int) -> Dict[str, Any]:
        raise TvError("A Roku TV does not report its volume here; use the volume up and down buttons")

    async def set_mute(self, mute: bool) -> Dict[str, Any]:
        raise TvError("A Roku TV does not report whether it is muted here; use the mute button")

    async def channel_up(self) -> Dict[str, Any]:
        return await self._key("ChannelUp")

    async def channel_down(self) -> Dict[str, Any]:
        return await self._key("ChannelDown")

    async def set_channel(self, channel: str) -> Dict[str, Any]:
        if not isinstance(channel, str) or not re.fullmatch(r"[0-9]{1,5}", channel):
            raise TvError("Roku channel entry supports whole channel numbers using the number keys")
        for digit in channel:
            await self._key(_KEYS[digit])
            await asyncio.sleep(self.KEY_DELAY)
        return await self._key("Select")

    async def get_inputs(self) -> List[Dict[str, Any]]:
        return list(self.tv_state.inputs.values())

    async def set_input(self, input_id: str) -> Dict[str, Any]:
        if input_id not in self.tv_state.inputs:
            if not self.tv_state.inputs:
                raise TvError("This Roku lists no HDMI inputs (a stick or a box has none): choose the input with the TV's "
                              "own remote")
            raise TvError(f"The Roku TV has no input called {input_id!r}")
        await self._ask("POST", "launch/tvinput.hdmi" + input_id[5:])
        return {}

    async def get_apps(self) -> Optional[List[Dict[str, Any]]]:
        return list(self._apps)

    async def launch_app(self, app: str) -> Dict[str, Any]:
        if not isinstance(app, str) or not _APP_ID.fullmatch(app):
            raise TvError("That is not one of the Roku TV's apps")
        await self._ask("POST", f"launch/{app}")
        return {}

    async def send_message(self, message: str) -> Dict[str, Any]:
        raise TvError("A Roku TV does not support an on-screen message from the table")

    async def move(self, d_x: int, d_y: int, down: int = 0) -> None:
        raise TvError("Roku pointer control is unavailable; use the arrow keys and OK")

    async def click(self) -> None:
        raise TvError("Roku pointer control is unavailable; use the arrow keys and OK")

    async def scroll(self, d_x: int, d_y: int) -> None:
        raise TvError("Roku pointer control is unavailable; use the arrow keys and OK")

    async def get_volume(self) -> Optional[int]:
        return None

    async def get_muted(self) -> Optional[bool]:
        return None

    async def get_input(self) -> Optional[str]:
        return await self._read_active()

    async def get_current_app(self) -> Optional[str]:
        return await self._read_active()

    async def get_current_channel(self) -> Dict[str, Any]:
        return {}

    async def get_power_state(self) -> Dict[str, Any]:
        self._take_info(device_info(await self._ask("GET", "query/device-info")))
        return self.tv_state.power_state
