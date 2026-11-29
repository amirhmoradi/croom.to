"""A Google TV or Android TV (TCL, Hisense, Xiaomi, Philips, Sharp, Sony and others sell them), told what to do through
the Android TV Remote protocol: the one Google's own remote app speaks, on ports 6466 and 6467, adapted to the room's TV
client interface.

The protocol is tronikos/androidtvremote2's to speak (the library Home Assistant uses): this module only fits it to the room.
The library is one of the room software's dependencies (the installer and an update install it). It is imported when a Google
TV is connected to; a room whose software was installed without it says so, with the way to get it.

Pairing: the TV shows a code of six characters, which is typed at the table. What the TV then knows is a certificate of the
room's own making; the certificate and its key are the pairing, kept as one text in the room's key file and written to a
private folder for the library, which reads them from files, only while a connection is up.

The TV says whether it is on, its volume and mute, and the app on its screen. It does not say which HDMI input it shows, and
has no list of its inputs: the four HDMI keys Android defines are offered, and a TV with fewer sockets ignores the others.
"""

import asyncio
import contextlib
import logging
import os
import re
import shutil
import tempfile
from types import SimpleNamespace
from typing import Any, Dict, List, Optional

from croom.tv.client import StateCallback
from croom.tv.errors import TvError
from croom.tv.names import one_line

logger = logging.getLogger(__name__)

CLIENT_NAME = "Croom"
# The remote's keys by the table's names for them, as Android's KeyEvent numbers them (the protocol carries the numbers).
_KEYS = {
    "LEFT": 21, "RIGHT": 22, "UP": 19, "DOWN": 20, "ENTER": 23, "BACK": 4, "HOME": 3, "MENU": 82,
    "INFO": 165, "GUIDE": 172, "INPUT_HUB": 178, "MUTE": 164, "VOLUMEUP": 24, "VOLUMEDOWN": 25,
    "CHANNELUP": 166, "CHANNELDOWN": 167, "PLAY": 126, "PAUSE": 127, "STOP": 86, "REWIND": 89, "FASTFORWARD": 90,
    "RED": 183, "GREEN": 184, "YELLOW": 185, "BLUE": 186, "POWER": 26,
    **{str(number): 7 + number for number in range(10)},
}
_POWER = 26                         # a toggle: sent only when the TV says it is in the other state
_HDMI_1 = 243                       # KEYCODE_TV_INPUT_HDMI_1; 2, 3 and 4 follow it
HDMI_INPUTS = 4
_APP_ID = re.compile(r"[A-Za-z][\w.]{1,120}")
_PEM_KEY = re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----.*?-----END [A-Z ]*PRIVATE KEY-----\n?", re.DOTALL)
_PEM_CERT = re.compile(r"-----BEGIN CERTIFICATE-----.*?-----END CERTIFICATE-----\n?", re.DOTALL)


class AndroidTvPairError(ConnectionRefusedError):
    """The TV does not know this table's certificate any more."""


def _library():
    try:
        import androidtvremote2
    except ImportError as e:
        raise TvError("The Google TV library is not installed on this device: update the room's software in Settings, Software") from e
    return androidtvremote2


