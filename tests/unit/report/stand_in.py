"""Stand-ins for the helpdesks of Report a problem (spec 2026-12-08 report a problem, section 7), local aiohttp servers that answer as
the documents quoted in the spec's section 2 say, from the request shapes quoted there. No real GLPI or Zammad is ever reached.

- `Glpi`: the legacy REST API (apirest.php): initSession with `Authorization: user_token <key>` (and an App-Token when `app_token` is
  set), POST Ticket/ with `Session-Token` and {"input": {...}}, answered 201 {"id"}, getActiveProfile, killSession; its errors are
  ["ERROR_...", "words"] pairs, at the HTTP statuses GLPI 12.0.3 and 11.0.14 answered in containers (experiments/helpdesks/). As
  those did, it gives a ticket no requester unless the input names one (`_users_id_requester`): GLPI's form fills in the default
  requester, its API does not. `initSession/?get_full_session=true` adds the session, with the account's id in `glpiID` (`ACCOUNT`).
  `misbehave`: "token_login_off", "no_right", "add_fails", "multi" (a 207), "busy" (500 at the ticket), "redirect" (302 at
  initSession), "no_session" (initSession gives no session even when asked), "huge_session" (a session past 64 KiB, as a central
  profile over many entities may have), "giant_session" (past 1 MiB), "unreadable_session" (a 200 that is not JSON, past 1 MiB).
- `Zammad`: POST /api/v1/tickets with `Authorization: Token token=<token>` or `Bearer <token>`, answered 201 {"id", "number"};
  GET /api/v1/users/me; `misbehave`: "no_group" (422), "bearer_only" (only the Bearer form taken), "agent" (users/me an agent's).
- `Hook`: a webhook that keeps what it is sent; `status` is what it answers, and "redirect" answers 302.

Each keeps every request it was sent in `requests`: (method, path, headers, body as text).
"""

import json
from typing import Any, Dict, List, Optional, Set, Tuple

from aiohttp import web

GLPI_KEY, APP_TOKEN, ZAMMAD_TOKEN, HOOK_TOKEN = "glpi-key-5f2a", "app-token-77", "zammad-token-9c", "hook-token-31"
ACCOUNT = 7    # the rooms' account's id in the GLPI stand-in


class StandIn:
    def __init__(self, misbehave: Optional[Set[str]] = None):
        self.misbehave = set(misbehave or ())
        self.requests: List[Tuple[str, str, Dict[str, str], str]] = []
        self.runner: Optional[web.AppRunner] = None
        self.port = 0

    def routes(self, app: web.Application) -> None:
        raise NotImplementedError

    async def start(self) -> "StandIn":
        app = web.Application(middlewares=[self._keep])
        self.routes(app)
        self.runner = web.AppRunner(app)
        await self.runner.setup()
        site = web.TCPSite(self.runner, "127.0.0.1", 0)
        await site.start()
        self.port = site._server.sockets[0].getsockname()[1]
        return self

    async def close(self) -> None:
        if self.runner is not None:
            await self.runner.cleanup()

    @web.middleware
    async def _keep(self, request: web.Request, handler):
        text = await request.text()
        self.requests.append((request.method, request.path_qs, dict(request.headers), text))
        return await handler(request)

    @property
    def url(self) -> str:
        return f"http://127.0.0.1:{self.port}"

    def bodies(self) -> str:
        """Everything the stand-in was sent, as one text: what a test looks for a planted secret in."""
        return "\n".join(f"{m} {p} {json.dumps(h)} {b}" for m, p, h, b in self.requests)


