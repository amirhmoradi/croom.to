"""
A stand-in for an organization's Element Call stack, so the room's Element Call provider can be driven in the venv's Chromium without
one (spec 2026-12-08 Element Call, section 7). The browser's requests for made-up names of a call server and a homeserver are routed
here (EcStub.serve). Nothing here reaches Element Call, a homeserver or a media server.

What it answers, as Element Call's own sources say (read 2026-12-08, main at 4708126545, release v0.30.1; spec section 2):

- The call server: `GET /config.json`, with `default_server_config["m.homeserver"].base_url`, the licence agreement's address
  (`ssla`, EcStub.ssla, left out when None) and analytics, when the test names a host for them; every other page is the one-page app (APP_JS):
  - `/login`: the sign-in form (`login_username`, `login_password`, `login_login`), which signs in on the homeserver config.json names
    (`POST /_matrix/client/v3/login`, `m.login.password` with an `m.id.user` identifier), keeps the session in local storage
    (`matrix-auth-store`: user_id, device_id, access_token, passwordlessUser) and goes to `/`.
  - `/room/...`: without a session and with `displayName` in the link, the guest's registration as Element Call makes it
    (src/auth/useRegisterPasswordlessUser.ts, useInteractiveRegistration.ts): an empty `POST /_matrix/client/v3/register` on the
    homeserver, then one with a random user name and password, its flows read from the 401: one of `m.login.dummy` and `m.login.terms`
    only is passed with `m.login.dummy`, a captcha's is answered with no captcha (refused), an email's or a token's is never gone on
    with (the page waits for ever, as Element Call's does); the session kept as Element Call keeps a guest's (`passwordlessUser`
    true, `tempPassword`), the display name set on the homeserver, and the call's room as below; a refused registration shows Join as
    guest. Without a session and without `displayName`, Join as guest (`joincall_displayName`, `joincall_joincall`); with one, as the
    call's Matrix room is
    set (EcStub.room): `public`, the lobby (the header with the call's name, the footer with `incall_mute` and `incall_videomute`,
    role="switch" and aria-checked, and `incall_leave`, then `lobby_joinCall`, "Join call"); `knock`, the same with "Request to join
    call", which, pressed, is disabled until the test lets the room in (EcStub.admit: the lobby again) or refuses it (EcStub.deny:
    "Access denied"); `private`, "Something went wrong" and "... is not joinable ..."; `missing`, "Call not found"; `banned`, "Banned"; `refused`, "Something went wrong" alone, which is what
    Element Call shows on Synapse 1.166 for a private room, a room ID it does not know and a ban (the homeserver's answers seen in
    containers: the room summary 404 or 400, then the join refused with M_FORBIDDEN, M_UNKNOWN or M_BAD_STATE, none of which Element Call
    names).
    The call: the same footer without `lobby_joinCall`. The page is in the language its address's `lang` names (English without
    one), and like Element Call's (src/initializer.tsx, its Backend) it fetches that language's file and English's, as JSON, from the
    call server (`/assets/locale-<lang>.json`, Element Call's own strings for the keys the room reads, LOCALES: English and French; any
    other language is a 404, and the page is in English). Its end views, the call-ended page and the reconnecting notice are in the
    page's language.
- The homeserver: `POST /_matrix/client/v3/register` as EcStub.registration says (`open`, `off`: 403, `captcha`, `token`, `email`,
  `hangs`: no answer), `PUT /_matrix/client/v3/profile/<user>/displayname` (EcStub.display_names),
  `POST /_matrix/client/v3/account/deactivate` (the session's token and User-Interactive Authentication with the guest's password, as
  Synapse asks it, then every session of the account ended: EcStub.deactivated; or EcStub.deactivate_status, or no answer with
  EcStub.deactivate_hangs; 401 M_UNKNOWN_TOKEN for a token it does not know, 401 M_FORBIDDEN for a wrong password), `POST /_matrix/client/v3/login` (200 with a new token for the right user and password, 403 M_FORBIDDEN otherwise,
  or EcStub.login_status), `POST /_matrix/client/v3/logout` (the token ended: 200, or 401 for one it does not know, or
  EcStub.logout_status, or no answer at all with EcStub.logout_hangs), `GET /_matrix/client/versions`, with the CORS headers a homeserver sends (the page is on another origin).
- A server named in EcStub.down cannot be reached: each of its requests fails as a refused connection.

How the page behaves is set per test in EcStub.page (embedded in the page when it is served): `ignore` (switches whose press changes
nothing: "mic", "camera"), `pollMs` (how often the knocking page asks whether it is let in), `lang` (the page's language whatever its
address says), `noLocale` (the page fetches no language file, and draws its own French: a page whose language file the room never
sees), `socketTo` and `fetchTo` (an address the call's page opens a WebSocket to, or fetches, once in the call), `analytics`
(config.json names an analytics host, which the page posts to unless the user said no).

window.__ecCalls logs every press the page saw, as EcStub.pressed() does after the page has gone; window.__ec is the test's hand on the
call: remove, ban, lose, reconnecting, ended, goTo, lockMic. EcStub.loads records, for each load of a page of the app, its path, the
keys of the origin's local storage and the analytics choice, as the page found them.
"""

