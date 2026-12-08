"""
A stand-in for a La Suite Meet server, so the room's La Suite Meet provider can be driven in the venv's Chromium without one (spec
2026-12-08, section 7). The browser's requests for made-up server names are routed here (LsmStub.serve). Nothing here reaches a La
Suite Meet server.

What it answers, as La Suite Meet's own sources say (read 2026-12-08, release 1.39.0; spec section 2):

- `GET /api/v1.0/config/`: the frontend's configuration (JSON), with `livekit.url` and `is_silent_login_enabled`.
- `GET /api/v1.0/users/me/`: 401, a guest.
- `GET /<code>`: the room's page (ROOM_JS), a one-page app as La Suite Meet's is: in English when the origin's local storage says
  `i18nextLng=en`, in French otherwise (the frontend's fallback). The join screen has the microphone and camera toggles (`aria-pressed`
  true when off, `aria-label` "Disable microphone" and the like, a keyboard shortcut after it), the name field `#input-name` (50
  characters) and the form's submit button; the call has the same toggles, the hand (`data-attr="controls-hand-raise"`,
  `controls-hand-lower`) and Leave (`data-attr="controls-leave"`). Leaving, and every end of the room's part, goes to `/feedback` by
  `history.pushState` with `{reason}`, as the frontend's router does.
- `POST /api/v1.0/rooms/<code>/join/` with `{username}`: the room with a `livekit` object when the room may walk in (an Open room, or a
  code nobody uses while unregistered rooms are allowed), without it when it must wait; 404 for an unused code when they are not
  allowed; 410 for a deleted room.
- `POST /api/v1.0/rooms/<code>/request-entry/` with `{username}`: `{status: "waiting"}` until the test admits or refuses the room
  (LsmStub.admit, LsmStub.deny, or admit_after calls), then `accepted` with `livekit`, or `denied`.

How the page behaves is set per test in LsmStub.page (embedded in the page when it is served):

- silentLogin: the page sends the TV to the identity provider (`https://auth.example.test/...`) unless its address says
  `silentLogin=false` (or even then, with alwaysSignIn: a build that does not read it).
- micLocked, cameraLocked: a host keeps participants' microphones or cameras off: the call's toggle is disabled.
- ignore: toggles whose press changes nothing ("mic", "camera", "hand").
- connectMs: how long LiveKit takes to connect once the room is let in. Meanwhile the call is drawn as La Suite Meet's page draws it
  (seen on a real La Suite Meet 1.39.0, 2026-12-08): the control bar with both toggles disabled (no permissions yet), LiveKit's own
  connection toast (`.lk-toast-connection-state`, "Disconnected" with Leave disabled, then "Connecting" with Leave enabled).
- connectFails: LiveKit is never reached: after connectMs of that drawing, the page goes to /feedback with `connectionFailed`.
- pollMs: how often the page asks request-entry (3 seconds in La Suite Meet).
- lang: the page's language whatever the origin's storage says (a build that does not take the room's choice).

window.__lsmCalls logs every press the page saw, as LsmStub.pressed() does after the page has gone; window.__lsm is the test's hand on
the call: remove, deleteRoom, lose, duplicate, idle, goTo, lockMic, reconnect(ms) (LiveKit's "Reconnecting" toast for that long,
or for good without ms). LsmStub.loads records, for each load of the room's page, the keys
of the origin's local storage and its cookies, as the page found them.
"""

import json
import re
from typing import Any, Dict, List, Optional, Set
from urllib.parse import unquote, urlsplit

CODE = re.compile(r"^/(?P<code>[a-z0-9]{3}-[a-z0-9]{4}-[a-z0-9]{3})/?$")
ANSWER = re.compile(r"^/api/v1\.0/rooms/(?P<code>[^/]+)/(?P<kind>join|request-entry)/$")

OTHER_HTML = """<!DOCTYPE html><html><head><meta charset="utf-8"><title>Stand-in</title></head><body><p id="stub-other">{what}</p>
</body></html>"""

