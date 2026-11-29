"""A Sony Bravia TV or professional display, told what to do through its REST API (JSON over HTTP on port 80) and, for the
remote's keys, its IRCC service, adapted to the room's TV client interface.

Reference: Sony's "BRAVIA Professional Display" REST API specification, and Drafteed/pybravia for what TVs do in practice (the
registration with a PIN, the cookie they answer it with, the IRCC endpoint whose case differs between models and whose first
command after a long silence some TVs drop without a word).

Pairing: the room asks to register, the TV shows a four-digit code, and the code is typed at the table. The TV then knows
the room by an id of the room's own making. That id and the code are the pairing: the TV asks for them again at every
connection, and answers with a cookie that the rest of the connection's requests carry.

The TV says whether it is on, its volume and mute, and which HDMI input it shows.
"""

import asyncio
import base64
import contextlib
import logging
import re
import time
import uuid
from http.cookies import SimpleCookie
from types import SimpleNamespace
from typing import Any, Dict, List, Optional

import aiohttp
from yarl import URL

from croom.tv.client import StateCallback
from croom.tv.errors import TvError
from croom.tv.names import one_line

logger = logging.getLogger(__name__)

NICKNAME = "Croom"
FIRST_PIN = "0000"                  # a registration with this code is what makes the TV show its own
WAKE_CODE = "AAAAAQAAAAEAAAAuAw=="   # the remote's wake-up key, for a TV that answers and does not take the power command
IP_CONTROL = ("on the TV switch on IP control with Authentication set to Normal and Pre-Shared Key (Settings › Network › "
              "Home network › IP control)")

# The table's names for the remote's keys, by the names a Bravia gives them in its own list of codes.
_KEYS = {
    "LEFT": "Left", "RIGHT": "Right", "UP": "Up", "DOWN": "Down", "ENTER": "Confirm", "BACK": "Return", "EXIT": "Exit",
    "HOME": "Home", "MENU": "Options", "INFO": "Display", "GUIDE": "GGuide", "INPUT_HUB": "Input", "MUTE": "Mute",
    "VOLUMEUP": "VolumeUp", "VOLUMEDOWN": "VolumeDown", "CHANNELUP": "ChannelUp", "CHANNELDOWN": "ChannelDown",
    "PLAY": "Play", "PAUSE": "Pause", "STOP": "Stop", "REWIND": "Rewind", "FASTFORWARD": "Forward",
    "RED": "Red", "GREEN": "Green", "YELLOW": "Yellow", "BLUE": "Blue", "POWER": "TvPower",
    **{str(number): f"Num{number}" for number in range(10)},
}
_HDMI = re.compile(r"extInput:hdmi\?port=([1-9][0-9]?)")
_EXPIRES = re.compile(r";\s?expires=[^;]*", re.IGNORECASE)     # the TV's cookie has a date no cookie parser accepts
_IRCC = (
    '<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/" '
    's:encodingStyle="http://schemas.xmlsoap.org/soap/encoding/"><s:Body>'
    '<u:X_SendIRCC xmlns:u="urn:schemas-sony-com:service:IRCC:1"><IRCCCode>{code}</IRCCCode></u:X_SendIRCC>'
    "</s:Body></s:Envelope>"
)


class SonyPairError(ConnectionRefusedError):
    """The TV does not accept the code this table was paired with any more."""


class SonyError(RuntimeError):
    """The TV answered that it will not do it; its own words are the message."""


class _Refused(Exception):
    """401 or 403: the TV wants to be registered with, or does not allow control at all."""


