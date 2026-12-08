"""
A stand-in for a Nextcloud server with Talk, so the room's Nextcloud Talk provider can be driven in the venv's Chromium without one (spec
2026-12-08 Nextcloud Talk, section 7). The browser's requests for made-up server names are routed here (TalkStub.serve). Nothing here
reaches a Nextcloud server.

What it answers, as Talk's own sources say (read 2026-12-08, spreed v25.0.8 and v22.0.20; spec section 2):

- `<root>[/index.php]/call/<token>`: for a conversation open to guests, the client page (TALK_JS); with a password the session has not
  given, the password page (`<form method="POST">` with `password`, and the initial state `talk-public-share-auth` with `wrongpw`); a
  POST of the right password lets the session in and answers the client page, a wrong one the password page with `wrongpw: true`. Any
  other token (a conversation for invited people only, or none) goes to the login page, `/login?redirect_url=/call/<token>`, by a small
  page that calls location.replace (Chromium does not follow a fulfilled redirect to a routed host). The page's language: the request's
  `forceLanguage`, then the server's `force_language`, then the browser's `Accept-Language`, then English (Factory::findLanguage); a
  server older than 31 (`TalkStub.old`) does not read `forceLanguage`.
- `GET <root>/ocs/v2.php/apps/spreed/api/v4/room/<token>` with `OCS-APIRequest: true`: the room's state for a participant's session
  (attendeeId, actorType, hasCall, canStartCall, lobbyState, lobbyTimer, hasPassword, participantFlags, callRecording,
  recordingConsent, permissions). As Talk 25 does, a public conversation is found for any session (lib/Manager.php
  getRoomForUserByToken), and a session that is not a participant of it, because its page has not joined yet or a moderator removed
  it, gets 200 with RoomFormatter's defaults: attendeeId 0, actorType "", lobbyState 0, canStartCall false, hasCall false,
  permissions 1 (lib/Service/RoomFormatter.php). 404 only when the conversation is gone or not public; 412 without the header, as
  Nextcloud's CSRF check answers. Checked against a real Talk 25.0.8 on 2026-12-08: defaults before the join, the participant's
  state in a lobby after it, defaults again after a removal, 404 once the conversation was deleted.
- `POST <root>/ocs/v2.php/apps/spreed/api/v1/guest/<token>/name` with `{displayName}`: renames the session's guest; 403 when the session
  is not a guest in the conversation.

The client page imitates Talk's by the labels of section 2, in English or (any other language) in German: the name dialog ("Enter your
name", "Submit name and join"; shown while no call is going on and the guest has no name), the top bar's **Start call** or **Join
call** (disabled while the guest may not start one and none is going on), the lobby ("You are currently waiting in the lobby"), the
device dialog ("Check devices", the toggles "Mute audio (M)" / "Unmute audio (M)" and "Disable video (V)" / "Enable video (V)", the
consent box when the conversation asks for it, and its own Start call or Join call), and in the call the same toggles and **Leave call**.
It keeps, in the origin's local storage as Talk does, `talk_showMediaSettings`, `talk_audioDisabled_<token>`,
`talk_videoDisabled_<token>` and `talk_guestName`, and reads them back at the next load. It asks the room's state of the server every
pollMs, as Talk's client asks for it, goes to `<root>/apps/spreed/not-found` when the conversation is gone, and to the login page
when the server answers it as no participant after it was one (removed: where a real Talk 25's page went, 2026-12-08). It joins the
conversation joinMs after it loads, so the room's first readings are the defaults of a session that is no participant yet, as on Talk 25.

How the page behaves is set per test in TalkStub.page: ignore (presses that change nothing: "mic", "camera", "leave"), renamed (a
label changed by a Talk version: {"start": "Begin call"}), noMediaSettings (no device dialog: as a stored showMediaSettings false
would), micLocked (the call's microphone button says "You are not allowed to enable audio"), stepMs, pollMs, joinMs, refreshMs
(how often the page asks after its first answer, pollMs when not set: Talk 25's client refreshes the conversation every 30 s without
the high-performance backend, so a lobby lifted shows on its page up to 30 s later).

window.__talkCalls logs every press the page saw, as TalkStub.pressed() does after the page has gone; window.__talk is the test's hand on
the page: goTo, notFound, forbidden, duplicate. TalkStub.loads records, for each load of the client page, the keys of the origin's local
storage and its cookies, as the page found them; TalkStub.pages each address the page was asked for, with its method and
Accept-Language.
"""

