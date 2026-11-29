"""A Fire TV, told what to do over its debug bridge (ADB on port 5555), adapted to the room's TV client interface.

The idea, and the commands for power and for choosing an HDMI input, come from Raphaël's fork (Raphitpt/croom.to,
src/croom/display/firetv.py); the key codes are Android's own (KeyEvent). The TV has to allow it once: ADB debugging switched
on in its developer options, and "Always allow from this computer" ticked on the prompt it shows at pairing. The key that
prompt allowed is the pairing: the room makes it, and keeps it only when the TV let it in.

What the bridge does not say stays unknown here: the volume, whether the sound is muted, and the input on the screen. A
television made with Fire TV lists its HDMI sockets; a stick or a box has none, and then the input is the TV's own remote's.
"""

import asyncio
import contextlib
import logging
import re
from types import SimpleNamespace
from typing import Any, Dict, List, Optional
from urllib.parse import quote

from croom.tv.adb import PORT, AdbConnection, AdbError, AdbUnauthorized, new_key
from croom.tv.client import StateCallback
from croom.tv.errors import TvError

logger = logging.getLogger(__name__)

# The remote's keys by the table's names for them, as Android's KeyEvent numbers them.
_KEYS = {
    "LEFT": 21, "RIGHT": 22, "UP": 19, "DOWN": 20, "ENTER": 23, "BACK": 4, "HOME": 3, "MENU": 82,
    "INFO": 165, "GUIDE": 172, "INPUT_HUB": 178, "MUTE": 164, "VOLUMEUP": 24, "VOLUMEDOWN": 25,
    "CHANNELUP": 166, "CHANNELDOWN": 167, "PLAY": 126, "PAUSE": 127, "STOP": 86, "REWIND": 89, "FASTFORWARD": 90,
    "RED": 183, "GREEN": 184, "YELLOW": 185, "BLUE": 186, "POWER": 26,
    **{str(number): 7 + number for number in range(10)},
}
_WAKE, _SLEEP = 224, 223            # discrete: neither turns off a TV that is on, nor on one that is off

# An input as the TV's input framework names it: <package>/<service>/HW<n>
_INPUT_ID = re.compile(r"[\w.]+/[\w.$]+/HW(\d+)")
_WAKEFULNESS = re.compile(r"mWakefulness=(\w+)")
_ASLEEP = ("Asleep", "Dozing")      # Awake and Dreaming (its screensaver) are on: the TV is only showing something else
MAX_INPUTS = 12


class FireTvPairError(ConnectionRefusedError):
    """The TV does not know this table's key any more, or the person at it did not allow it."""


def hdmi_inputs(dump: str) -> List[str]:
    """The TV's HDMI sockets from `dumpsys tv_input`, in the order of their hardware numbers: the first is HDMI 1. A TV names
    its tuner and its composite socket the same way; when any name says HDMI, only those are taken."""
    found: Dict[str, int] = {}
    for match in _INPUT_ID.finditer(dump):
        found.setdefault(match.group(0), int(match.group(1)))
    hdmi = {ident: number for ident, number in found.items() if "hdmi" in ident.lower()}
    chosen = hdmi or found
    return sorted(chosen, key=lambda ident: (chosen[ident], ident))[:MAX_INPUTS]


