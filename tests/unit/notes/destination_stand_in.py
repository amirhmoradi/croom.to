"""A stand-in for the notes' destinations (spec 2026-12-08 notes to your tools): a WebDAV server answering as Nextcloud 35 was found to
answer in a container on 2026-12-08 (spec section 2), and a webhook receiver, over TLS under a certificate the test makes. No real
Nextcloud and no real receiver is ever used.

- An account's folder: PUT under /remote.php/dav/files/room/Notes/ with the account's app password; 201 for a new name, 412 for a name
  that exists when the request says If-None-Match: *, 204 when it overwrites; 404 for a folder that does not exist (not RFC 4918's
  409); 401 for a wrong password.
- A file drop: PUT under /public.php/dav/files/<TOKEN>/ as `anonymous` with the share's password, and X-Requested-With:
  XMLHttpRequest, as Nextcloud's manual asks of every non-GET request there (401 without it); a name that exists is kept beside as
  "name (2).md"; GET and PROPFIND 405: the room can add a file and can neither read nor list the folder.
- A webhook receiver: POST /hooks/notes, 204, keeping the headers and the body.

`misbehave` is a list the requests take from, one item each, in order (an empty list: all is well):

    "timeout"     no answer for longer than the room waits
    "drop"        the connection closed before an answer, nothing kept
    "lost"        the file or the body kept, then the connection closed before the answer
    "429:<s>"     429 with Retry-After: <s>
    "503", "500", "410", "413", "507"   that answer
    "redirect"    302 to another host

Every request is kept in `requests` ({"method", "path", "headers", "body"}); the folders' files in `files` ({folder: {name: bytes}}).
"""

import asyncio
import base64
import ssl
from pathlib import Path
from typing import Any, Dict, List

from aiohttp import web

USER, APP_PASSWORD = "room", "Kq7wX-p2mZr-Lt9vB-c4nYs-Hd3fJ"
TOKEN, SHARE_PASSWORD = "Fd8sQm2LxRt5PkWz", "drop it here, please"
WEBHOOK_SECRET = "whsec_" + base64.b64encode(bytes(range(32))).decode()
ACCOUNT_FOLDER = f"/remote.php/dav/files/{USER}/Notes/"
FILE_DROP = f"/public.php/dav/files/{TOKEN}/"
HOOK = "/hooks/notes"
NAMES = ("cloud.example.org", "hooks.example.org", "localhost")


class Destinations:
    def __init__(self, paths: Dict[str, Path], delay: float = 2.0):
        self.paths = paths
        self.delay = delay                   # what "timeout" waits: longer than the room's own wait in the tests
        self.misbehave: List[str] = []
        self.requests: List[Dict[str, Any]] = []
        self.files: Dict[str, Dict[str, bytes]] = {ACCOUNT_FOLDER: {}, FILE_DROP: {}}
        self.hooks: List[Dict[str, Any]] = []
        self.on_request = None
        self.port = 0
        self._runner = None
        app = web.Application()
        app.router.add_route("*", "/remote.php/dav/files/{tail:.*}", self.account)
        app.router.add_route("*", "/public.php/dav/files/{tail:.*}", self.file_drop)
        app.router.add_route("*", "/hooks/{tail:.*}", self.hook)
        self.app = app

    async def start(self) -> int:
        context = ssl.create_default_context(ssl.Purpose.CLIENT_AUTH)
        context.load_cert_chain(self.paths["cert"], self.paths["key"])
        self._runner = web.AppRunner(self.app)
        await self._runner.setup()
        site = web.TCPSite(self._runner, "127.0.0.1", 0, ssl_context=context)
        await site.start()
        self.port = site._server.sockets[0].getsockname()[1]
        return self.port

    async def close(self):
        if self._runner is not None:
            await self._runner.cleanup()

    def address(self, path: str = ACCOUNT_FOLDER, host: str = "cloud.example.org") -> str:
        return f"https://{host}:{self.port}{path}"

    async def _keep(self, request) -> bytes:
        if self.on_request is not None:
            self.on_request()                    # what the test looks at the moment a request arrives (the recording folder)
        body = await request.read()
        self.requests.append({"method": request.method, "path": request.path, "headers": dict(request.headers), "body": body})
        return body

    async def _misbehaved(self, request, keep):
        what = self.misbehave.pop(0) if self.misbehave else ""
        if what == "timeout":
            await asyncio.sleep(self.delay)
            return web.Response(status=201)
        if what in ("drop", "lost"):
            if what == "lost":
                keep()
            request.transport.close()
            return web.Response(status=201)
        if what.startswith("429:"):
            return web.Response(status=429, headers={"Retry-After": what[4:]})
        if what == "redirect":
            return web.Response(status=302, headers={"Location": "https://elsewhere.example.net/"})
        if what.isdigit():
            return web.Response(status=int(what), text="a server's own words: https://cloud.example.org/s/secret-token")
        return None

    @staticmethod
    def _basic(request):
        header = request.headers.get("Authorization", "")
        if not header.startswith("Basic "):
            return None
        try:
            user, _, password = base64.b64decode(header[6:]).decode("utf-8").partition(":")
        except ValueError:
            return None
        return user, password

    async def account(self, request):
        body = await self._keep(request)
        folder, _, name = request.path.rpartition("/")
        folder += "/"
        if self._basic(request) != (USER, APP_PASSWORD):
            return web.Response(status=401)
        if request.method != "PUT":
            return web.Response(status=405)
        files = self.files.get(folder)

        def keep():
            files[name] = body

        misbehaved = await self._misbehaved(request, keep)
        if misbehaved is not None:
            return misbehaved
        if files is None:
            return web.Response(status=404)                  # what Nextcloud 35 answered, not RFC 4918's 409
        if name in files:
            if request.headers.get("If-None-Match") == "*":
                return web.Response(status=412)
            files[name] = body
            return web.Response(status=204)
        files[name] = body
        return web.Response(status=201)

    async def file_drop(self, request):
        body = await self._keep(request)
        folder, _, name = request.path.rpartition("/")
        folder += "/"
        if folder != FILE_DROP:
            return web.Response(status=404)
        if request.method != "GET" and request.headers.get("X-Requested-With") != "XMLHttpRequest":
            return web.Response(status=401)                  # Nextcloud's manual: non-GET requests to /public.php/dav need it
        if self._basic(request) != ("anonymous", SHARE_PASSWORD):
            return web.Response(status=401)
        if request.method != "PUT":
            return web.Response(status=405)                  # upload only: no read, no list
        files = self.files[FILE_DROP]

        def keep():
            files[self._free(files, name)] = body

        misbehaved = await self._misbehaved(request, keep)
        if misbehaved is not None:
            return misbehaved
        keep()
        return web.Response(status=201)

    @staticmethod
    def _free(files, name):
        if name not in files:
            return name
        stem = name[:-3] if name.endswith(".md") else name
        number = 2
        while f"{stem} ({number}).md" in files:
            number += 1
        return f"{stem} ({number}).md"

    async def hook(self, request):
        body = await self._keep(request)
        if request.method != "POST" or request.path != HOOK:
            return web.Response(status=404)

        def keep():
            self.hooks.append({"headers": dict(request.headers), "body": body})

        misbehaved = await self._misbehaved(request, keep)
        if misbehaved is not None:
            return misbehaved
        keep()
        return web.Response(status=204)