import json
from typing import Any, Dict, List, Optional, Set
from urllib.parse import unquote, urlsplit

OTHER_HTML = """<!DOCTYPE html><html><head><meta charset="utf-8"><title>Stand-in</title></head><body><p id="stub-other">{what}</p>
</body></html>"""

APP_JS = r"""
(function () {
  "use strict";
  const B = Object.assign({ room: "public", ignore: [], pollMs: 3000, stepMs: 60, socketTo: "", fetchTo: "" }, window.EC_BEHAVIOUR || {});
  window.__ecCalls = [];
  const root = document.getElementById("root");
  const html = (s) => { const t = document.createElement("template"); t.innerHTML = s.trim(); return t.content.firstChild; };
  const later = (fn, ms) => setTimeout(fn, ms === undefined ? B.stepMs : ms);
  const ignored = (name) => B.ignore.indexOf(name) >= 0;
  const session = () => { try { return JSON.parse(localStorage.getItem("matrix-auth-store") || "null"); } catch (e) { return null; } };
  const params = () => {
    const hash = location.hash || "";
    const q = hash.indexOf("?");
    const fragment = new URLSearchParams(q === -1 ? "" : hash.substring(q));
    const query = new URLSearchParams(location.search);
    return { get: (k) => fragment.get(k) ?? query.get(k), name: (q === -1 ? hash : hash.substring(0, q)).replace(/^#\/?/, "") };
  };
  const lang = B.lang || params().get("lang") || "en";
  document.documentElement.setAttribute("lang", lang);
  let words = {};       // the page's language file, then English's under it
  const t = (key) => {
    for (const file of [words.page, words.en, BUILTIN[B.noLocale ? lang : "en"], BUILTIN.en]) {
      let node = file;
      for (const part of key.split(".")) node = node && typeof node === "object" ? node[part] : undefined;
      if (typeof node === "string") return node;
    }
    return key;
  };
  async function languageFile(code) {
    try {
      const answer = await fetch(`/assets/locale-${code}.json`, { credentials: "omit", headers: { Accept: "application/json" } });
      return answer.ok ? await answer.json() : null;
    } catch (e) { return null; }
  }
  const media = { mic: true, camera: true, micLocked: false };
  let config = null;

  function pressed(name) {
    window.__ecCalls.push(name);
    fetch("/__pressed/" + name).catch(() => {});   // and to the stand-in, which outlives the page
  }
  function report() {
    const keys = Object.keys(localStorage).sort();
    const data = { path: location.pathname, storage: keys, analytics: localStorage.getItem("matrix-setting-opt-in-analytics") };
    fetch("/__loaded?" + encodeURIComponent(JSON.stringify(data))).catch(() => {});
  }
  function button(name, label, onClick, attrs) {
    const b = html(`<button type="button" ${attrs || ""}>${label}</button>`);
    b.addEventListener("click", () => { pressed(name); onClick(b); });
    return b;
  }
  function mediaSwitch(kind) {
    const b = button(kind, "", () => {
      if (ignored(kind) || (kind === "mic" && media.micLocked)) return;
      later(() => { media[kind] = !media[kind]; paint(); });
    }, `role="switch" data-testid="${kind === "mic" ? "incall_mute" : "incall_videomute"}"`);
    function paint() {
      b.setAttribute("aria-checked", media[kind] ? "true" : "false");
      b.setAttribute("aria-label", kind === "mic" ? (media[kind] ? "Mute microphone" : "Unmute microphone")
                                                  : (media[kind] ? "Stop video" : "Start video"));
      if (kind === "mic" && media.micLocked) { b.disabled = true; b.setAttribute("aria-busy", "true"); }
    }
    b.__paint = paint;
    paint();
    return b;
  }
  function footer(inCall) {
    const bar = html('<div data-testid="footer-container"></div>');
    const mic = mediaSwitch("mic");
    bar.appendChild(mic);
    bar.appendChild(mediaSwitch("camera"));
    if (inCall) bar.appendChild(button("reactions", "Reactions", () => {}, 'aria-label="Reactions"'));
    bar.appendChild(button("settings", "Settings", () => {}, 'data-testid="settings-bottom"'));
    bar.appendChild(button("leave", "End call", () => { history.pushState({}, "", "/"); home(); }, 'data-testid="incall_leave"'));
    return { bar, mic };
  }
  function errorView(title, body) {
    root.innerHTML = "";
    root.appendChild(html(`<div class="error"><h1>${title}</h1><p>${body || ""}</p></div>`));
  }

  function login() {
    root.innerHTML = "";
    const form = html(`<form><h2>Log In</h2><h4>To continue to Element</h4>
      <input type="text" data-testid="login_username" placeholder="Username">
      <input type="password" data-testid="login_password" placeholder="Password">
      <p class="error"></p><button type="submit" data-testid="login_login">Login</button></form>`);
    const submit = form.querySelector('[data-testid="login_login"]');
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      pressed("login");
      submit.disabled = true;
      const base = config["default_server_config"]["m.homeserver"]["base_url"];
      let answer = null;
      try {
        answer = await fetch(base + "/_matrix/client/v3/login", { method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "m.login.password", password: form.querySelector('[data-testid="login_password"]').value,
                                 identifier: { type: "m.id.user", user: form.querySelector('[data-testid="login_username"]').value } }) });
      } catch (err) { answer = null; }
      if (!answer || !answer.ok) {
        form.querySelector(".error").textContent = answer && answer.status === 403 ? "Invalid username or password" : "Error";
        submit.disabled = false;
        return;
      }
      const data = await answer.json();
      localStorage.setItem("matrix-auth-store", JSON.stringify({ user_id: data.user_id, device_id: data.device_id,
                                                                  access_token: data.access_token, passwordlessUser: false }));
      history.pushState({}, "", "/");
      home();
    });
    root.appendChild(form);
  }
  function home() {
    root.innerHTML = session() ? "<div><h1>Start new call</h1></div>" : '<div><h1>Element Call</h1><a href="/login">Log In</a></div>';
  }
  function guest() {
    root.innerHTML = "";
    root.appendChild(html(`<form><h1>Join as guest</h1><input data-testid="joincall_displayName">
      <button type="button" data-testid="joincall_joincall">Continue</button></form>`));
  }
  function lobby(knock) {
    root.innerHTML = "";
    const view = html(`<div class="lobby"><header><h1>${params().name || "Call"}</h1></header><div class="preview"></div></div>`);
    const join = button("join", knock ? "Request to join call" : "Join call", (b) => {
      if (!knock) { later(call); return; }
      b.disabled = true;
      b.textContent = "Request sent! Waiting for permission to join…";
      const poll = async () => {
        let state = "waiting";
        try { state = (await (await fetch("/__knock")).json()).state; } catch (e) { state = "waiting"; }
        if (state === "accepted") { lobby(false); return; }
        if (state === "denied") { errorView(t("group_call_loader.knock_reject_heading"), "Your request to join was declined."); return; }
        later(poll, B.pollMs);
      };
      later(poll, B.pollMs);
    }, 'data-testid="lobby_joinCall"');
    view.querySelector(".preview").appendChild(join);
    view.appendChild(footer(false).bar);
    root.appendChild(view);
  }
  function call() {
    root.innerHTML = "";
    const view = html(`<div class="call"><header><h1>${params().name || "Call"}</h1><span data-testid="roomHeader_participants_count">2</span>
      </header><div class="grid"></div></div>`);
    const parts = footer(true);
    view.appendChild(parts.bar);
    root.appendChild(view);
    if (B.socketTo) { try { new WebSocket(B.socketTo); } catch (e) { /* refused */ } }
    if (B.fetchTo) { fetch(B.fetchTo).catch(() => {}); }
    window.__ec = {
      remove: () => errorView(t("group_call_loader.call_ended_heading"), "You have been removed from the call."),
      ban: () => errorView(t("group_call_loader.banned_heading"), "You have been banned from the room."),
      lose: () => errorView(t("error.connection_lost"), "You were disconnected from the call."),
      reconnecting: (open) => {
        let notice = document.getElementById("reconnecting");
        if (!notice) { notice = html(`<div id="reconnecting" data-state="closed">${t("common.reconnecting")}</div>`); view.appendChild(notice); }
        notice.setAttribute("data-state", open ? "open" : "closed");
      },
      ended: () => {
        root.innerHTML = `<div><h2>${t("call_ended_view.headline").replace("{{displayName}}", "Room 1")}</h2><a>Not now</a></div>`;
      },
      goTo: (url) => location.assign(url),
      lockMic: () => { media.micLocked = true; media.mic = false; parts.mic.__paint(); },
    };
  }
  async function register(name) {
    root.innerHTML = "<div><h1>Loading…</h1></div>";
    const base = config["default_server_config"]["m.homeserver"]["base_url"];
    const post = (body) => fetch(base + "/_matrix/client/v3/register", { method: "POST", headers: { "Content-Type": "application/json" },
                                                                        body: JSON.stringify(body) });
    try {
      await post({}).catch(() => null);          // the privacy policy and the captcha's key, as Element Call asks first
      const username = "guest" + Math.random().toString(36).slice(2, 10), password = "pw-" + Math.random().toString(36).slice(2);
      let answer = await post({ username, password });
      if (answer.status === 401) {
        const flows = (await answer.json()).flows || [];
        const alone = flows.find((f) => f.stages.every((s) => s === "m.login.dummy" || s === "m.login.terms"));
        if (alone) answer = await post({ username, password, auth: { type: "m.login.dummy", session: "s1" } });
        else if (flows.some((f) => f.stages.includes("m.login.recaptcha"))) {
          answer = await post({ username, password, auth: { type: "m.login.recaptcha", response: "", session: "s1" } });
        } else return;                           // an email or a token: Element Call never goes on
      }
      if (!answer.ok) throw new Error("refused");
      const data = await answer.json();
      localStorage.setItem("matrix-auth-store", JSON.stringify({ user_id: data.user_id, device_id: data.device_id,
        access_token: data.access_token, passwordlessUser: true, tempPassword: password }));
      await fetch(`${base}/_matrix/client/v3/profile/${encodeURIComponent(data.user_id)}/displayname`, { method: "PUT",
        headers: { Authorization: "Bearer " + data.access_token, "Content-Type": "application/json" },
        body: JSON.stringify({ displayname: name }) }).catch(() => null);
      room();
    } catch (e) {
      guest();                                   // Element Call only logs the failure, and shows Join as guest
    }
  }
  function room() {
    if (!session() && params().get("displayName")) { register(params().get("displayName")); return; }
    if (!session()) { guest(); return; }
    if (B.room === "missing") { errorView(t("error.call_not_found"), "That link doesn't appear to belong to any existing call."); return; }
    if (B.room === "banned") { errorView(t("group_call_loader.banned_heading"), "You have been banned from the room."); return; }
    if (B.room === "refused") { errorView(t("error.generic"), "You are not invited to this room."); return; }
    if (B.room === "private") {
      errorView(t("error.generic"), `Room ${params().get("roomId")} is not joinable. This likely means, that the conference owner has `
                                        + "changed the room settings to private.");
      return;
    }
    lobby(B.room === "knock");
  }

  (async function start() {
    config = await (await fetch("/config.json")).json();
    if (!B.noLocale) {
      const page = lang === "en" ? null : await languageFile(lang);
      words = { page: page, en: await languageFile("en") };
    }
    report();
    const analytics = config.posthog && config.posthog.api_host;
    if (analytics && localStorage.getItem("matrix-setting-opt-in-analytics") !== "false") {
      fetch(analytics + "/capture", { method: "POST", body: "{}" }).catch(() => {});
    }
    if (location.pathname === "/login") login();
    else if (location.pathname.startsWith("/room")) later(room);
    else home();
  })();
})();
"""

