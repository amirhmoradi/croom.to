"""
The loopback web site that hosts the room's page for a Jitsi Meet meeting (spec 2026-11-29, decision 9): the page, its script and
one-time join parameters, for the room's own browser only.

The page is served for one server, named in its address (`/meeting?server=meet.example.org`), and only when that server is on the
room's list. Its content security policy lets it load a script and a frame from `https://<server>` and from nowhere else, and its
permissions policy hands the camera, the microphone and the like to that origin and to no other. A mistake anywhere above this
(a link read wrongly, a list compared wrongly) therefore still cannot make the page load another server's script.
"""

import secrets
from pathlib import Path
from typing import Any, Dict, Iterable, Optional

from aiohttp import web

from croom.links import jitsi_domain, jitsi_domains

PAGE_DIR = Path(__file__).parent / "jitsi_page"
LOOPBACK_PEERS = ("127.0.0.1", "::1")
# The join answer may carry the server's token and the meeting's password. The TV's browser keeps a persistent profile, so the answer
# must never reach its disk cache.
NO_STORE_HEADERS = {"Cache-Control": "no-store", "Pragma": "no-cache"}
# What the meeting's frame may use of the room: handed to the join's server and to nobody else. Screen capture is not: a room shares
# nothing in this version.
DELEGATED = ("camera", "microphone", "speaker-selection", "autoplay", "fullscreen", "screen-wake-lock")
WITHHELD = ("display-capture", "geolocation", "usb", "hid", "serial", "bluetooth", "midi", "payment", "clipboard-read")


def page_policies(server: str) -> Dict[str, str]:
    """The headers of the page for a join on `server` (an entry of the room's list): what it may load, and what it may hand on."""
    origin = f"https://{server}"
    csp = "; ".join([
        "default-src 'none'",
        f"script-src 'self' {origin}",
        f"frame-src {origin}",
        "connect-src 'self'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data:",
        "base-uri 'none'",
        "form-action 'none'",
        "frame-ancestors 'none'",
    ])
    permissions = ", ".join([f'{feature}=(self "{origin}")' for feature in DELEGATED] + [f"{feature}=()" for feature in WITHHELD])
    return {
        "Content-Security-Policy": csp,
        "Permissions-Policy": permissions,
        "Referrer-Policy": "no-referrer",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-cache",
    }


class JitsiSite:
    """Serves the Jitsi page on 127.0.0.1 only; join parameters are handed out once per token."""

    def __init__(self, servers: Iterable[str] = (), host: str = "127.0.0.1", port: int = 0):
        self.servers = jitsi_domains(servers)   # the room's Jitsi Meet servers: the page is served for one of these only
        self._host = host
        self._requested_port = port
        self._joins: Dict[str, Dict[str, Any]] = {}
        self._runner: Optional[web.AppRunner] = None
        self.port: Optional[int] = None

    def register_join(self, params: Dict[str, Any]) -> str:
        """Store one join's parameters and return the token the page presents to fetch them once."""
        token = secrets.token_urlsafe(24)
        self._joins[token] = dict(params)
        return token

    def forget_joins(self) -> None:
        """Drop the parameters of joins the page never fetched (a join given up before its page loaded): a token or a password
        does not wait in memory for a page that will not come."""
        self._joins.clear()

    def url(self, path: str = "/meeting") -> str:
        return f"http://{self._host}:{self.port}{path}"

    def meeting_url(self, server: str, token: str) -> str:
        """The page's address for a join on `server`. The token travels in the fragment, so it reaches no server and no log."""
        return f"{self.url('/meeting')}?server={server}#{token}"

    def create_app(self) -> web.Application:
        app = web.Application(middlewares=[self._loopback_only])
        app.router.add_get("/meeting", self._page)
        app.router.add_get("/static/meeting.js", self._script)
        app.router.add_get("/join/{token}", self._join)
        return app

    @web.middleware
    async def _loopback_only(self, request: web.Request, handler):
        if request.remote not in LOOPBACK_PEERS:
            return web.Response(status=403, text="This page is for the room's own browser.")
        return await handler(request)

    async def _page(self, request: web.Request) -> web.StreamResponse:
        asked = request.query.get("server", "")
        server = jitsi_domain(asked)
        if not server or server != asked or server not in self.servers:
            return web.Response(status=404, text="This room has no Jitsi Meet server of that name.",
                                headers={"Content-Security-Policy": "default-src 'none'"})
        html = (PAGE_DIR / "meeting.html").read_text(encoding="utf-8")
        return web.Response(text=html, content_type="text/html", headers=page_policies(server))

    async def _script(self, request: web.Request) -> web.StreamResponse:
        return web.FileResponse(PAGE_DIR / "meeting.js", headers={"Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff"})

    async def _join(self, request: web.Request) -> web.Response:
        params = self._joins.pop(request.match_info["token"], None)
        if params is None:
            return web.json_response({"error": "unknown or already used join token"}, status=404, headers=NO_STORE_HEADERS)
        return web.json_response(params, headers=NO_STORE_HEADERS)

    async def start(self) -> int:
        self._runner = web.AppRunner(self.create_app())
        await self._runner.setup()
        site = web.TCPSite(self._runner, self._host, self._requested_port)
        await site.start()
        self.port = self._runner.addresses[0][1]
        return self.port

    async def stop(self) -> None:
        if self._runner is not None:
            await self._runner.cleanup()
            self._runner = None
        self.port = None
        self._joins.clear()