class Glpi(StandIn):
    def __init__(self, misbehave=None, app_token: Optional[str] = None, interface: str = "helpdesk"):
        super().__init__(misbehave)
        self.app_token = app_token
        self.interface = interface
        self.sessions: Set[str] = set()
        self.killed: List[str] = []
        self.tickets: List[Dict[str, Any]] = []

    def routes(self, app):
        app.router.add_get("/apirest.php/initSession/", self.init_session)
        app.router.add_post("/apirest.php/Ticket/", self.ticket)
        app.router.add_get("/apirest.php/getActiveProfile/", self.profile)
        app.router.add_get("/apirest.php/killSession/", self.kill)

    @property
    def url(self) -> str:
        return f"http://127.0.0.1:{self.port}/apirest.php"

    @staticmethod
    def error(code: str, words: str, status: int = 400) -> web.Response:
        return web.json_response([code, words], status=status)

    def _app_refused(self, request) -> Optional[web.Response]:
        if self.app_token is None:
            return None
        if "App-Token" not in request.headers:
            return self.error("ERROR_APP_TOKEN_PARAMETERS_MISSING", "missing parameter app_token")
        if request.headers["App-Token"] != self.app_token:
            return self.error("ERROR_WRONG_APP_TOKEN_PARAMETER", "parameter app_token seems wrong")
        return None

    async def init_session(self, request):
        if "redirect" in self.misbehave:
            raise web.HTTPFound("http://example.net/elsewhere")
        refused = self._app_refused(request)
        if refused is not None:
            return refused
        if "token_login_off" in self.misbehave:
            return self.error("ERROR_LOGIN_WITH_TOKEN_DISABLED", "Login with external token disabled")
        if request.headers.get("Authorization") != f"user_token {GLPI_KEY}":
            return self.error("ERROR_GLPI_LOGIN_USER_TOKEN", "parameter user_token seems invalid", 401)
        token = f"session-{len(self.sessions) + 1}"
        self.sessions.add(token)
        if request.query.get("get_full_session") == "true" and "no_session" not in self.misbehave:
            if "unreadable_session" in self.misbehave:       # a 200 the room cannot read, with no token in sight
                return web.Response(text="<html>" + "x" * (1200 * 1024) + "</html>", content_type="text/html")
            profile = {"id": 1, "name": "Self-Service", "interface": self.interface}
            session: Dict[str, Any] = {"glpiID": ACCOUNT, "glpiname": "croom-rooms", "glpiactiveprofile": profile}
            if "huge_session" in self.misbehave:             # a central profile over many entities: past 64 KiB
                session["glpiactiveentities"] = list(range(30000))
            if "giant_session" in self.misbehave:            # past what the room reads of it: 1 MiB
                session["glpiactiveentities"] = list(range(250000))
            return web.json_response({"session_token": token, "session": session})
        return web.json_response({"session_token": token})

    def _session_refused(self, request) -> Optional[web.Response]:
        refused = self._app_refused(request)
        if refused is not None:
            return refused
        if request.headers.get("Session-Token") not in self.sessions:
            return self.error("ERROR_SESSION_TOKEN_INVALID", "session_token seems invalid", 401)
        return None

    async def ticket(self, request):
        refused = self._session_refused(request)
        if refused is not None:
            return refused
        if "busy" in self.misbehave:
            return web.Response(status=500, text="Internal Server Error")
        if "no_right" in self.misbehave:
            return self.error("ERROR_RIGHT_MISSING", "You don't have permission to perform this action.", 403)
        data = json.loads(await request.text())
        if "add_fails" in self.misbehave:
            return self.error("ERROR_GLPI_ADD", "Failed to add item")
        self.tickets.append(data["input"])
        number = len(self.tickets) + 1233
        if "multi" in self.misbehave:
            return web.json_response([{"id": number, "message": ""}], status=207)
        return web.json_response({"id": number, "message": ""}, status=201, headers={"Location": f"{self.url}/Ticket/{number}"})

    async def profile(self, request):
        refused = self._session_refused(request)
        if refused is not None:
            return refused
        name = "Self-Service" if self.interface == "helpdesk" else "Super-Admin"
        return web.json_response({"active_profile": {"id": 1, "name": name, "interface": self.interface}})

    async def kill(self, request):
        token = request.headers.get("Session-Token")
        if token in self.sessions:
            self.sessions.discard(token)
            self.killed.append(token)
            return web.json_response(True)
        return self.error("ERROR_SESSION_TOKEN_INVALID", "session_token seems invalid", 401)


class Zammad(StandIn):
    def __init__(self, misbehave=None):
        super().__init__(misbehave)
        self.tickets: List[Dict[str, Any]] = []

    def routes(self, app):
        app.router.add_post("/api/v1/tickets", self.ticket)
        app.router.add_get("/api/v1/users/me", self.me)

    def _signed_in(self, request) -> bool:
        said = request.headers.get("Authorization", "")
        if "bearer_only" in self.misbehave:
            return said == f"Bearer {ZAMMAD_TOKEN}"
        return said in (f"Token token={ZAMMAD_TOKEN}", f"Bearer {ZAMMAD_TOKEN}")

    async def ticket(self, request):
        if not self._signed_in(request):
            return web.json_response({"error": "Invalid token!"}, status=401)
        data = json.loads(await request.text())
        if "no_group" in self.misbehave:
            return web.json_response({"error": "No lookup value found for 'group': \"Nowhere\""}, status=422)
        self.tickets.append(data)
        n = len(self.tickets)
        return web.json_response({"id": n, "number": str(31000 + n), "title": data["title"]}, status=201)

    async def me(self, request):
        if not self._signed_in(request):
            return web.json_response({"error": "Invalid token!"}, status=401)
        roles = ["Agent"] if "agent" in self.misbehave else ["Customer"]
        return web.json_response({"id": 7, "login": "rooms@example.org", "roles": roles})


class Hook(StandIn):
    def __init__(self, status: int = 200, misbehave=None):
        super().__init__(misbehave)
        self.status = status
        self.received: List[Dict[str, Any]] = []

    def routes(self, app):
        app.router.add_post("/hooks/croom", self.hook)

    @property
    def url(self) -> str:
        return f"http://127.0.0.1:{self.port}/hooks/croom"

    async def hook(self, request):
        if "redirect" in self.misbehave:
            raise web.HTTPFound("http://example.net/elsewhere")
        self.received.append({"auth": request.headers.get("Authorization"), "json": json.loads(await request.text())})
        return web.json_response({"ok": True}, status=self.status)