import base64
import json
import re
from typing import Any, Dict, List, Optional, Set
from urllib.parse import parse_qs, unquote, urlsplit

CALL = re.compile(r"^(?P<root>(?:/[A-Za-z0-9._~-]+)*?)(?P<index>/index\.php)?/call/(?P<token>[a-z0-9]{4,30})/?$")
ROOM_API = re.compile(r"^(?P<root>.*)/ocs/v2\.php/apps/spreed/api/v4/room/(?P<token>[a-z0-9]{4,30})$")
NAME_API = re.compile(r"^(?P<root>.*)/ocs/v2\.php/apps/spreed/api/v1/guest/(?P<token>[a-z0-9]{4,30})/name$")
INNER = re.compile(r"^(?P<root>.*)/__talk/(?P<what>[a-z-]+)/(?P<token>[a-z0-9]{4,30})$")

OTHER_HTML = """<!DOCTYPE html><html><head><meta charset="utf-8"><title>Stand-in</title></head><body><p id="stub-other">{what}</p>
</body></html>"""

REDIRECT_HTML = """<!DOCTYPE html><html><head><meta charset="utf-8"></head><body><script>location.replace({to});</script></body></html>"""

PASSWORD_HTML = """<!DOCTYPE html><html lang="{lang}"><head><meta charset="utf-8"><title>Nextcloud</title></head><body>
<input type="hidden" id="initial-state-spreed-talk-public-share-auth" value="{state}">
<div class="public-share"><h2>{heading}</h2>{wrong}
<form method="POST" class="public-share__form"><input type="password" name="password" autocomplete="new-password">
<input type="hidden" name="requesttoken" value="stub-request-token"><button type="submit">{submit}</button></form></div></body></html>"""

CLIENT_HTML = """<!DOCTYPE html><html lang="{lang}"><head><meta charset="utf-8"><title>Talk - Nextcloud</title></head>
<body><div id="content-vue"></div><script>window.TALK_SERVER = {server}; window.TALK_BEHAVIOUR = {behaviour};</script>
<script>{script}</script></body></html>"""