ROOM_JS = r"""
(function () {
  "use strict";
  const B = Object.assign({ silentLogin: false, micLocked: false, cameraLocked: false, ignore: [], connectFails: false, pollMs: 3000,
                            stepMs: 60, connectMs: 150 }, window.LSM_BEHAVIOUR || {});
  window.__lsmCalls = [];
  const code = location.pathname.replace(/\//g, "");
  const english = B.lang ? B.lang === "en" : localStorage.getItem("i18nextLng") === "en";
  const W = english
    ? { micOff: "Disable microphone", micOn: "Enable microphone", camOff: "Disable camera", camOn: "Enable camera", join: "Join",
        name: "Your name", heading: "Join the meeting?", waiting: "Requesting to join...", denied: "You cannot join this call",
        raise: "Raise hand", lower: "Lower hand", leave: "Leave", left: "You have left the meeting" }
    : { micOff: "Désactiver le micro", micOn: "Activer le micro", camOff: "Désactiver la caméra", camOn: "Activer la caméra",
        join: "Rejoindre", name: "Votre nom", heading: "Rejoindre la réunion ?", waiting: "Demande de participation…",
        denied: "Vous ne pouvez pas rejoindre cet appel", raise: "Lever la main", lower: "Baisser la main", leave: "Quitter",
        left: "Vous avez quitté la réunion" };
  const root = document.getElementById("root");
  const html = (s) => { const t = document.createElement("template"); t.innerHTML = s.trim(); return t.content.firstChild; };
  const later = (fn, ms) => setTimeout(fn, ms === undefined ? B.stepMs : ms);
  const ignored = (name) => B.ignore.indexOf(name) >= 0;
  const choices = Object.assign({ audioEnabled: true, videoEnabled: true }, JSON.parse(localStorage.getItem("lk-user-choices") || "{}"));
  const saveChoices = () => localStorage.setItem("lk-user-choices", JSON.stringify(choices));
  const state = { hand: false, micLocked: B.micLocked, cameraLocked: B.cameraLocked };
  fetch("/__loaded?" + encodeURIComponent(JSON.stringify({ storage: Object.keys(localStorage).sort(), cookies: document.cookie })))
    .catch(() => {});

  function pressed(name) {
    window.__lsmCalls.push(name);
    fetch("/__pressed/" + name).catch(() => {});   // and to the stand-in, which outlives the page
  }
  function button(name, label, onClick, attrs) {
    const b = html(`<button type="button" ${attrs || ""}><span class="icon"></span></button>`);
    if (label) b.setAttribute("aria-label", label);
    b.addEventListener("click", () => { pressed(name); if (!ignored(name.replace(/-join$/, ""))) onClick(b); });
    return b;
  }
  function toggle(kind, where, locked) {
    const key = kind === "mic" ? "audioEnabled" : "videoEnabled";
    const words = () => (choices[key] ? (kind === "mic" ? W.micOff : W.camOff) : (kind === "mic" ? W.micOn : W.camOn))
      + (kind === "mic" ? " (Ctrl+D)" : " (Ctrl+E)");
    const b = button(where === "join" ? kind + "-join" : kind, words(), () => {
      later(() => { choices[key] = !choices[key]; saveChoices(); paint(); });
    });
    function paint() { b.setAttribute("aria-label", words()); b.setAttribute("aria-pressed", choices[key] ? "false" : "true"); }
    paint();
    if (locked) { b.disabled = true; b.setAttribute("data-disabled", "true"); }
    return b;
  }
  function feedback(reason) {
    history.pushState(reason === undefined ? {} : { reason: reason, room_id: code }, "", "/feedback");
    root.innerHTML = "";
    root.appendChild(html(`<div id="feedback"><h1>${W.left}</h1></div>`));
  }

  function joinScreen() {
    root.innerHTML = "";
    const screen = html(`<div id="join"><div class="preview"></div><form><h1>${W.heading}</h1>
      <input type="text" id="input-name" maxlength="50" aria-label="${W.name}"><p class="error"></p>
      <button type="submit">${W.join}</button></form></div>`);
    screen.querySelector(".preview").appendChild(toggle("mic", "join"));
    screen.querySelector(".preview").appendChild(toggle("camera", "join"));
    const input = screen.querySelector("#input-name");
    input.value = (JSON.parse(localStorage.getItem("app_user") || "{}").username) || "";
    input.addEventListener("input", () => localStorage.setItem("app_user", JSON.stringify({ username: input.value })));
    screen.querySelector("form").addEventListener("submit", (e) => {
      e.preventDefault();
      pressed("join");
      if (!input.value) { screen.querySelector(".error").textContent = "Your name cannot be empty"; return; }
      ask(input.value);
    });
    root.appendChild(screen);
  }
  async function post(kind, username) {
    const r = await fetch(`/api/v1.0/rooms/${code}/${kind}/`, { method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username }) });
    let data = null;
    try { data = await r.json(); } catch (e) { data = null; }
    return { status: r.status, data };
  }
  async function ask(username) {
    const answer = await post("join", username);
    if (answer.status === 404) { root.innerHTML = '<div id="error"><h1>Error</h1></div>'; return; }
    if (answer.status === 410) { root.innerHTML = `<div id="deleted"><h1>${W.denied}</h1></div>`; return; }
    if (answer.status !== 200) { root.innerHTML = '<div id="error"><h1>Error</h1></div>'; return; }
    if (answer.data && answer.data.livekit) { conference(); return; }
    root.innerHTML = `<div id="lobby"><h1>${W.waiting}</h1></div>`;
    const poll = async () => {
      const entry = await post("request-entry", username);
      if (entry.status === 410) { root.innerHTML = `<div id="deleted"><h1>${W.denied}</h1></div>`; return; }
      const status = entry.data ? entry.data.status : "";
      if (status === "accepted") { conference(); return; }
      if (status === "denied") { root.innerHTML = `<div id="denied"><h1>${W.denied}</h1></div>`; return; }
      later(poll, B.pollMs);
    };
    later(poll, B.pollMs);
  }

  function connectionToast(words) {
    // LiveKit's ConnectionStateToast (@livekit/components-react), in English whatever the page's language
    let t = document.querySelector(".lk-toast-connection-state");
    if (!words) { if (t) t.remove(); return; }
    if (!t) { t = html('<div class="lk-toast lk-toast-connection-state"></div>'); root.appendChild(t); }
    t.textContent = words;
  }
  function conference() {
    // The call is drawn at once, while LiveKit connects: both toggles disabled, Leave disabled until LiveKit is "Connecting"
    root.innerHTML = "";
    const connecting = html('<div id="control-bar"></div>');
    connecting.appendChild(toggle("mic", "room", true));
    connecting.appendChild(toggle("camera", "room", true));
    const leaving = button("leave", W.leave, () => feedback(undefined), 'data-attr="controls-leave" disabled');
    connecting.appendChild(leaving);
    root.appendChild(connecting);
    connectionToast("Disconnected");
    later(() => { leaving.disabled = false; connectionToast("Connecting"); }, Math.min(50, B.connectMs / 3));
    later(() => { if (location.pathname !== "/feedback") (B.connectFails ? feedback("connectionFailed") : connected()); }, B.connectMs);
  }
  function connected() {
    root.innerHTML = "";
    const bar = html('<div id="control-bar"></div>');
    const mic = toggle("mic", "room", state.micLocked);
    bar.appendChild(mic);
    bar.appendChild(toggle("camera", "room", state.cameraLocked));
    const hand = button("hand", W.raise, () => later(() => { state.hand = !state.hand; paintHand(); }),
                        'data-attr="controls-hand-raise" aria-pressed="false"');
    function paintHand() {
      hand.setAttribute("data-attr", state.hand ? "controls-hand-lower" : "controls-hand-raise");
      hand.setAttribute("aria-label", state.hand ? W.lower : W.raise);
      hand.setAttribute("aria-pressed", state.hand ? "true" : "false");
    }
    bar.appendChild(hand);
    bar.appendChild(button("leave", W.leave, () => feedback(undefined), 'data-attr="controls-leave"'));
    root.appendChild(bar);
    window.__lsm = {
      remove: () => feedback(4),
      deleteRoom: () => feedback(5),
      duplicate: () => feedback(2),
      lose: () => feedback("connectionLost"),
      idle: () => feedback(undefined),
      goTo: (url) => location.assign(url),
      lockMic: () => { if (choices.audioEnabled) { choices.audioEnabled = false; saveChoices(); }
                       const fresh = toggle("mic", "room", true); mic.replaceWith(fresh); },
      reconnect: (ms) => { connectionToast("Reconnecting"); if (ms) later(() => connectionToast(""), ms); },
    };
  }

  (async function start() {
    document.documentElement.setAttribute("lang", english ? "en" : "fr");
    const me = await fetch("/api/v1.0/users/me/", { credentials: "include" });
    if (me.status === 401 && B.silentLogin && (B.alwaysSignIn || new URLSearchParams(location.search).get("silentLogin") !== "false")) {
      location.href = "/api/v1.0/authenticate/?silent=true&returnTo=" + encodeURIComponent(location.href);
      return;
    }
    joinScreen();
  })();
})();
"""