# Element Call's own strings (release v0.30.1, locales/en/app.json and locales/fr/app.json) for the keys the room reads
LOCALES: Dict[str, Dict[str, Any]] = {
    "en": {"group_call_loader": {"knock_reject_heading": "Access denied", "banned_heading": "Banned", "call_ended_heading": "Call ended"},
           "error": {"call_not_found": "Call not found", "connection_lost": "Connection lost", "generic": "Something went wrong"},
           "call_ended_view": {"headline": "{{displayName}}, your call has ended."}, "common": {"reconnecting": "Reconnecting…"}},
    "fr": {"group_call_loader": {"knock_reject_heading": "Non autorisé à rejoindre", "banned_heading": "Banni",
                                 "call_ended_heading": "Appel terminé"},
           "error": {"call_not_found": "Appel non trouvé", "connection_lost": "Connexion perdue", "generic": "Un problème est survenu"},
           "call_ended_view": {"headline": "{{displayName}}, votre appel est terminé."}, "common": {"reconnecting": "Reconnexion"}},
}

APP_HTML = """<!DOCTYPE html><html><head><meta charset="utf-8"><title>Element Call</title></head>
<body><div id="root"></div><script>window.EC_BEHAVIOUR = {behaviour}; window.BUILTIN = {builtin};</script><script>{script}</script>
</body></html>"""