TALK_JS = r"""
(function () {
  "use strict";
  const S = window.TALK_SERVER;
  const B = Object.assign({ ignore: [], renamed: {}, noMediaSettings: false, micLocked: false, stepMs: 60, pollMs: 300, joinMs: 400 },
                          window.TALK_BEHAVIOUR || {});
  const token = S.token;
  window.__talkCalls = [];
  const english = S.lang === "en";
  const W = Object.assign(english
    ? { start: "Start call", join: "Join call", mute: "Mute audio", unmute: "Unmute audio", disable: "Disable video",
        enable: "Enable video", leave: "Leave call", name: "Enter your name", submit: "Submit name and join", check: "Check devices",
        consent: "Give consent to the recording of this call", lobby: "You are currently waiting in the lobby",
        noStart: "You will be able to join the call only after a moderator starts it.", locked: "You are not allowed to enable audio" }
    : { start: "Anruf starten", join: "Anruf beitreten", mute: "Audio stummschalten", unmute: "Audio-Stummschaltung aufheben",
        disable: "Video deaktivieren", enable: "Video aktivieren", leave: "Anruf verlassen", name: "Geben Sie Ihren Namen ein",
        submit: "Name übermitteln und beitreten", check: "Geräte prüfen", consent: "Der Aufzeichnung dieses Anrufs zustimmen",
        lobby: "Sie warten derzeit in der Lobby", noStart: "Sie können dem Anruf erst beitreten, wenn ein Moderator ihn startet.",
        locked: "Sie dürfen den Ton nicht aktivieren" }, B.renamed);
  const root = document.getElementById("content-vue");
  const html = (s) => { const t = document.createElement("template"); t.innerHTML = s.trim(); return t.content.firstChild; };
  const later = (fn, ms) => setTimeout(fn, ms === undefined ? B.stepMs : ms);
  const ignored = (name) => B.ignore.indexOf(name) >= 0;
  const store = (key) => localStorage.getItem("talk_" + key);
  const keep = (key, value) => localStorage.setItem("talk_" + key, String(value));
  const media = { audio: store("audioDisabled_" + token) !== "true", video: store("videoDisabled_" + token) !== "true" };
  const state = { room: null, view: "conversation", dialog: null, named: !!store("guestName"), consent: false, shape: "" };
  fetch("/__loaded?" + encodeURIComponent(JSON.stringify({ storage: Object.keys(localStorage).sort(), cookies: document.cookie })))
    .catch(() => {});

  function pressed(name) {
    window.__talkCalls.push(name);
    fetch("/__pressed/" + name).catch(() => {});   // and to the stand-in, which outlives the page
  }
  const headers = { "OCS-APIRequest": "true", "Accept": "application/json", "Content-Type": "application/json" };
  async function api(path, options) {
    const r = await fetch(S.base + "/ocs/v2.php/apps/spreed/api/" + path, Object.assign({ credentials: "same-origin", headers }, options));
    let data = null;
    try { data = (await r.json()).ocs.data; } catch (e) { data = null; }
    return { status: r.status, data };
  }
  const inner = (what, body) => fetch(`${S.base}/__talk/${what}/${token}`, { method: "POST", credentials: "same-origin",
    headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) });
  function button(name, label, onClick, attrs) {
    const b = html(`<button type="button" ${attrs || ""}><span class="icon"></span></button>`);
    b.setAttribute("aria-label", label);
    b.title = label;
    b.addEventListener("click", () => { if (b.disabled) return; pressed(name); if (!ignored(name)) onClick(b); });
    return b;
  }
  const flags = () => 1 | (media.audio ? 2 : 0) | (media.video ? 4 : 0);
  function toggle(kind, where) {
    const label = () => kind === "mic"
      ? (B.micLocked && where === "call" ? W.locked : (media.audio ? W.mute : W.unmute) + " (M)")
      : (media.video ? W.disable : W.enable) + " (V)";
    const b = button(where === "dialog" ? kind + "-dialog" : kind, label(), () => later(() => {
      if (kind === "mic") { media.audio = !media.audio; keep("audioDisabled_" + token, !media.audio); }
      else { media.video = !media.video; keep("videoDisabled_" + token, !media.video); }
      b.setAttribute("aria-label", label()); b.title = label();
      if (state.view === "call") inner("flags", { flags: flags() });
    }));
    if (kind === "mic" && B.micLocked && where === "call") b.disabled = true;
    return b;
  }

  function nameDialog() {
    const d = html(`<div class="modal-mask" role="dialog" aria-modal="true"><div class="username-form">
      <label for="textField">${W.name}</label><input type="text" id="textField" placeholder="Guest"></div></div>`);
    const input = d.querySelector("input");
    const submit = async () => {
      const name = input.value.trim();
      if (!name) return;
      pressed("name");
      await api(`v1/guest/${token}/name`, { method: "POST", body: JSON.stringify({ displayName: name }) });
      keep("guestName", name);
      state.named = true;
      d.remove();
    };
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); });
    const b = html(`<button type="button" class="submit-button">${W.submit}</button>`);
    b.addEventListener("click", submit);
    d.querySelector(".username-form").appendChild(b);
    return d;
  }
  function deviceDialog() {
    const r = state.room;
    const d = html(`<div class="modal-mask" role="dialog" aria-modal="true"><div class="media-settings"><h2>${W.check}</h2>
      <div class="media-settings__toggles"></div><div class="media-settings__settings"></div></div></div>`);
    d.querySelector(".media-settings__toggles").appendChild(toggle("mic", "dialog"));
    d.querySelector(".media-settings__toggles").appendChild(toggle("camera", "dialog"));
    const call = button("call-dialog", r.hasCall ? W.join : W.start, () => joinCall(), 'class="action-button"');
    if (r.recordingConsent === 1) {
      const box = html(`<label class="checkbox--warning"><input type="checkbox"> ${W.consent}</label>`);
      box.querySelector("input").addEventListener("change", (e) => { state.consent = e.target.checked; call.disabled = !state.consent; });
      d.querySelector(".media-settings__settings").appendChild(box);
      call.disabled = true;
    }
    d.querySelector(".media-settings__settings").appendChild(call);
    return d;
  }
  async function joinCall() {
    const answer = await inner("join-call", { flags: flags() });
    if (!answer.ok) return;
    if (state.dialog) { state.dialog.remove(); state.dialog = null; }
    state.view = "call";
    state.shape = "";
    await refresh();
  }
  function callButton() {
    const r = state.room;
    const b = button(r.hasCall ? "join" : "start", r.hasCall ? W.join : W.start, () => {
      if (B.noMediaSettings || store("showMediaSettings") === "false") { joinCall(); return; }
      state.dialog = deviceDialog();
      document.body.appendChild(state.dialog);
    }, 'class="join-call"');
    if (!r.hasCall && !r.canStartCall) { b.disabled = true; b.title = W.noStart; }
    return b;
  }

  function render() {
    const r = state.room;
    if (state.view === "call" && !(r.participantFlags & 1)) state.view = "conversation";
    const lobby = r.lobbyState === 1 && state.view !== "call";
    const shape = JSON.stringify([state.view, lobby, r.hasCall, r.canStartCall]);
    if (shape === state.shape) return;
    state.shape = shape;
    root.innerHTML = "";
    if (state.view === "call") {
      const bar = html('<div class="bottom-bar"></div>');
      bar.appendChild(toggle("mic", "call"));
      bar.appendChild(toggle("camera", "call"));
      bar.appendChild(button("leave", W.leave, async () => {
        await inner("leave-call");
        state.view = "conversation";
        state.shape = "";
        await refresh();
      }, 'class="leave-call"'));
      root.appendChild(bar);
      return;
    }
    if (lobby) {
      root.appendChild(html(`<div class="lobby"><h2>${W.lobby}</h2></div>`));
      return;
    }
    const top = html('<div class="top-bar"></div>');
    top.appendChild(callButton());
    root.appendChild(top);
    if (!state.named && !r.hasCall && !document.querySelector(".username-form")) document.body.appendChild(nameDialog());
  }
  async function refresh() {
    const r = await api("v4/room/" + token);
    if (r.status === 404) { history.pushState({}, "", S.base + "/apps/spreed/not-found"); root.innerHTML = ""; return false; }
    if (r.status !== 200 || !r.data) return true;
    if (state.room && state.room.attendeeId && !r.data.attendeeId) {
      // removed: Talk 25's page went to the login page (a real run, 2026-12-08)
      location.replace(`${S.base}/login?redirect_url=${S.base}/call/${token}`);
      return false;
    }
    state.room = r.data;
    render();
    return true;
  }
  window.__talk = {
    goTo: (url) => location.assign(url),
    notFound: () => { history.pushState({}, "", S.base + "/apps/spreed/not-found"); root.innerHTML = ""; },
    forbidden: () => { history.pushState({}, "", S.base + "/apps/spreed/forbidden"); root.innerHTML = ""; },
    duplicate: () => { history.pushState({}, "", S.base + "/apps/spreed/duplicate-session"); root.innerHTML = ""; },
  };

  (async function start() {
    await new Promise((done) => later(done, B.joinMs));   // Talk's client joins the conversation once it has loaded
    await inner("join-room");
    const poll = async () => { if (await refresh()) later(poll, B.refreshMs || B.pollMs); };
    poll();
  })();
})();
"""