ROOM_HTML = """<!DOCTYPE html><html><head><meta charset="utf-8"><title>La Suite Meet</title></head>
<body><div id="root"></div><script>window.LSM_BEHAVIOUR = {behaviour};</script><script>{script}</script></body></html>"""


class LsmStub:
    """The made-up server: La Suite Meet's frontend and backend on `server`."""

    def __init__(self, server: str = "meet.example.test", **page: Any):
        self.server = server
        self.rooms: Dict[str, str] = {"abc-defg-hij": "public"}   # each room's access level: public, trusted, restricted
        self.deleted: Set[str] = set()
        self.allow_unregistered = True
        self.admit_after: Optional[int] = None   # the room is let in after this many request-entry calls
        self.entry = "waiting"                   # what request-entry answers: waiting, accepted, denied
        self.page: Dict[str, Any] = dict(page)
        self.requests: List[str] = []            # every address the browser asked for
        self.joins: List[Dict[str, Any]] = []    # the body of each join/ and request-entry/ call, with its kind
        self.loads: List[Dict[str, Any]] = []    # what the room's page found in the origin's storage, at each load

    def admit(self) -> None:
        self.entry = "accepted"

    def deny(self) -> None:
        self.entry = "denied"

    def pressed(self) -> List[str]:
        """Every button the room pressed on the page, in order."""
        return [url.split("/__pressed/", 1)[1] for url in self.requests if "/__pressed/" in url]

    async def serve(self, context, *hosts: str) -> None:
        """Route the browser's requests for this server (and any other `hosts`) here."""
        served = {self.server, *hosts}
        await context.route(lambda url: urlsplit(url).scheme == "https" and urlsplit(url).netloc in served, self._answer)

    @staticmethod
    def _livekit(code: str) -> Dict[str, Any]:
        return {"url": "https://livekit.example.test", "room": code, "token": "stub-token"}

    async def _json(self, route, status: int, data: Any, headers: Optional[Dict[str, str]] = None) -> None:
        await route.fulfill(status=status, content_type="application/json", body=json.dumps(data), headers=headers or {})

    async def _answer(self, route) -> None:
        request = route.request
        url = request.url
        self.requests.append(url)
        parts = urlsplit(url)
        path = parts.path
        if urlsplit(url).netloc != self.server:
            await route.fulfill(status=200, content_type="text/html", body=OTHER_HTML.format(what="Another server"))
            return
        if path == "/api/v1.0/config/":
            await self._json(route, 200, {"livekit": {"url": "https://livekit.example.test", "force_wss_protocol": False},
                                          "is_silent_login_enabled": bool(self.page.get("silentLogin")),
                                          "allow_unregistered_rooms": self.allow_unregistered})
            return
        if path == "/api/v1.0/users/me/":
            await self._json(route, 401, {"detail": "Authentication credentials were not provided."})
            return
        if path.startswith("/api/v1.0/authenticate/"):
            await route.fulfill(status=200, content_type="text/html",
                                body='<!DOCTYPE html><html><body><script>location.replace("https://auth.example.test/authorize");'
                                     '</script></body></html>')
            return
        if path.startswith("/__pressed/") or path == "/__loaded":
            if path == "/__loaded":
                self.loads.append(json.loads(unquote(parts.query)))
            await route.fulfill(status=204, body="")
            return
        found = ANSWER.match(path)
        if found and request.method == "POST":
            await self._room_answer(route, found.group("code"), found.group("kind"))
            return
        if CODE.match(path):
            behaviour = json.dumps(self.page)
            await route.fulfill(status=200, content_type="text/html", body=ROOM_HTML.format(behaviour=behaviour, script=ROOM_JS))
            return
        await route.fulfill(status=200, content_type="text/html", body=OTHER_HTML.format(what="Another page of the server"))

    async def _room_answer(self, route, code: str, kind: str) -> None:
        try:
            body = json.loads(route.request.post_data or "{}")
        except ValueError:
            body = {}
        self.joins.append(dict(body, kind=kind))
        if code in self.deleted:
            await self._json(route, 410, {"detail": "This room has been deleted."})
            return
        level = self.rooms.get(code)
        if kind == "join":
            if level is None:
                if not self.allow_unregistered:
                    await self._json(route, 404, {"detail": "Not found."})
                    return
                await self._json(route, 200, {"id": None, "slug": code, "access_level": "public", "livekit": self._livekit(code)},
                                 headers={"Set-Cookie": "csrftoken=stub; Path=/; Secure"})
                return
            data: Dict[str, Any] = {"id": "room-1", "slug": code, "access_level": level}
            if level == "public":
                data["livekit"] = self._livekit(code)
            await self._json(route, 200, data, headers={"Set-Cookie": "csrftoken=stub; Path=/; Secure"})
            return
        if level is None:
            await self._json(route, 404, {"detail": "Not found."})
            return
        if self.admit_after is not None:
            self.admit_after -= 1
            if self.admit_after <= 0:
                self.entry, self.admit_after = "accepted", None
        data = {"id": "p-1", "username": body.get("username"), "status": self.entry, "color": "#123456", "livekit": None}
        if self.entry == "accepted":
            data["livekit"] = self._livekit(code)
        await self._json(route, 200, data)