class AndroidTvClient:
    """One connection to the TV through the library's client, owned by the TV service."""

    supported_keys = frozenset(_KEYS)
    pairing_code = {"length": 6, "kind": "hex"}        # what the table types: the code on the TV's screen
    CONNECT_TIMEOUT = 10.0
    CLOSE_TIMEOUT = .5
    KEY_DELAY = .15

    def __init__(self, host: str, key: Optional[str]):
        self.host = host
        self.client_key = key
        self.tv_info = SimpleNamespace(hello_info={}, system_info={})
        self.tv_state = SimpleNamespace(
            power_state={}, is_on=None, volume=None, muted=None, current_input=None,
            current_app_id=None, current_channel={}, channel_number=None, channels=[],
            inputs={f"HDMI_{n}": {"id": f"HDMI_{n}", "label": f"HDMI {n}"} for n in range(1, HDMI_INPUTS + 1)},
        )
        self.awaiting_code = False
        self._code: Optional[asyncio.Future] = None
        self._remote: Any = None
        self._folder: Optional[str] = None
        self._alive = False
        self._callbacks: List[StateCallback] = []
        self._telling: Optional[asyncio.Task] = None
        self._untold = False

    # The pairing's files: the library reads the certificate and its key from two files

    def _write_files(self, key: Optional[str]) -> tuple:
        self._folder = tempfile.mkdtemp(prefix="croom-tv-")        # 0700, the agent's alone
        cert_path, key_path = os.path.join(self._folder, "cert.pem"), os.path.join(self._folder, "key.pem")
        if key is not None:
            cert, private = _PEM_CERT.search(key), _PEM_KEY.search(key)
            if not cert or not private:
                raise TvError("The pairing kept for this TV cannot be read: Forget TV, then Pair")
            for path, text in ((cert_path, cert.group(0)), (key_path, private.group(0))):
                descriptor = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
                with os.fdopen(descriptor, "w", encoding="ascii") as file:
                    file.write(text)
        return cert_path, key_path

    def _remove_files(self) -> None:
        folder, self._folder = self._folder, None
        if folder:
            shutil.rmtree(folder, ignore_errors=True)

    # The connection

    async def connect(self) -> bool:
        if self.is_connected():
            return True
        await self.disconnect()
        library = _library()
        pairing = self.client_key is None
        try:
            cert_path, key_path = await asyncio.to_thread(self._write_files, self.client_key)
            remote = library.AndroidTVRemote(CLIENT_NAME, cert_path, key_path, self.host)
            self._remote = remote
            if pairing:
                key = await self._pair(library, remote, cert_path, key_path)
            else:
                key = self.client_key
            try:
                await asyncio.wait_for(remote.async_connect(), self.CONNECT_TIMEOUT)
            except library.InvalidAuth as e:
                raise AndroidTvPairError("The Google TV no longer accepts this table") from e
            except (library.CannotConnect, library.ConnectionClosed) as e:
                raise ConnectionError(f"The Google TV at {self.host} is not answering") from e
            self.client_key = key                       # the TV let it in: only now is it a pairing
            self._alive = True
            remote.add_is_on_updated_callback(lambda _: self._changed())
            remote.add_current_app_updated_callback(lambda _: self._changed())
            remote.add_volume_info_updated_callback(lambda _: self._changed())
            remote.add_is_available_updated_callback(self._available)
            remote.keep_reconnecting(self._refused)
            await self._describe(remote)
            self._take()
        except BaseException:
            await self.disconnect()
            raise
        return True

    async def _pair(self, library: Any, remote: Any, cert_path: str, key_path: str) -> str:
        """Make a certificate, have the TV show its code, wait for the table to type it, and finish with it."""
        await remote.async_generate_cert_if_missing()
        try:
            await asyncio.wait_for(remote.async_start_pairing(), self.CONNECT_TIMEOUT)
        except (library.CannotConnect, library.ConnectionClosed) as e:
            raise TvError(f"The Google TV at {self.host} would not start pairing: check that it is on, and on this "
                          "network") from e
        self._code = asyncio.get_running_loop().create_future()
        self.awaiting_code = True
        try:
            code = await self._code
        finally:
            self.awaiting_code = False
            self._code = None
        try:
            await asyncio.wait_for(remote.async_finish_pairing(code), self.CONNECT_TIMEOUT)
        except library.InvalidAuth as e:
            raise TvError("The Google TV did not accept that code: tap Pair and type the new code it shows") from e
        except library.ConnectionClosed as e:
            raise TvError("The pairing was closed at the TV: tap Pair to try again") from e

        def read() -> str:
            with open(cert_path, encoding="ascii") as cert, open(key_path, encoding="ascii") as private:
                return cert.read().strip() + "\n" + private.read().strip() + "\n"
        return await asyncio.to_thread(read)

    async def submit_code(self, code: str) -> None:
        """The code the table typed, for the pairing that waits for it."""
        if self._code is None or self._code.done():
            raise TvError("The Google TV is not waiting for a code: tap Pair first")
        self._code.set_result(code)

    async def disconnect(self) -> None:
        self._alive = False
        if self._code is not None and not self._code.done():
            self._code.cancel()
        remote, self._remote = self._remote, None
        telling, self._telling = self._telling, None
        self.tv_state.power_state = {}
        self.tv_state.is_on = False
        if telling is not None and telling is not asyncio.current_task():
            telling.cancel()
        if remote is not None:
            with contextlib.suppress(Exception):
                remote.disconnect()
        self._remove_files()                    # two small files, removed here and now: a hang-up that is itself cut short leaves no key behind

    def is_connected(self) -> bool:
        return bool(self._alive and self._remote is not None)

    async def register_state_update_callback(self, callback: StateCallback) -> None:
        if callback not in self._callbacks:
            self._callbacks.append(callback)

    async def _notify(self) -> None:
        for callback in self._callbacks:
            try:
                await asyncio.wait_for(callback(self.tv_state), self.CLOSE_TIMEOUT)
            except Exception:
                logger.debug("Google TV state callback failed", exc_info=True)

    # What the TV tells: the library calls these from the connection, as plain functions

    def _changed(self) -> None:
        if self._remote is None:
            return
        self._take()
        self._tell()

    def _available(self, available: bool) -> None:
        """The library lost the TV, or found it again by itself."""
        if self._remote is None:
            return
        self._alive = bool(available)
        if available:
            self._take()
        else:
            self.tv_state.power_state = {}
            self.tv_state.is_on = False
        self._tell()

    def _refused(self) -> None:
        """The library was refused as it tried to connect again: the TV has forgotten this table. The connection is over, and
        the next one the service makes says so in its own words."""
        self._alive = False
        self.tv_state.power_state = {}
        self.tv_state.is_on = False
        self._tell()

    def _tell(self) -> None:
        """Have the service told, from a function that cannot wait. A change that comes while the one before is being told is
        told after it, once: the service reads the state as it is then."""
        self._untold = True
        if self._telling is None or self._telling.done():
            self._telling = asyncio.get_running_loop().create_task(self._tell_all())

    async def _tell_all(self) -> None:
        while self._untold:
            self._untold = False
            await self._notify()

    def _take(self) -> None:
        remote = self._remote
        if remote is None:
            return
        on = remote.is_on
        self.tv_state.is_on = on if isinstance(on, bool) else None
        self.tv_state.power_state = {} if self.tv_state.is_on is None else {"state": "Active" if on else "Active Standby"}
        volume = remote.volume_info or {}
        level, most, muted = volume.get("level"), volume.get("max"), volume.get("muted")
        known = isinstance(level, int) and isinstance(most, int) and most > 0
        self.tv_state.volume = max(0, min(100, round(level * 100 / most))) if known else None
        self.tv_state.muted = muted if isinstance(muted, bool) else None
        app = remote.current_app
        self.tv_state.current_app_id = (one_line(app) or None) if self.tv_state.is_on else None

    async def _describe(self, remote: Any) -> None:
        info = remote.device_info or {}
        model = one_line(" ".join(str(info.get(part) or "") for part in ("manufacturer", "model")))
        name = ""
        with contextlib.suppress(Exception):            # a second look, for the name the owner gave the TV: not needed to control it
            name, _ = await asyncio.wait_for(remote.async_get_name_and_mac(), self.CLOSE_TIMEOUT * 4)
        name = one_line(name)
        self.tv_info.hello_info = {"deviceName": name} if name else {}
        self.tv_info.system_info = {"modelName": model} if model else {}

    # What the table asks

    def _send(self, code: int) -> Dict[str, Any]:
        remote = self._remote
        if remote is None or not self._alive:
            raise ConnectionError("The Google TV is disconnected")
        try:
            remote.send_key_command(code)
        except Exception as e:  # noqa: BLE001 - the library's ConnectionClosed: the link went as the key was sent
            raise ConnectionError("The Google TV is disconnected") from e
        return {}

    async def button(self, name: str) -> None:
        if name not in _KEYS:
            raise TvError(f"The Google TV does not support this remote key: {name}")
        self._send(_KEYS[name])

    async def power_off(self) -> None:
        if self.tv_state.is_on is not False:            # the power key switches: it is not sent to a TV that is off already
            self._send(_POWER)

    async def power_on(self) -> Dict[str, Any]:
        if self.tv_state.is_on is not True:
            self._send(_POWER)
        return {}

    async def volume_up(self) -> Dict[str, Any]:
        return self._send(_KEYS["VOLUMEUP"])

    async def volume_down(self) -> Dict[str, Any]:
        return self._send(_KEYS["VOLUMEDOWN"])

    async def set_volume(self, volume: int) -> Dict[str, Any]:
        raise TvError("A Google TV's volume cannot be set to a number from the table; use the volume up and down buttons")

    async def set_mute(self, mute: bool) -> Dict[str, Any]:
        if self.tv_state.muted is None or self.tv_state.muted != bool(mute):       # the mute key switches too
            self._send(_KEYS["MUTE"])
        return {}

    async def channel_up(self) -> Dict[str, Any]:
        return self._send(_KEYS["CHANNELUP"])

    async def channel_down(self) -> Dict[str, Any]:
        return self._send(_KEYS["CHANNELDOWN"])

    async def set_channel(self, channel: str) -> Dict[str, Any]:
        if not isinstance(channel, str) or not re.fullmatch(r"[0-9]{1,5}", channel):
            raise TvError("Google TV channel entry supports whole channel numbers using the number keys")
        for digit in channel:
            self._send(_KEYS[digit])
            await asyncio.sleep(self.KEY_DELAY)
        return self._send(_KEYS["ENTER"])

    async def get_inputs(self) -> List[Dict[str, Any]]:
        return list(self.tv_state.inputs.values())

    async def set_input(self, input_id: str) -> Dict[str, Any]:
        if input_id not in self.tv_state.inputs:
            raise TvError(f"The Google TV has no input called {input_id!r}")
        return self._send(_HDMI_1 + int(input_id[5:]) - 1)

    async def get_apps(self) -> Optional[List[Dict[str, Any]]]:
        return None

    async def launch_app(self, app: str) -> Dict[str, Any]:
        if not isinstance(app, str) or not _APP_ID.fullmatch(app):
            raise TvError("That is not the name of an app on the Google TV")
        remote = self._remote
        if remote is None or not self._alive:
            raise ConnectionError("The Google TV is disconnected")
        remote.send_launch_app_command(app)
        return {}

    async def send_message(self, message: str) -> Dict[str, Any]:
        raise TvError("A Google TV does not support an on-screen message from the table")

    async def move(self, d_x: int, d_y: int, down: int = 0) -> None:
        raise TvError("Google TV pointer control is unavailable; use the arrow keys and OK")

    async def click(self) -> None:
        raise TvError("Google TV pointer control is unavailable; use the arrow keys and OK")

    async def scroll(self, d_x: int, d_y: int) -> None:
        raise TvError("Google TV pointer control is unavailable; use the arrow keys and OK")

    async def get_volume(self) -> Optional[int]:
        self._take()
        return self.tv_state.volume

    async def get_muted(self) -> Optional[bool]:
        self._take()
        return self.tv_state.muted

    async def get_input(self) -> Optional[str]:
        return None

    async def get_current_app(self) -> Optional[str]:
        self._take()
        return self.tv_state.current_app_id

    async def get_current_channel(self) -> Dict[str, Any]:
        return {}

    async def get_power_state(self) -> Dict[str, Any]:
        self._take()
        return self.tv_state.power_state
