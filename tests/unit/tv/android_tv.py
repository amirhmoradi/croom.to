"""A stand-in for the androidtvremote2 library, with the TV behind it: the surface of the library's AndroidTVRemote that the
room's adapter uses (read from the library's source, v0.3, and held to the installed library by test_androidtv_library.py),
put in sys.modules so that the adapter imports it as it would the real one. The TV keeps the certificates it paired with,
shows a code, and its state follows the keys it is sent."""
import os
import sys
import types
from typing import Any, Callable, Dict, List, Optional


class CannotConnect(Exception):
    pass


class ConnectionClosed(Exception):
    pass


class InvalidAuth(Exception):
    pass


class GoogleTv:
    """The TV the stand-in library talks to."""

    def __init__(self):
        self.code = "A1B2C3"                 # what it shows at pairing
        self.known: List[str] = []           # the certificates it paired with
        self.reachable = True
        self.is_on = True
        self.app = "com.google.android.tvlauncher"
        self.volume: Optional[Dict[str, Any]] = {"level": 12, "max": 40, "muted": False}
        self.keys: List[int] = []            # the key codes it was sent, in order
        self.launched: List[str] = []
        self.pairing_started = 0
        self.remotes: List["AndroidTVRemote"] = []

    def press(self, code: int) -> None:
        """What a key does to this TV, told to every connected remote as the real one tells it."""
        self.keys.append(code)
        if code == 26:
            self.is_on = not self.is_on
            self._tell("is_on", self.is_on)
        elif code == 164 and self.volume:
            self.volume = {**self.volume, "muted": not self.volume["muted"]}
            self._tell("volume_info", self.volume)
        elif code in (24, 25) and self.volume:
            self.volume = {**self.volume, "level": self.volume["level"] + (1 if code == 24 else -1)}
            self._tell("volume_info", self.volume)

    def change(self, **state) -> None:
        """Something changed at the TV itself."""
        for name, value in state.items():
            setattr(self, {"current_app": "app", "volume_info": "volume"}.get(name, name), value)
            self._tell(name, value)

    def lose(self) -> None:
        """The TV leaves the network: every remote is told it is not available."""
        self.reachable = False
        for remote in self.remotes:
            if remote.connected:
                remote.connected = False
                for callback in remote.callbacks["is_available"]:
                    callback(False)

    def forget(self) -> None:
        """The TV forgets the room: a remote that tries to connect again is refused, and says so through its callback."""
        self.known.clear()
        for remote in self.remotes:
            if remote.connected:
                remote.connected = False
                for callback in remote.callbacks["is_available"]:
                    callback(False)
                if remote.invalid_auth_callback:
                    remote.invalid_auth_callback()

    def _tell(self, what: str, value: Any) -> None:
        for remote in self.remotes:
            if remote.connected:
                for callback in remote.callbacks[what]:
                    callback(value)


class AndroidTVRemote:
    tv: GoogleTv = None                     # the test's TV, set by install()

    def __init__(self, client_name: str, certfile: str, keyfile: str, host: str, **kwargs):
        self.client_name, self.certfile, self.keyfile, self.host = client_name, certfile, keyfile, host
        self.connected = False
        self.pairing = False
        self.invalid_auth_callback: Optional[Callable[[], None]] = None
        self.reconnecting = False
        self.callbacks: Dict[str, List[Callable]] = {"is_on": [], "current_app": [], "volume_info": [], "is_available": []}
        self.tv.remotes.append(self)

    def _cert(self) -> str:
        with open(self.certfile, encoding="ascii") as file:
            return file.read()

    is_on = property(lambda self: self.tv.is_on if self.connected else None)
    current_app = property(lambda self: self.tv.app if self.connected else None)
    volume_info = property(lambda self: self.tv.volume if self.connected else None)
    device_info = property(lambda self: {"manufacturer": "TCL", "model": "Smart TV Pro", "sw_version": "12"} if self.connected else None)

    def add_is_on_updated_callback(self, callback): self.callbacks["is_on"].append(callback)
    def add_current_app_updated_callback(self, callback): self.callbacks["current_app"].append(callback)
    def add_volume_info_updated_callback(self, callback): self.callbacks["volume_info"].append(callback)
    def add_is_available_updated_callback(self, callback): self.callbacks["is_available"].append(callback)

    async def async_generate_cert_if_missing(self) -> bool:
        if os.path.isfile(self.certfile) and os.path.isfile(self.keyfile):
            return False
        serial = len(self.tv.remotes)
        with open(self.certfile, "w", encoding="ascii") as file:
            file.write(f"-----BEGIN CERTIFICATE-----\nCERT{serial}\n-----END CERTIFICATE-----\n")
        with open(self.keyfile, "w", encoding="ascii") as file:
            file.write(f"-----BEGIN PRIVATE KEY-----\nKEY{serial}\n-----END PRIVATE KEY-----\n")
        return True

    async def async_start_pairing(self) -> None:
        if not self.tv.reachable:
            raise CannotConnect()
        self.tv.pairing_started += 1
        self.pairing = True

    async def async_finish_pairing(self, pairing_code: str) -> None:
        if not self.pairing:
            raise ConnectionClosed("Called async_finish_pairing after disconnect")
        self.pairing = False
        if pairing_code != self.tv.code:
            raise InvalidAuth()
        self.tv.known.append(self._cert())

    async def async_connect(self) -> None:
        if not os.path.isfile(self.certfile):
            raise InvalidAuth()
        if not self.tv.reachable:
            raise CannotConnect(f"Couldn't connect to {self.host}:6466")
        if self._cert() not in self.tv.known:
            raise InvalidAuth("Need to pair")
        self.connected = True

    def keep_reconnecting(self, invalid_auth_callback=None) -> None:
        self.reconnecting, self.invalid_auth_callback = True, invalid_auth_callback

    def disconnect(self) -> None:
        self.connected = self.pairing = self.reconnecting = False

    async def async_get_name_and_mac(self):
        return "Boardroom TV", "AA:BB:CC:DD:EE:90"

    def send_key_command(self, key_code, direction="SHORT") -> None:
        if not self.connected:
            raise ConnectionClosed("Called send_key_command after disconnect")
        assert isinstance(key_code, int)
        self.tv.press(key_code)

    def send_launch_app_command(self, app_link_or_app_id: str) -> None:
        if not self.connected:
            raise ConnectionClosed("Called send_launch_app_command after disconnect")
        self.tv.launched.append(app_link_or_app_id)


def install(monkeypatch) -> GoogleTv:
    """Put the stand-in where the adapter imports the library from, with a fresh TV behind it."""
    tv = GoogleTv()
    module = types.ModuleType("androidtvremote2")
    remote = type("AndroidTVRemote", (AndroidTVRemote,), {"tv": tv})
    module.AndroidTVRemote, module.CannotConnect, module.ConnectionClosed, module.InvalidAuth = (
        remote, CannotConnect, ConnectionClosed, InvalidAuth)
    monkeypatch.setitem(sys.modules, "androidtvremote2", module)
    return tv