class TalkStub:
    """The made-up server: Nextcloud with Talk on `server`, Nextcloud installed under `root`."""

    def __init__(self, server: str = "cloud.example.test", root: str = "", **page: Any):
        self.server = server
        self.root = root
        # each conversation: open to guests, its password, its lobby, whether a guest may start a call, a call going on, a consent asked
        # for a recording, the recording's state
        self.conversations: Dict[str, Dict[str, Any]] = {"abcd1234": self.conversation()}
        self.force_language = ""          # the server's force_language
        self.old = False                  # a Nextcloud older than 31, which does not read forceLanguage
        self.page: Dict[str, Any] = dict(page)
        self.requests: List[str] = []                 # every address the browser asked for
        self.pages: List[Dict[str, str]] = []         # each load of a conversation's address: url, method, accept-language
        self.loads: List[Dict[str, Any]] = []         # what the client page found in the origin's storage, at each load
        self.passwords: List[str] = []                # each password posted
        self.renames: List[str] = []                  # each name the guest was given through the API
        self.sessions: Dict[str, Dict[str, Any]] = {}  # by the session cookie: {tokens it may open, conversations it is in, its flags}
        self.removed: Set[str] = set()                # sessions a moderator removed
        self._next = 0

    @staticmethod
    def conversation(**how: Any) -> Dict[str, Any]:
        return dict({"public": True, "password": None, "lobby": 0, "can_start": True, "has_call": False, "consent": 0,
                     "recording": 0}, **how)

    def pressed(self) -> List[str]:
        """Every button the room pressed on the page, in order."""
        return [url.split("/__pressed/", 1)[1] for url in self.requests if "/__pressed/" in url]

    # The test's hand on the server, as a moderator's would be
    def lift_lobby(self, token: str = "abcd1234") -> None:
        self.conversations[token]["lobby"] = 0

    def start_call(self, token: str = "abcd1234") -> None:
        self.conversations[token]["has_call"] = True

    def end_call(self, token: str = "abcd1234") -> None:
        self.conversations[token]["has_call"] = False
        for session in self.sessions.values():
            session["flags"] = 0

    def drop(self) -> None:
        """The room taken out of the call (its flags back to 0) while the call goes on."""
        for session in self.sessions.values():
            session["flags"] = 0

    def remove(self) -> None:
        """A moderator removes the room's guest from the conversation."""
        self.removed.update(self.sessions)

    def flags(self) -> List[int]:
        return [session["flags"] for session in self.sessions.values()]

    async def serve(self, context, *hosts: str) -> None:
        """Route the browser's requests for this server (and any other `hosts`) here."""
        served = {self.server, *hosts}
        await context.route(lambda url: urlsplit(url).scheme == "https" and urlsplit(url).netloc in served, self._answer)

    def _session(self, request) -> Optional[str]:
        cookie = request.headers.get("cookie", "")
        found = re.search(r"(?:^|;\s*)nc_session=([a-z0-9]+)", cookie)
        return found.group(1) if found else None

    async def _fulfill(self, route, status: int, body: str, content_type: str, session: Optional[str]) -> None:
        headers = {}
        if session is None:
            self._next += 1
            session = f"s{self._next}"
            headers["Set-Cookie"] = f"nc_session={session}; Path=/; Secure"
        self.sessions.setdefault(session, {"open": set(), "in": set(), "flags": 0})
        await route.fulfill(status=status, content_type=content_type, body=body, headers=headers)

    async def _json(self, route, status: int, data: Any) -> None:
        await route.fulfill(status=status, content_type="application/json",
                            body=json.dumps({"ocs": {"meta": {"status": "ok" if status < 400 else "failure", "statuscode": status},
                                                     "data": data}}))

    def _language(self, query: Dict[str, List[str]], accept: str) -> str:
        forced = (query.get("forceLanguage") or [""])[0]
        if forced and not self.old:
            return forced
        if self.force_language:
            return self.force_language
        first = accept.split(",")[0].split(";")[0].strip().lower()
        return first.split("-")[0] if first else "en"

    async def _answer(self, route) -> None:
        request = route.request
        url = request.url
        self.requests.append(url)
        parts = urlsplit(url)
        path = parts.path
        if parts.netloc != self.server:
            await route.fulfill(status=200, content_type="text/html", body=OTHER_HTML.format(what="Another server"))
            return
        if path.startswith("/__pressed/") or path == "/__loaded":
            if path == "/__loaded":
                self.loads.append(json.loads(unquote(parts.query)))
            await route.fulfill(status=204, body="")
            return
        session = self._session(request)
        found = CALL.match(path)
        if found and found.group("root") == self.root:
            await self._page(route, found.group("token"), parts, session)
            return
        for pattern, answer in ((ROOM_API, self._room), (NAME_API, self._rename), (INNER, self._inner)):
            found = pattern.match(path)
            if found and found.group("root") == self.root:
                await answer(route, found, session)
                return
        if re.match(rf"^{re.escape(self.root)}(/index\.php)?/login", path):
            await route.fulfill(status=200, content_type="text/html", body=OTHER_HTML.format(what="Log in"))
            return
        await route.fulfill(status=200, content_type="text/html", body=OTHER_HTML.format(what="Another page of the server"))

    async def _page(self, route, token: str, parts, session: Optional[str]) -> None:
        request = route.request
        accept = request.headers.get("accept-language", "")
        self.pages.append({"url": request.url, "method": request.method, "accept_language": accept})
        query = parse_qs(parts.query)
        lang = self._language(query, accept)
        conversation = self.conversations.get(token)
        if conversation is None or not conversation["public"]:
            to = json.dumps(f"{self.root}/login?redirect_url={self.root}/call/{token}")
            await self._fulfill(route, 200, REDIRECT_HTML.format(to=to), "text/html", session)
            return
        known = self.sessions.get(session or "", {"open": set()})
        if conversation["password"] and token not in known["open"]:
            wrong = False
            if request.method == "POST":
                given = (parse_qs(request.post_data or "").get("password") or [""])[0]
                self.passwords.append(given)
                if given == conversation["password"] and session is not None:
                    known["open"].add(token)
                else:
                    wrong = True
            if token not in known["open"]:
                state = base64.b64encode(json.dumps({"showBruteForceWarning": False, "wrongpw": wrong}).encode()).decode()
                words = ({"heading": "This conversation is password-protected.", "wrong": "The password is wrong. Try again.",
                          "submit": "Submit"} if lang == "en" else
                         {"heading": "Diese Unterhaltung ist passwortgeschützt.", "wrong": "Das Passwort ist falsch.",
                          "submit": "Übermitteln"})
                body = PASSWORD_HTML.format(lang=lang, state=state, heading=words["heading"],
                                            wrong=f'<p class="warning">{words["wrong"]}</p>' if wrong else "", submit=words["submit"])
                await self._fulfill(route, 200, body, "text/html", session)
                return
        server = json.dumps({"token": token, "lang": lang, "base": self.root})
        body = CLIENT_HTML.format(lang=lang, server=server, behaviour=json.dumps(self.page), script=TALK_JS)
        await self._fulfill(route, 200, body, "text/html", session)

    def _member(self, session: Optional[str], token: str) -> Optional[Dict[str, Any]]:
        known = self.sessions.get(session or "")
        if known is None or token not in known["in"] or session in self.removed or token not in self.conversations:
            return None
        return known

    async def _room(self, route, found, session: Optional[str]) -> None:
        if route.request.headers.get("ocs-apirequest") != "true":
            await self._json(route, 412, {"message": "CSRF check failed"})
            return
        token = found.group("token")
        c = self.conversations.get(token)
        member = self._member(session, token)
        if c is None or (member is None and not c["public"]):
            await self._json(route, 404, [])
            return
        if member is None:
            # Talk finds a public conversation for any session, and a session that is no participant of it (not yet joined, or
            # removed) gets RoomFormatter's defaults: no attendee, no lobby, no call, nothing it may start
            await self._json(route, 200, {
                "token": token, "type": 3, "name": "", "displayName": "", "participantType": 4, "actorType": "", "actorId": "",
                "attendeeId": 0, "sessionId": "0", "hasCall": False, "canStartCall": False, "lobbyState": 0, "lobbyTimer": 0,
                "hasPassword": bool(c["password"]), "participantFlags": 0, "callRecording": 0, "recordingConsent": c["consent"],
                "permissions": 1})
            return
        await self._json(route, 200, {
            "token": token, "type": 3, "name": "Weekly review", "displayName": "Weekly review", "participantType": 4,
            "actorType": "guests", "actorId": f"guest-{session}", "attendeeId": member["attendee"], "sessionId": f"talk-{session}",
            "hasCall": c["has_call"], "canStartCall": c["can_start"], "lobbyState": c["lobby"],
            "lobbyTimer": 0, "hasPassword": bool(c["password"]), "participantFlags": member["flags"],
            "callRecording": c["recording"], "recordingConsent": c["consent"], "permissions": 502})

    async def _rename(self, route, found, session: Optional[str]) -> None:
        request = route.request
        if request.method != "POST" or request.headers.get("ocs-apirequest") != "true":
            await self._json(route, 412, {"message": "CSRF check failed"})
            return
        if self._member(session, found.group("token")) is None:
            await self._json(route, 403, [])
            return
        try:
            name = str(json.loads(request.post_data or "{}").get("displayName") or "")
        except ValueError:
            name = ""
        self.renames.append(name)
        await self._json(route, 200, [])

    async def _inner(self, route, found, session: Optional[str]) -> None:
        """What Talk's client says to its server, as the stand-in's page says it: it joined the conversation, the call, left it."""
        token, what = found.group("token"), found.group("what")
        known = self.sessions.get(session or "")
        c = self.conversations.get(token)
        if known is None or c is None or session in self.removed:
            await route.fulfill(status=404, body="")
            return
        try:
            body = json.loads(route.request.post_data or "{}")
        except ValueError:
            body = {}
        if what == "join-room":
            if c["public"] and (not c["password"] or token in known["open"]):
                known["in"].add(token)
                known["attendee"] = 100 + len(self.sessions)
        elif what == "join-call":
            if token not in known["in"] or c["lobby"] or (not c["has_call"] and not c["can_start"]):
                await route.fulfill(status=403, body="")
                return
            c["has_call"] = True
            known["flags"] = int(body.get("flags") or 1)
        elif what == "flags" and known["flags"]:
            known["flags"] = int(body.get("flags") or 1)
        elif what == "leave-call":
            known["flags"] = 0
            if not any(other["flags"] for other in self.sessions.values()):
                c["has_call"] = False     # the last one out ends the call, as Talk does
        await route.fulfill(status=200, content_type="application/json", body="{}")