CORS = {"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "Authorization, Content-Type",
        "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS"}


class EcStub:
    """The made-up stack: Element Call on `server`, its homeserver on `homeserver`."""

    def __init__(self, server: str = "call.example.test", homeserver: str = "matrix.example.test", **page: Any):
        self.server = server
        self.homeserver = homeserver
        self.config_homeserver = homeserver       # the homeserver config.json names
        self.user, self.password = "@room-1:example.test", "a password, with spaces"
        self.login_status: Optional[int] = None   # what the homeserver answers every sign-in, when set
        self.room = "public"
        self.knock = "waiting"                    # what the knocking page is told: waiting, accepted, denied
        self.page: Dict[str, Any] = dict(page)
        self.requests: List[str] = []             # every address the browser asked for
        self.bodies: List[str] = []               # every request body the stand-in received
        self.logins: List[Dict[str, Any]] = []    # each sign-in: the user, whether the password was right
        self.tokens: Set[str] = set()             # the access tokens the homeserver gave and has not ended
        self.logouts: List[str] = []              # the tokens ended
        self.logout_status: Optional[int] = None  # what the homeserver answers every sign-out, when set (the token stays)
        self.down: Set[str] = set()               # the servers that cannot be reached
        self.logout_hangs = False                 # the homeserver never answers a sign-out (its request held, unanswered)
        self.held: List[Any] = []                 # the requests held so
        self.loads: List[Dict[str, Any]] = []     # what each page of the app found in the origin's storage
        self.language_files: List[str] = []       # the languages whose file the page asked for
        self.ssla: Optional[str] = "https://legal.example.test/ssla.pdf"   # config.json's licence agreement (None: not named)
        self.registration = "open"                # what the homeserver does with a guest's registration (see the module's words)
        self.registered: List[str] = []           # the guests registered, by their user id
        self.display_names: List[str] = []        # the display names set on the homeserver
        self.passwords: Dict[str, str] = {}       # each guest's random password, by its user id
        self.owners: Dict[str, str] = {}          # each token's user
        self.deactivated: List[Dict[str, Any]] = []   # each account deactivated: its user and the `erase` it was asked with
        self.deactivate_status: Optional[int] = None  # what the homeserver answers every deactivation, when set (nothing changes)
        self.deactivate_hangs = False             # the homeserver never answers a deactivation (its request held, unanswered)

    def add_guest(self, user: str, token: str, password: str) -> None:
        """A guest Element Call's page registered, its session alive."""
        self.registered.append(user)
        self.passwords[user] = password
        self.tokens.add(token)
        self.owners[token] = user

    def admit(self) -> None:
        self.knock = "accepted"

    def deny(self) -> None:
        self.knock = "denied"

    def pressed(self) -> List[str]:
        """Every button the room pressed on the page, in order."""
        return [url.split("/__pressed/", 1)[1] for url in self.requests if "/__pressed/" in url]

    async def serve(self, context, *hosts: str) -> None:
        """Route the browser's requests for the two servers (and any other `hosts`) here."""
        served = {self.server, self.homeserver, *hosts}
        await context.route(lambda url: urlsplit(url).scheme == "https" and urlsplit(url).netloc in served, self._answer)

    async def _json(self, route, status: int, data: Any, cors: bool = False) -> None:
        await route.fulfill(status=status, content_type="application/json", body=json.dumps(data), headers=CORS if cors else {})

    async def _answer(self, route) -> None:
        request = route.request
        url = request.url
        self.requests.append(url)
        if request.post_data:
            self.bodies.append(request.post_data)
        parts = urlsplit(url)
        if parts.netloc in self.down:
            await route.abort("connectionrefused")
            return
        if parts.netloc == self.homeserver:
            await self._homeserver(route, request, parts.path)
            return
        if parts.netloc != self.server:
            await route.fulfill(status=200, content_type="text/html", body=OTHER_HTML.format(what="Another server"))
            return
        path = parts.path
        if path == "/config.json":
            config: Dict[str, Any] = {"default_server_config": {"m.homeserver": {"base_url": f"https://{self.config_homeserver}",
                                                                                 "server_name": "example.test"}}}
            if self.ssla is not None:
                config["ssla"] = self.ssla
            if self.page.get("analytics"):
                config["posthog"] = {"api_key": "phc_stub", "api_host": f"https://{self.page['analytics']}"}
            await self._json(route, 200, config)
            return
        if path.startswith("/__pressed/") or path == "/__loaded":
            if path == "/__loaded":
                self.loads.append(json.loads(unquote(parts.query)))
            await route.fulfill(status=204, body="")
            return
        if path == "/__knock":
            await self._json(route, 200, {"state": self.knock})
            return
        if path.startswith("/assets/locale-") and path.endswith(".json"):
            code = path[len("/assets/locale-"):-len(".json")]
            self.language_files.append(code)
            if code in LOCALES:
                await self._json(route, 200, LOCALES[code])
            else:
                await route.fulfill(status=404, body="")
            return
        behaviour = json.dumps(dict(self.page, room=self.room))
        await route.fulfill(status=200, content_type="text/html",
                            body=APP_HTML.format(behaviour=behaviour, builtin=json.dumps(LOCALES), script=APP_JS))

    async def _homeserver(self, route, request, path: str) -> None:
        if request.method == "OPTIONS":
            await route.fulfill(status=204, body="", headers=CORS)
            return
        if path == "/_matrix/client/v3/login" and request.method == "POST":
            try:
                body = json.loads(request.post_data or "{}")
            except ValueError:
                body = {}
            user = (body.get("identifier") or {}).get("user")
            right = user == self.user and body.get("password") == self.password
            self.logins.append({"user": user, "right": right})
            if self.login_status is not None:
                await self._json(route, self.login_status, {"errcode": "M_UNKNOWN", "error": "Stand-in"}, cors=True)
                return
            if not right:
                await self._json(route, 403, {"errcode": "M_FORBIDDEN", "error": "Invalid username or password"}, cors=True)
                return
            token = f"syt_stub_{len(self.logins)}"
            self.tokens.add(token)
            self.owners[token] = self.user
            await self._json(route, 200, {"user_id": self.user, "access_token": token, "device_id": f"DEVICE{len(self.logins)}"}, cors=True)
            return
        if path == "/_matrix/client/v3/register" and request.method == "POST":
            await self._register(route, request)
            return
        if path.startswith("/_matrix/client/v3/profile/") and path.endswith("/displayname") and request.method == "PUT":
            try:
                self.display_names.append(json.loads(request.post_data or "{}").get("displayname"))
            except ValueError:
                pass
            await self._json(route, 200, {}, cors=True)
            return
        if path == "/_matrix/client/versions" and request.method == "GET":
            await self._json(route, 200, {"versions": ["v1.11", "v1.12"]}, cors=True)
            return
        if path == "/_matrix/client/v3/logout" and request.method == "POST":
            token = (request.headers.get("authorization") or "").removeprefix("Bearer ")
            if self.logout_hangs:
                self.held.append(route)
                return
            if self.logout_status is not None:
                await self._json(route, self.logout_status, {"errcode": "M_UNKNOWN", "error": "Stand-in"}, cors=True)
                return
            if token not in self.tokens:
                await self._json(route, 401, {"errcode": "M_UNKNOWN_TOKEN"}, cors=True)
                return
            self.tokens.discard(token)
            self.logouts.append(token)
            await self._json(route, 200, {}, cors=True)
            return
        if path == "/_matrix/client/v3/account/deactivate" and request.method == "POST":
            await self._deactivate(route, request)
            return
        await self._json(route, 404, {"errcode": "M_UNRECOGNIZED"}, cors=True)

    STAGES = {"open": ["m.login.terms", "m.login.dummy"], "captcha": ["m.login.recaptcha", "m.login.terms"],
              "token": ["m.login.registration_token"], "email": ["m.login.email.identity"]}

    async def _register(self, route, request) -> None:
        """The Client-Server API's registration, as Synapse answers it for the setting EcStub.registration names."""
        if self.registration == "hangs":
            self.held.append(route)
            return
        if self.registration == "off":
            await self._json(route, 403, {"errcode": "M_FORBIDDEN", "error": "Registration has been disabled"}, cors=True)
            return
        try:
            body = json.loads(request.post_data or "{}")
        except ValueError:
            body = {}
        auth = body.get("auth") or {}
        if auth.get("type") == "m.login.dummy" and self.registration == "open":
            user = f"@{body.get('username')}:example.test"
            token = f"syt_guest_{len(self.registered) + 1}"
            self.add_guest(user, token, str(body.get("password") or ""))
            await self._json(route, 200, {"user_id": user, "access_token": token, "device_id": f"GUEST{len(self.registered)}"}, cors=True)
            return
        answer: Dict[str, Any] = {"session": "s1", "flows": [{"stages": self.STAGES[self.registration]}], "params": {}}
        if auth:
            answer.update(errcode="M_UNAUTHORIZED", error="Captcha is required")
        await self._json(route, 401, answer, cors=True)

    async def _deactivate(self, route, request) -> None:
        """The Client-Server API's deactivation, as Synapse answers it: the session's own token, User-Interactive Authentication with
        the account's password (`m.login.password`, an `m.id.user` identifier), and then every session of the account ended."""
        token = (request.headers.get("authorization") or "").removeprefix("Bearer ")
        if self.deactivate_hangs:
            self.held.append(route)
            return
        if self.deactivate_status is not None:
            await self._json(route, self.deactivate_status, {"errcode": "M_UNKNOWN", "error": "Stand-in"}, cors=True)
            return
        if token not in self.tokens:
            await self._json(route, 401, {"errcode": "M_UNKNOWN_TOKEN", "error": "Unrecognised access token"}, cors=True)
            return
        try:
            body = json.loads(request.post_data or "{}")
        except ValueError:
            body = {}
        user = self.owners.get(token, "")
        auth = body.get("auth") or {}
        identifier = auth.get("identifier") or {}
        right = (auth.get("type") == "m.login.password" and identifier.get("type") == "m.id.user" and identifier.get("user") == user
                 and user in self.passwords and auth.get("password") == self.passwords[user])
        if not right:
            await self._json(route, 401, {"session": "d1", "flows": [{"stages": ["m.login.password"]}], "params": {},
                                          "errcode": "M_FORBIDDEN", "error": "Invalid password"}, cors=True)
            return
        self.deactivated.append({"user": user, "erase": body.get("erase")})
        for one in [t for t, owner in self.owners.items() if owner == user]:
            self.tokens.discard(one)
        await self._json(route, 200, {"id_server_unbind_result": "no-support"}, cors=True)
