"""A Roku TV for the tests: its External Control Protocol on a real socket of this machine, answering as the TVs whose
answers ctalkington/python-rokuecp keeps as fixtures do (an onn Roku TV, model 7820X), with a power and an input that
follow the keys it is sent."""
from typing import List

from aiohttp import web


class RokuTv:
    def __init__(self, **info):
        self.info = dict({
            "serial-number": "YN00H5555555", "device-id": "S0A3555555555", "vendor-name": "Onn", "model-name": "100005844",
            "model-number": "7820X", "is-tv": "true", "wifi-mac": "d8:13:99:f8:b0:c6", "ethernet-mac": "d4:3a:2e:07:fd:cb",
            "network-type": "wifi", "friendly-device-name": '58" Onn Roku TV', "user-device-name": "Boardroom Roku",
            "power-mode": "PowerOn", "supports-wake-on-wlan": "true",
        }, **info)
        self.apps = [("tvinput.hdmi2", "tvin", "Satellite TV"), ("tvinput.hdmi1", "tvin", "Room computer"),
                     ("tvinput.dtv", "tvin", "Antenna TV"), ("12", "", "Netflix"), ("13", "", "Prime Video")]
        self.active = "tvinput.hdmi2"       # "" is the home screen
        self.limited = False                # True: Control by mobile apps does not allow commands
        self.down = False                   # True: every request is answered 500
        self.requests: List[str] = []       # "POST /keypress/Home", in order
        self.port = 0
        self._runner = None

    def posts(self) -> List[str]:
        return [request[5:] for request in self.requests if request.startswith("POST ")]

    async def __aenter__(self) -> "RokuTv":
        app = web.Application()
        app.router.add_route("*", "/{tail:.*}", self._serve)
        self._runner = web.AppRunner(app)
        await self._runner.setup()
        site = web.TCPSite(self._runner, "127.0.0.1", 0)
        await site.start()
        self.port = site._server.sockets[0].getsockname()[1]
        return self

    async def __aexit__(self, *args) -> None:
        await self._runner.cleanup()

    async def stop(self) -> None:
        """The TV leaves the network."""
        await self._runner.cleanup()

    def _xml(self, body: str) -> web.Response:
        return web.Response(text='<?xml version="1.0" encoding="UTF-8" ?>\n' + body, content_type="text/xml")

    async def _serve(self, request: web.Request) -> web.Response:
        path = request.path
        self.requests.append(f"{request.method} {path}")
        if self.down:
            return web.Response(status=500)
        if request.method == "GET" and path == "/query/device-info":
            fields = "".join(f"<{name}>{_escaped(value)}</{name}>" for name, value in self.info.items())
            return self._xml(f"<device-info>{fields}</device-info>")
        if request.method == "GET" and path == "/query/apps":
            apps = "".join(
                f'<app id="{ident}"{f" type={chr(34)}{kind}{chr(34)}" if kind else ""} version="1.0.0">{_escaped(title)}</app>'
                for ident, kind, title in self.apps)
            return self._xml(f"<apps>{apps}</apps>")
        if request.method == "GET" and path == "/query/active-app":
            known = {ident: (kind, title) for ident, kind, title in self.apps}
            if self.active in known:
                kind, title = known[self.active]
                app = f'<app id="{self.active}"{f" type={chr(34)}{kind}{chr(34)}" if kind else ""} version="1.0.0">{title}</app>'
            else:
                app = "<app>Roku</app>"
            return self._xml(f"<active-app>{app}</active-app>")
        if request.method != "POST":
            return web.Response(status=404)
        if self.limited:
            return web.Response(status=403)
        if path == "/keypress/PowerOff":
            self.info["power-mode"] = "DisplayOff"
        elif path == "/keypress/PowerOn":
            self.info["power-mode"] = "PowerOn"
        elif path == "/keypress/Home":
            self.active = ""
        elif path.startswith("/launch/"):
            if path[8:] not in {ident for ident, _, _ in self.apps}:
                return web.Response(status=404)
            self.active = path[8:]
        elif not path.startswith("/keypress/"):
            return web.Response(status=404)
        return web.Response(status=200)


def _escaped(text: str) -> str:
    return text.replace("&", "&amp;").replace("<", "&lt;").replace('"', "&quot;")
