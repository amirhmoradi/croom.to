"""A Sony Bravia for the tests: its REST API and IRCC service on a real socket of this machine, as Sony's REST API
specification and Drafteed/pybravia describe a TV: registration with a code it shows, a cookie with a date no parser accepts,
"Illegal State" for what is playing while an app is up, "Display Is Turned off" in standby, and an IRCC service named in
capitals. Its power, volume and input follow what it is told."""
import base64
import re
import secrets
from typing import Any, Dict, List

from aiohttp import web

CODES = {"Home": "AAAAAQAAAAEAAABgAw==", "Confirm": "AAAAAQAAAAEAAABlAw==", "Return": "AAAAAgAAAJcAAAAjAw==",
         "Up": "AAAAAQAAAAEAAAB0Aw==", "Num7": "AAAAAQAAAAEAAAAGAw==", "Mute": "AAAAAQAAAAEAAAAUAw==",
         "ChannelUp": "AAAAAQAAAAEAAAAQAw==", "WakeUp": "AAAAAQAAAAEAAAAuAw==", "TvPower": "AAAAAQAAAAEAAAAVAw=="}


class SonyTv:
    def __init__(self):
        self.pin = ""                       # the code on the TV's screen; "" while it shows none
        self.clients: Dict[str, str] = {}   # the ids it registered, each with the code it was registered with
        self.tokens: List[str] = []         # the cookies it handed out and still accepts
        self.power = "active"
        self.volume, self.mute = 20, False
        self.playing = "extInput:hdmi?port=2"      # "" is an app
        self.ip_control = True              # False: every request is refused, as with IP control switched off
        self.power_command = True           # False: setPowerStatus answers an error, as some models do in standby
        self.ircc_path = "IRCC"
        self.calls: List[str] = []          # "system.setPowerStatus {...}" and "ircc <code>", in order
        self.registrations = 0
        self.port = 0
        self._runner = None

    def did(self) -> List[str]:
        """What it was told to do, without what it was asked."""
        return [call for call in self.calls if call.split(".")[-1].split(" ")[0].startswith(("set", "ircc"))]

    async def __aenter__(self) -> "SonyTv":
        app = web.Application()
        app.router.add_post("/sony/{service}", self._serve)
        self._runner = web.AppRunner(app)
        await self._runner.setup()
        site = web.TCPSite(self._runner, "127.0.0.1", 0)
        await site.start()
        self.port = site._server.sockets[0].getsockname()[1]
        return self

    async def __aexit__(self, *args) -> None:
        await self._runner.cleanup()

    async def stop(self) -> None:
        await self._runner.cleanup()

    def _allowed(self, request: web.Request) -> bool:
        return request.cookies.get("auth") in self.tokens

    @staticmethod
    def _answer(result: Any = None, error: Any = None) -> web.Response:
        return web.json_response({"error": error, "id": 1} if error else {"result": result if result is not None else [], "id": 1})

    async def _serve(self, request: web.Request) -> web.Response:
        service = request.match_info["service"]
        if not self.ip_control:
            return web.Response(status=403)
        if service.lower() == "ircc":
            if service != self.ircc_path:
                return web.Response(status=404)
            if not self._allowed(request):
                return web.Response(status=403)
            assert request.headers["SOAPACTION"] == '"urn:schemas-sony-com:service:IRCC:1#X_SendIRCC"'
            code = re.search(r"<IRCCCode>(.*?)</IRCCCode>", await request.text()).group(1)
            self.calls.append(f"ircc {code}")
            if code == CODES["WakeUp"]:
                self.power = "active"
            return web.Response(status=200 if code in CODES.values() or code == "" else 500)
        body = await request.json()
        method, params = body["method"], body["params"]
        assert body["version"] == "1.0" and body["id"] == 1
        if service == "accessControl" and method == "actRegister":
            return self._register(request, params)
        if not self._allowed(request):
            return web.Response(status=403)
        self.calls.append(f"{service}.{method} {params[0] if params else ''}".strip())
        handler = getattr(self, f"_{service}_{method}", None)
        if handler is None:
            return self._answer(error=[12, "No Such Method"])
        return handler(params[0] if params else {})

    def _register(self, request: web.Request, params: List[Any]) -> web.Response:
        self.registrations += 1
        client = params[0]["clientid"]
        assert params[0]["nickname"] == "Croom" and params[0]["level"] == "private"
        given = base64.b64decode(request.headers.get("Authorization", "Basic Og==").split(" ")[1]).decode().partition(":")[2]
        if self.clients.get(client) == given or (self.pin and given == self.pin):
            self.clients[client] = given
            self.pin = ""
            token = secrets.token_hex(16)
            self.tokens.append(token)
            response = self._answer([])
            # As the TV sends it: a date that is not one, which a cookie parser stumbles over
            response.headers["Set-Cookie"] = f"auth={token}; Path=/sony/; Max-Age=1209600; Expires=Do., 26 Nov. 2026 21:02:09 GMT+00:00"
            return response
        if client not in self.clients:
            self.pin = f"{secrets.randbelow(10000):04d}"       # the TV shows a new code
            while self.pin == "0000":
                self.pin = f"{secrets.randbelow(10000):04d}"
        return web.Response(status=401)

    # system

    def _system_getSystemInformation(self, _):
        return self._answer([{"product": "TV", "region": "XEU", "language": "eng", "model": "KD-55X85J", "serial": "1234567",
                              "macAddr": "AA:BB:CC:DD:EE:80", "name": "BRAVIA", "generation": "5.4.0"}])

    def _system_getPowerStatus(self, _):
        return self._answer([{"status": self.power}])

    def _system_setPowerStatus(self, params):
        if not self.power_command:
            return self._answer(error=[40005, "Display Is Turned off"])
        self.power = "active" if params["status"] else "standby"
        return self._answer([])

    def _system_getRemoteControllerInfo(self, _):
        return self._answer([{"bundled": True, "type": "IR_REMOTE_BUNDLE_TYPE_VT6"},
                             [{"name": name, "value": value} for name, value in CODES.items()]])

    # avContent

    def _avContent_getCurrentExternalInputsStatus(self, _):
        return self._answer([[
            {"uri": "extInput:hdmi?port=2", "title": "HDMI 2", "connection": True, "label": "Room computer", "icon": "meta:hdmi"},
            {"uri": "extInput:hdmi?port=1", "title": "HDMI 1", "connection": False, "label": "", "icon": "meta:hdmi"},
            {"uri": "extInput:composite?port=1", "title": "Video", "connection": False, "label": "", "icon": "meta:composite"},
        ]])

    def _avContent_getPlayingContentInfo(self, _):
        if self.power != "active":
            return self._answer(error=[40005, "Display Is Turned off"])
        if not self.playing:
            return self._answer(error=[7, "Illegal State"])
        return self._answer([{"uri": self.playing, "source": "extInput:hdmi", "title": "HDMI"}])

    def _avContent_setPlayContent(self, params):
        self.playing = params["uri"]
        return self._answer([])

    # audio

    def _audio_getVolumeInformation(self, _):
        if self.power != "active":
            return self._answer(error=[40005, "Display Is Turned off"])
        return self._answer([[{"target": "headphone", "volume": 5, "mute": False, "maxVolume": 100, "minVolume": 0},
                              {"target": "speaker", "volume": self.volume, "mute": self.mute, "maxVolume": 100, "minVolume": 0}]])

    def _audio_setAudioVolume(self, params):
        assert params["target"] == "speaker" and isinstance(params["volume"], str)
        level = params["volume"]
        self.volume = self.volume + int(level) if level[0] in "+-" else int(level)
        return self._answer([])

    def _audio_setAudioMute(self, params):
        self.mute = params["status"]
        return self._answer([])