class SonyClient:
    """The TV's HTTP services, asked now and then what the TV shows, owned by the TV service."""

    supported_keys = frozenset(_KEYS)
    pairing_code = {"length": 4, "kind": "digits"}      # what the table types: the code on the TV's screen
    POLL_INTERVAL = 5.0
    TIMEOUT = 5.0
    CLOSE_TIMEOUT = .5
    KEY_DELAY = .15
    IRCC_IDLE_S = 600.0             # after this long without a key, the next one is preceded by an empty one

    def __init__(self, host: str, key: Optional[str], port: int = 80):
        self.host, self.port = host, port
        self.client_key = key
        self.tv_info = SimpleNamespace(hello_info={}, system_info={})
        self.tv_state = SimpleNamespace(
            power_state={}, is_on=None, volume=None, muted=None, current_input=None,
            current_app_id=None, current_channel={}, channel_number=None, channels=[], inputs={},
        )
        self.awaiting_code = False                      # the TV shows its code and the table has not typed it yet
        self._code: Optional[asyncio.Future] = None
        self._session: Optional[aiohttp.ClientSession] = None
        self._authorization: Optional[str] = None
        self._alive = False
        self._poller: Optional[asyncio.Task] = None
        self._callbacks: List[StateCallback] = []
        self._uris: Dict[str, str] = {}                 # HDMI_1 -> extInput:hdmi?port=1
        self._codes: Dict[str, str] = {}                # the TV's own list of its remote's keys
        self._ircc_path = "ircc"
        self._ircc_at: Optional[float] = None           # when the last key went, on the steady clock; None before the first
        self._clock = time.monotonic

    # The connection

    async def connect(self) -> bool:
        if self.is_connected():
            with contextlib.suppress(aiohttp.ClientError, asyncio.TimeoutError, ConnectionError, _Refused, SonyError):
                await self._refresh()
                return True
        await self.disconnect()
        self._session = aiohttp.ClientSession(
            timeout=aiohttp.ClientTimeout(total=self.TIMEOUT),
            cookie_jar=aiohttp.CookieJar(unsafe=True, quote_cookie=False),      # unsafe: the TV is an address, not a name
        )
        try:
            if self.client_key is None:
                key = await self._pair()
            else:
                pin, _, client_id = self.client_key.partition(":")
                try:
                    await self._register(pin, client_id)
                except _Refused as e:
                    raise SonyPairError("The Sony TV no longer accepts this table's code") from e
                key = self.client_key
            await self._describe()
            self.client_key = key                       # the TV let it in and answers: only now is it a pairing
            self._alive = True
            await self._refresh()
        except BaseException:
            await self.disconnect()
            raise
        self._poller = asyncio.create_task(self._poll())
        return True

    async def _pair(self) -> str:
        """Ask the TV to show its code, wait for the table to type it, and register with it."""
        client_id = f"{NICKNAME}:{uuid.uuid4()}"
        try:
            await self._register(FIRST_PIN, client_id)
        except _Refused:
            pass                                        # as wanted: the TV shows its code now
        except SonyError as e:
            raise TvError(f"The Sony TV would not start pairing: {IP_CONTROL}") from e
        self._code = asyncio.get_running_loop().create_future()
        self.awaiting_code = True
        try:
            pin = await self._code
        finally:
            self.awaiting_code = False
            self._code = None
        try:
            await self._register(pin, client_id)
        except _Refused as e:
            raise TvError("The Sony TV did not accept that code: tap Pair and type the new code it shows") from e
        return f"{pin}:{client_id}"

    async def submit_code(self, code: str) -> None:
        """The code the table typed, for the pairing that waits for it."""
        if self._code is None or self._code.done():
            raise TvError("The Sony TV is not waiting for a code: tap Pair first")
        self._code.set_result(code)

    async def _register(self, pin: str, client_id: str) -> None:
        self._authorization = "Basic " + base64.b64encode(f":{pin}".encode("utf-8")).decode("ascii")
        await self._rest("accessControl", "actRegister", [
            {"clientid": client_id, "nickname": NICKNAME, "level": "private"}, [{"value": "yes", "function": "WOL"}],
        ])

    async def disconnect(self) -> None:
        self._alive = False
        if self._code is not None and not self._code.done():
            self._code.cancel()
        session, self._session = self._session, None
        poller, self._poller = self._poller, None
        self._authorization = None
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
                logger.debug("Sony state callback failed", exc_info=True)

    # The TV's services

    async def _post(self, path: str, **body: Any) -> aiohttp.ClientResponse:
        if self._session is None:
            raise ConnectionError("The Sony TV is disconnected")
        headers = {"Cache-Control": "no-cache"}
        if self._authorization:
            headers["Authorization"] = self._authorization
        url = URL.build(scheme="http", host=self.host, port=self.port, path=f"/sony/{path}")
        response = await self._session.post(url, headers={**headers, **body.pop("headers", {})}, allow_redirects=False, **body)
        cookies = response.headers.getall("Set-Cookie", [])
        if cookies:
            jar = SimpleCookie()
            for cookie in cookies:
                with contextlib.suppress(Exception):
                    jar.load(_EXPIRES.sub("", cookie))
            self._session.cookie_jar.update_cookies(jar, response.url)
        return response

    async def _rest(self, service: str, method: str, params: Optional[List[Any]] = None, version: str = "1.0") -> List[Any]:
        """One call of the TV's API, and its result. _Refused when the TV wants a registration; SonyError, with the TV's own
        words, when it answers that it will not."""
        response = await self._post(service, json={"method": method, "params": params or [], "id": 1, "version": version})
        async with response:
            if response.status in (401, 403):
                raise _Refused()
            if response.status != 200:
                raise ConnectionError(f"The Sony TV answered {response.status}")
            answer = await response.json(content_type=None)
        if not isinstance(answer, dict):
            raise ConnectionError("The Sony TV sent an answer that is not one")
        error = answer.get("error")
        if error:
            if isinstance(error, list) and error and error[0] in (401, 403):
                raise _Refused()
            words = one_line(error[1] if isinstance(error, list) and len(error) > 1 else error, 120)
            raise SonyError(words or "the TV refused")
        result = answer.get("result", answer.get("results", []))
        return result if isinstance(result, list) else []

    async def _describe(self) -> None:
        """What the TV is, its HDMI sockets and its remote's keys, read once as the connection is made."""
        info = (await self._rest("system", "getSystemInformation") or [{}])[0]
        model = one_line(info.get("model")) if isinstance(info, dict) else ""
        self.tv_info.hello_info = {}
        self.tv_info.system_info = {"modelName": f"Sony {model}"} if model else {"modelName": "Sony TV"}
        self._uris, inputs = {}, {}
        with contextlib.suppress(SonyError):            # in standby some TVs do not list them: the next connection does
            listed = (await self._rest("avContent", "getCurrentExternalInputsStatus") or [[]])[0]
            for item in listed if isinstance(listed, list) else []:
                socket = _HDMI.fullmatch(str(item.get("uri", ""))) if isinstance(item, dict) else None
                if socket:
                    name = f"HDMI_{socket.group(1)}"
                    self._uris[name] = item["uri"]
                    inputs[name] = {"id": name, "label": one_line(item.get("label") or item.get("title")) or name.replace("_", " ")}
        self.tv_state.inputs = dict(sorted(inputs.items(), key=lambda entry: int(entry[0][5:])))
        self._codes = {}
        with contextlib.suppress(SonyError):
            remote = await self._rest("system", "getRemoteControllerInfo")
            for key in remote[1] if len(remote) > 1 and isinstance(remote[1], list) else []:
                if isinstance(key, dict) and isinstance(key.get("name"), str) and isinstance(key.get("value"), str):
                    self._codes[key["name"]] = key["value"]

    async def _read_power(self) -> Dict[str, Any]:
        status = (await self._rest("system", "getPowerStatus") or [{}])[0]
        status = status.get("status") if isinstance(status, dict) else None
        power: Dict[str, Any] = {"state": "Active" if status == "active" else "Active Standby"} if status else {}
        self.tv_state.power_state = power
        self.tv_state.is_on = power["state"] == "Active" if power else None
        return power

    async def _read_volume(self) -> None:
        try:
            outputs = (await self._rest("audio", "getVolumeInformation") or [[]])[0]
        except SonyError:                               # (the display is turned off)
            return
        speaker = next((item for item in outputs if isinstance(item, dict) and item.get("target") == "speaker"),
                       outputs[0] if outputs and isinstance(outputs[0], dict) else None)
        if speaker is not None:
            volume, mute = speaker.get("volume"), speaker.get("mute")
            self.tv_state.volume = volume if isinstance(volume, int) and not isinstance(volume, bool) else None
            self.tv_state.muted = mute if isinstance(mute, bool) else None

    async def _read_playing(self) -> Optional[str]:
        """What is on the screen: an HDMI socket, or something that is not one (an app answers "Illegal State")."""
        try:
            playing = (await self._rest("avContent", "getPlayingContentInfo") or [{}])[0]
        except SonyError:
            playing = {}
        uri = str(playing.get("uri", "")) if isinstance(playing, dict) else ""
        socket = _HDMI.fullmatch(uri)
        self.tv_state.current_input = f"HDMI_{socket.group(1)}" if socket else None
        self.tv_state.current_app_id = one_line(uri) or "app"
        return self.tv_state.current_app_id

    async def _refresh(self) -> None:
        await self._read_power()
        if self.tv_state.is_on:
            await self._read_volume()
            await self._read_playing()
        else:
            self.tv_state.current_input = self.tv_state.current_app_id = None

    def _shown(self):
        state = self.tv_state
        return dict(state.power_state), state.volume, state.muted, state.current_input, state.current_app_id

    async def _say_changes(self) -> None:
        previous = self._shown()
        await self._refresh()
        if self._shown() != previous:
            await self._notify()

    async def _poll(self) -> None:
        """The TV pushes nothing: it is asked now and then. One that has stopped answering, or wants to be registered with
        again (its cookie has run out), is told of at once, and the service connects again."""
        while self._alive:
            await asyncio.sleep(self.POLL_INTERVAL)
            if not self._alive:
                return
            try:
                await self._say_changes()
            except (aiohttp.ClientError, asyncio.TimeoutError, ConnectionError, ValueError, _Refused, SonyError):
                if self._alive:
                    self._alive = False
                    self._poller = None
                    self.tv_state.power_state = {}
                    self.tv_state.is_on = False
                    await self._notify()
                return

    async def _command(self, service: str, method: str, params: Dict[str, Any]) -> Dict[str, Any]:
        try:
            await self._rest(service, method, [params])
        except _Refused as e:
            raise ConnectionError("The Sony TV wants this table to register again") from e
        return {}

    async def _ircc(self, code: str) -> None:
        async def send(what: str) -> int:
            response = await self._post(
                self._ircc_path, data=_IRCC.format(code=what),
                headers={"SOAPACTION": '"urn:schemas-sony-com:service:IRCC:1#X_SendIRCC"', "Content-Type": "text/xml; charset=UTF-8"},
            )
            async with response:
                return response.status
        now = self._clock()
        # (None, and not zero, for "never": the steady clock counts from the start of the machine, and a room that has been up for
        # less than the silence would otherwise skip the first look)
        if self._ircc_at is None or now - self._ircc_at > self.IRCC_IDLE_S:
            # Some TVs drop the first key after a long silence, and name this service in capitals: an empty key finds out both.
            with contextlib.suppress(aiohttp.ClientError, asyncio.TimeoutError):
                if await send("") == 404:
                    self._ircc_path = self._ircc_path.swapcase()
        self._ircc_at = now
        status = await send(code)
        if status in (401, 403):
            raise ConnectionError("The Sony TV wants this table to register again")
        if status != 200:
            raise SonyError(f"the TV answered {status} to that key")

    # What the table asks

    async def button(self, name: str) -> None:
        if name not in _KEYS:
            raise TvError(f"The Sony TV does not support this remote key: {name}")
        code = self._codes.get(_KEYS[name])
        if code is None:
            raise TvError(f"This Sony TV's remote has no {name.lower()} key")
        await self._ircc(code)

    async def power_off(self) -> None:
        await self._command("system", "setPowerStatus", {"status": False})
        await self._say_changes()

    async def power_on(self) -> Dict[str, Any]:
        try:
            await self._command("system", "setPowerStatus", {"status": True})
        except SonyError:
            await self._ircc(self._codes.get("WakeUp", WAKE_CODE))
        await self._say_changes()
        return {}

    async def volume_up(self) -> Dict[str, Any]:
        return await self._command("audio", "setAudioVolume", {"target": "speaker", "volume": "+1"})

    async def volume_down(self) -> Dict[str, Any]:
        return await self._command("audio", "setAudioVolume", {"target": "speaker", "volume": "-1"})

    async def set_volume(self, volume: int) -> Dict[str, Any]:
        return await self._command("audio", "setAudioVolume", {"target": "speaker", "volume": str(int(volume))})

    async def set_mute(self, mute: bool) -> Dict[str, Any]:
        return await self._command("audio", "setAudioMute", {"status": bool(mute)})

    async def channel_up(self) -> Dict[str, Any]:
        await self.button("CHANNELUP")
        return {}

    async def channel_down(self) -> Dict[str, Any]:
        await self.button("CHANNELDOWN")
        return {}

    async def set_channel(self, channel: str) -> Dict[str, Any]:
        if not isinstance(channel, str) or not re.fullmatch(r"[0-9]{1,5}", channel):
            raise TvError("Sony channel entry supports whole channel numbers using the number keys")
        for digit in channel:
            await self.button(digit)
            await asyncio.sleep(self.KEY_DELAY)
        await self.button("ENTER")
        return {}

    async def get_inputs(self) -> List[Dict[str, Any]]:
        return list(self.tv_state.inputs.values())

    async def set_input(self, input_id: str) -> Dict[str, Any]:
        uri = self._uris.get(input_id)
        if uri is None:
            raise TvError(f"The Sony TV has no input called {input_id!r}")
        return await self._command("avContent", "setPlayContent", {"uri": uri})

    async def get_apps(self) -> Optional[List[Dict[str, Any]]]:
        return None

    async def launch_app(self, app: str) -> Dict[str, Any]:
        raise TvError("Starting an app on a Sony TV from the table is not supported")

    async def send_message(self, message: str) -> Dict[str, Any]:
        raise TvError("A Sony TV does not support an on-screen message from the table")

    async def move(self, d_x: int, d_y: int, down: int = 0) -> None:
        raise TvError("Sony pointer control is unavailable; use the arrow keys and OK")

    async def click(self) -> None:
        raise TvError("Sony pointer control is unavailable; use the arrow keys and OK")

    async def scroll(self, d_x: int, d_y: int) -> None:
        raise TvError("Sony pointer control is unavailable; use the arrow keys and OK")

    async def get_volume(self) -> Optional[int]:
        await self._read_volume()
        return self.tv_state.volume

    async def get_muted(self) -> Optional[bool]:
        await self._read_volume()
        return self.tv_state.muted

    async def get_input(self) -> Optional[str]:
        return await self._read_playing()

    async def get_current_app(self) -> Optional[str]:
        return await self._read_playing()

    async def get_current_channel(self) -> Dict[str, Any]:
        return {}

    async def get_power_state(self) -> Dict[str, Any]:
        return await self._read_power()
