"""
The loopback web site that hosts the room's page for a Microsoft Teams meeting (spec 2026-11-29 Teams, decision 9): the page, its
scripts, Microsoft's calling library as the room downloaded it, and one-time join parameters, for the room's own browser only.

The site listens on 127.0.0.1 and the page is addressed as http://localhost:<port>: the library refuses to start on 127.0.0.1 ("ACS
Web Calling SDK must be used through https, file:, or localhost", seen when the real library was loaded on 2026-11-30), and
Chromium's localhost is the loopback address. The page's content security policy lets it run its own scripts only (the library is
served from here, never from a CDN), start workers from blobs as the library does, and talk to Microsoft's documented calling domains;
its permissions policy hands the camera, the microphone and the like to the page and to nothing else.
"""

import secrets
from pathlib import Path
from typing import Any, Callable, Dict, Optional

from aiohttp import web

PAGE_DIR = Path(__file__).parent / "teams_page"
LOOPBACK_PEERS = ("127.0.0.1", "::1")
# The join answer carries a token. The TV's browser keeps a persistent profile, so the answer must never reach its disk cache.
NO_STORE_HEADERS = {"Cache-Control": "no-store", "Pragma": "no-cache"}
# Where Microsoft says the Calling SDK signals and reports ("Network recommendations": signaling, telemetry, registration). Media is
# WebRTC, which a content security policy does not cover.
MICROSOFT = ("*.skype.com", "*.microsoft.com", "*.azure.net", "*.azure.com", "*.office.com")
DELEGATED = ("camera", "microphone", "speaker-selection", "autoplay", "fullscreen", "screen-wake-lock")
WITHHELD = ("display-capture", "geolocation", "usb", "hid", "serial", "midi", "payment", "clipboard-read")
SCRIPTS = {"meeting.js": "meeting.js", "azure-globals.js": "azure-globals.js"}


def page_policies() -> Dict[str, str]:
    """The headers of the meeting page: what it may load and reach, and what it may use."""
    reach = " ".join(f"https://{domain} wss://{domain}" for domain in MICROSOFT)
    csp = "; ".join([
        "default-src 'none'",
        "script-src 'self'",
        "worker-src 'self' blob:",
        f"connect-src 'self' {reach}",
        "media-src 'self' blob:",
        "img-src 'self' data: blob:",
        "style-src 'self' 'unsafe-inline'",
        "frame-src 'none'",
        "base-uri 'none'",
        "form-action 'none'",
        "frame-ancestors 'none'",
    ])
    permissions = ", ".join([f"{feature}=(self)" for feature in DELEGATED] + [f"{feature}=()" for feature in WITHHELD])
    return {
        "Content-Security-Policy": csp,
        "Permissions-Policy": permissions,
        "Referrer-Policy": "no-referrer",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-cache",
    }


class TeamsSite:
    """Serves the Teams page on 127.0.0.1 only; join parameters are handed out once per key. `library` answers where the room keeps
    Microsoft's calling library, or None while it has not been downloaded."""

    def __init__(self, library: Callable[[], Optional[Path]], host: str = "127.0.0.1", port: int = 0):
        self._library = library
        self._host = host
        self._requested_port = port
        self._joins: Dict[str, Dict[str, Any]] = {}
        self._runner: Optional[web.AppRunner] = None
        self.port: Optional[int] = None

    def register_join(self, params: Dict[str, Any]) -> str:
        """Store one join's parameters and return the key the page presents to fetch them once."""
        key = secrets.token_urlsafe(24)
        self._joins[key] = dict(params)
        return key

    def forget_joins(self) -> None:
        """Drop the parameters of joins the page never fetched: a token does not wait in memory for a page that will not come."""
        self._joins.clear()

    def url(self, path: str = "/meeting") -> str:
        return f"http://localhost:{self.port}{path}"

    def meeting_url(self, key: str) -> str:
        """The page's address for a join. The key travels in the fragment, so it reaches no server and no log."""
        return f"{self.url('/meeting')}#{key}"

    def create_app(self) -> web.Application:
        app = web.Application(middlewares=[self._loopback_only])
        app.router.add_get("/meeting", self._page)
        app.router.add_get("/static/acs.js", self._library_script)
        app.router.add_get("/static/{name}", self._script)
        app.router.add_get("/join/{key}", self._join)
        return app

    @web.middleware
    async def _loopback_only(self, request: web.Request, handler):
        if request.remote not in LOOPBACK_PEERS:
            return web.Response(status=403, text="This page is for the room's own browser.")
        return await handler(request)

    async def _page(self, request: web.Request) -> web.StreamResponse:
        html = (PAGE_DIR / "meeting.html").read_text(encoding="utf-8")
        return web.Response(text=html, content_type="text/html", headers=page_policies())

    async def _script(self, request: web.Request) -> web.StreamResponse:
        name = SCRIPTS.get(request.match_info["name"])
        if name is None:
            raise web.HTTPNotFound()
        return web.FileResponse(PAGE_DIR / name, headers={"Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff",
                                                          "Content-Type": "text/javascript"})

    async def _library_script(self, request: web.Request) -> web.StreamResponse:
        path = self._library()
        if path is None:
            return web.Response(status=404, text="Microsoft's calling library is not on this room: download it in Settings, Meetings.")
        return web.FileResponse(path, headers={"Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff",
                                               "Content-Type": "text/javascript"})

    async def _join(self, request: web.Request) -> web.Response:
        params = self._joins.pop(request.match_info["key"], None)
        if params is None:
            return web.json_response({"error": "unknown or already used join key"}, status=404, headers=NO_STORE_HEADERS)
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