class FireTvClient:
    """One connection to the TV's debug bridge, owned by the TV service."""

    supported_keys = frozenset(_KEYS)
    POWER_POLL_INTERVAL = 5.0
    COMMAND_TIMEOUT = 3.0           # one command on the TV has this long
    DESCRIBE_TIMEOUT = 5.0          # and the longer reads as the connection is made have this long each
    ACCEPT_WAIT = 120.0             # the prompt on the TV is waited at this long at most; the service ends the wait sooner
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
        self._adb: Optional[AdbConnection] = None
        self._hardware: Dict[str, str] = {}         # HDMI_1 -> the TV's own id for that socket
        self._power_poll: Optional[asyncio.Task] = None
        self._callbacks: List[StateCallback] = []

    async def connect(self) -> bool:
        if self.is_connected():
            # The bridge is up, which says nothing of the screen: whoever asks for a connection is about to act on whether the
            # TV is on (a wake, a join), so it is asked now. A TV that does not answer has gone, and is connected to afresh.
            with contextlib.suppress(AdbError, ConnectionError, asyncio.TimeoutError):
                await self._read_power()
                return True
        await self.disconnect()
        pairing = self.client_key is None
        key = self.client_key or await asyncio.to_thread(new_key)
        adb = AdbConnection(self.host, self.port)
        try:
            await adb.open(key, offer=pairing, accept_wait=self.ACCEPT_WAIT)
        except AdbUnauthorized as e:
            raise FireTvPairError("The Fire TV no longer accepts this table's key") from e
        except ConnectionRefusedError as e:
            raise TvError(f"The Fire TV at {self.host} refused the connection: switch on ADB debugging on the TV "
                          "(Settings › My Fire TV › Developer options)") from e
        self._adb = adb
        self.client_key = key               # the TV let it in: only now is it a pairing
        try:
            await self._describe(adb)
        except BaseException:
            await self.disconnect()
            raise
        if not self.is_connected():
            return False
        self._power_poll = asyncio.create_task(self._poll_power(adb))
        return True

    async def disconnect(self) -> None:
        adb, self._adb = self._adb, None
        poller, self._power_poll = self._power_poll, None
        self.tv_state.power_state = {}
        self.tv_state.is_on = False
        if poller and poller is not asyncio.current_task():
            poller.cancel()
            with contextlib.suppress(asyncio.CancelledError, Exception):
                await asyncio.wait_for(asyncio.gather(poller, return_exceptions=True), self.CLOSE_TIMEOUT)
        if adb is not None:
            with contextlib.suppress(Exception):
                await asyncio.wait_for(adb.close(), self.CLOSE_TIMEOUT)

    def is_connected(self) -> bool:
        return self._adb is not None and self._adb.is_open()

    async def register_state_update_callback(self, callback: StateCallback) -> None:
        if callback not in self._callbacks:
            self._callbacks.append(callback)

    async def _notify(self) -> None:
        for callback in self._callbacks:
            try:
                await asyncio.wait_for(callback(self.tv_state), self.CLOSE_TIMEOUT)
            except Exception:
                logger.debug("Fire TV state callback failed", exc_info=True)

    async def _shell(self, command: str, timeout: Optional[float] = None) -> str:
        adb = self._adb
        if adb is None or not adb.is_open():
            raise ConnectionError("The Fire TV is disconnected")
        return await asyncio.wait_for(adb.shell(command), timeout or self.COMMAND_TIMEOUT)

    async def _describe(self, adb: AdbConnection) -> None:
        """What the TV is called and which HDMI sockets it has, read once as the connection is made. Neither is needed to
        control it: a read that fails leaves its part empty."""
        model = adb.properties.get("ro.product.model", "")
        name = ""
        with contextlib.suppress(AdbError, asyncio.TimeoutError):
            lines = (await self._shell(
                "getprop ro.product.manufacturer; getprop ro.product.model; settings get global device_name",
                self.DESCRIBE_TIMEOUT,
            )).splitlines() + ["", "", ""]
            maker, model, name = lines[0].strip(), lines[1].strip() or model, lines[2].strip()
            if maker and model and not model.lower().startswith(maker.lower()):
                model = f"{maker} {model}"
            if name == "null":
                name = ""
        self.tv_info.hello_info = {"deviceName": name} if name else {}
        self.tv_info.system_info = {"modelName": model} if model else {}
        self._hardware = {}
        if self.is_connected():
            with contextlib.suppress(AdbError, asyncio.TimeoutError):
                found = hdmi_inputs(await self._shell("dumpsys tv_input", self.DESCRIBE_TIMEOUT))
                self._hardware = {f"HDMI_{place}": ident for place, ident in enumerate(found, 1)}
        self.tv_state.inputs = {
            name: {"id": name, "label": name.replace("_", " ")} for name in self._hardware
        }
        if self.is_connected():
            await self._read_power()

    async def _read_power(self) -> Dict[str, Any]:
        """Whether the TV is awake, from its power manager; unknown when it does not say. A read that fails has ended the
        connection, and says so by raising."""
        found = _WAKEFULNESS.search(await self._shell("dumpsys power | grep mWakefulness="))
        power: Dict[str, Any] = {}
        if found:
            power = {"state": "Active Standby" if found.group(1) in _ASLEEP else "Active"}
        self.tv_state.power_state = power
        self.tv_state.is_on = power["state"] == "Active" if power else None
        return power

    async def _poll_power(self, adb: AdbConnection) -> None:
        """The bridge stays up in standby, so its being there is not the TV being on: the TV is asked now and then, and a TV
        that has stopped answering is told of at once."""
        while self._adb is adb and adb.is_open():
            await asyncio.sleep(self.POWER_POLL_INTERVAL)
            if self._adb is not adb:
                return
            previous = self.tv_state.power_state
            try:
                await self._read_power()
            except (AdbError, ConnectionError, asyncio.TimeoutError):
                if self._adb is adb:
                    self._adb = None
                    self._power_poll = None
                    self.tv_state.power_state = {}
                    self.tv_state.is_on = False
                    with contextlib.suppress(Exception):
                        await asyncio.wait_for(adb.close(), self.CLOSE_TIMEOUT)
                    await self._notify()
                return
            if self._adb is adb and self.tv_state.power_state != previous:
                await self._notify()

    async def _key(self, code: int) -> Dict[str, Any]:
        await self._shell(f"input keyevent {code}")
        return {}

    async def button(self, name: str) -> None:
        if name not in _KEYS:
            raise TvError(f"The Fire TV does not support this remote key: {name}")
        await self._key(_KEYS[name])

    async def power_off(self) -> None:
        await self._key(_SLEEP)
        await self._say_power()

    async def power_on(self) -> Dict[str, Any]:
        """Wake the TV, and say at once what it answers: the service gives a TV it told to turn on only a moment to say that
        it has, and the next look at its power is seconds away."""
        await self._key(_WAKE)
        await self._say_power()
        return {}

    async def _say_power(self) -> None:
        previous = self.tv_state.power_state
        await self._read_power()
        if self.tv_state.power_state != previous:
            await self._notify()

    async def volume_up(self) -> Dict[str, Any]:
        return await self._key(_KEYS["VOLUMEUP"])

    async def volume_down(self) -> Dict[str, Any]:
        return await self._key(_KEYS["VOLUMEDOWN"])

    async def set_volume(self, volume: int) -> Dict[str, Any]:
        raise TvError("A Fire TV does not report its volume here; use the volume up and down buttons")

    async def set_mute(self, mute: bool) -> Dict[str, Any]:
        raise TvError("A Fire TV does not report whether it is muted here; use the mute button")

    async def channel_up(self) -> Dict[str, Any]:
        return await self._key(_KEYS["CHANNELUP"])

    async def channel_down(self) -> Dict[str, Any]:
        return await self._key(_KEYS["CHANNELDOWN"])

    async def set_channel(self, channel: str) -> Dict[str, Any]:
        if not isinstance(channel, str) or not re.fullmatch(r"[0-9]{1,5}", channel):
            raise TvError("Fire TV channel entry supports whole channel numbers using the number keys")
        for digit in channel:
            await self._key(_KEYS[digit])
            await asyncio.sleep(self.KEY_DELAY)
        return await self._key(_KEYS["ENTER"])

    async def get_inputs(self) -> List[Dict[str, Any]]:
        return list(self.tv_state.inputs.values())

    async def set_input(self, input_id: str) -> Dict[str, Any]:
        hardware = self._hardware.get(input_id)
        if hardware is None:
            if not self._hardware:
                raise TvError("This Fire TV lists no HDMI inputs (a stick or a box has none): choose the input with the "
                              "TV's own remote")
            raise TvError(f"The Fire TV has no input called {input_id!r}")
        # The TV's own way of showing a socket: its input framework's "passthrough" address for it, opened as a view.
        address = "content://android.media.tv/passthrough/" + quote(hardware, safe="")
        answer = await self._shell(f"am start -a android.intent.action.VIEW -d '{address}'")
        if "Error" in answer:
            raise TvError("The Fire TV would not show that input: " + " ".join(answer.split())[:120])
        return {}

    async def get_apps(self) -> Optional[List[Dict[str, Any]]]:
        return None

    async def launch_app(self, app: str) -> Dict[str, Any]:
        raise TvError("Starting an app on a Fire TV from the table is not supported")

    async def send_message(self, message: str) -> Dict[str, Any]:
        raise TvError("A Fire TV does not support an on-screen message from the table")

    async def move(self, d_x: int, d_y: int, down: int = 0) -> None:
        raise TvError("Fire TV pointer control is unavailable; use the arrow keys and OK")

    async def click(self) -> None:
        raise TvError("Fire TV pointer control is unavailable; use the arrow keys and OK")

    async def scroll(self, d_x: int, d_y: int) -> None:
        raise TvError("Fire TV pointer control is unavailable; use the arrow keys and OK")

    async def get_volume(self) -> Optional[int]:
        return None

    async def get_muted(self) -> Optional[bool]:
        return None

    async def get_input(self) -> Optional[str]:
        return None

    async def get_current_app(self) -> Optional[str]:
        return None

    async def get_current_channel(self) -> Dict[str, Any]:
        return {}

    async def get_power_state(self) -> Dict[str, Any]:
        return await self._read_power()
