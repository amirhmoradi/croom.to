"""
A stand-in for a BigBlueButton server and its Greenlight, so the room's BigBlueButton provider can be driven in the venv's Chromium
without one (spec 2026-12-07, section 7). The browser's requests for made-up server names are routed here (BbbStub.serve). Nothing
here reaches a BigBlueButton server.

What it answers, as BigBlueButton's and Greenlight's own sources say (read 2026-12-07; spec section 2):

- Greenlight 3: `GET <root>/rooms/<id>/join` (and `<root>/rooms/<id>`) is a page with `<meta name="csrf-token">`;
  `GET <root>/api/v1/rooms/<id>/public.json` is {"data": {"name", "viewer_access_code", "recording_consent", ...}} or 404;
  `POST <root>/api/v1/meetings/<id>/status.json` with {name, access_code} and the token as X-CSRF-TOKEN answers
  {"data": {"status": true, "joinUrl": ...}} for a running meeting, {"data": {"status": false}} for one not begun, 403 for a missing
  or wrong access code, 401 for a room that only signed-in users may join, 404 for no such room; a request without the token is
  refused (422), as Rails refuses it.
- bbb-web: `GET .../api/join?...` is a redirect (made by a page of the stand-in's: see _redirect) to `https://<client host>/html5client/join?sessionToken=...`, or, for a refusal, to
  the logout address with `errors=[{"key", "message"}]`.
- The HTML5 client: `/html5client/join` is a page with the markers the room reads and presses (CLIENT_JS): the guest's waiting
  page, the meeting's details (4.0), the sound dialog with either echo test, the microphone, the camera and its dialog, the hand,
  leaving, the recording question, the meeting ending, the room removed.

How the client behaves is set per test in BbbStub.client (embedded in the page when it is served):

- guest: the room waits on the guest page until window.__bbb.admit() (or admitAfterMs); window.__bbb.deny() sends it to the logout
  address with reasonCode=guest_deny_reason, as the client does.
- version: "4.0" (sessionDetailsModal at the join, data-testid on the sound dialog, leaving by optionsLogoutButton or
  leaveMeetingDropdown) or "2.7" (data-test on the dialog, leaving by optionsButton then logout).
- echo: "server" (echoYesBtn, after the Microphone choice), "local" (stopHearingButton then joinEchoTestButton), "none" (the sound
  is joined at once), "livekit" (no Microphone or Listen only choice: the local test straight away).
- onlyListen: the dialog offers Listen only and no Microphone. forceListen: the client joins the room listening only, no dialog.
- startMuted: the microphone is off once the sound is joined. webcam: the camera may be shared; preview: its dialog asks first.
- ignore: markers whose press changes nothing (a microphone a moderator will not let the room unmute, say).
- micDebounceMs: a press of the microphone's button within this long of the one before changes nothing (500, as BigBlueButton 4.0's).
- recording: the client asks each person to agree to a recording at the join.

window.__bbbCalls logs every press the page saw (its marker's name), as BbbStub.pressed() does after the page has gone, and window.__bbb is the test's hand on the meeting: admit, deny,
end, remove, moderatorMutes, goTo (the client sent elsewhere), recordingAsks.
"""

import json
from typing import Any, Dict, List, Optional
from urllib.parse import parse_qs, quote, urlencode, urlsplit

CSRF = "stub-csrf-token"

GREENLIGHT_HTML = """<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="csrf-token" content="{csrf}">
<title>Greenlight</title></head><body><div id="root"><h1>Join the room</h1><p>A stand-in for Greenlight's join page</p></div></body></html>"""

OTHER_HTML = """<!DOCTYPE html><html><head><meta charset="utf-8"><title>Stand-in</title></head><body><p id="stub-other">{what}</p>
</body></html>"""

CLIENT_JS = r"""
(function () {
  "use strict";
  const B = Object.assign({ guest: false, admitAfterMs: null, version: "4.0", echo: "server", onlyListen: false, forceListen: false,
                            startMuted: true, webcam: true, preview: true, ignore: [], recording: false, logoutUrl: "/",
                            stepMs: 80, micDebounceMs: 500 }, window.BBB_BEHAVIOUR || {});
  window.__bbbCalls = [];
  const state = { muted: B.startMuted, camera: false, hand: false, sound: "none" };
  const root = document.getElementById("app");
  const html = (s) => { const t = document.createElement("template"); t.innerHTML = s.trim(); return t.content.firstChild; };
  const later = (fn, ms) => setTimeout(fn, ms === undefined ? B.stepMs : ms);
  const marker = (name) => `[data-test="${name}"],[data-testid="${name}"]`;
  const remove = (name) => document.querySelectorAll(marker(name)).forEach((e) => e.remove());
  const ignored = (name) => B.ignore.indexOf(name) >= 0;
  // BigBlueButton 4.0's microphone toggle is debounced (input-stream-live-selector/service.ts, TOGGLE_MUTE_DEBOUNCE_TIME 500, leading
  // edge only): a press within half a second of the one before, taken or not, changes nothing. Seen on a real 4.0.2 server (T-016).
  let lastMicPress = -Infinity;
  const debounced = (name) => {
    if (name !== "muteMicButton" && name !== "unmuteMicButton") return false;
    const now = performance.now();
    const dropped = now - lastMicPress < B.micDebounceMs;
    lastMicPress = now;
    return dropped;
  };

  function button(name, words, onClick, tag) {
    const b = html(`<${tag || "button"} data-test="${name}">${words}</${tag || "button"}>`);
    b.addEventListener("click", () => {
      window.__bbbCalls.push(name);
      fetch("/__pressed/" + name).catch(() => {});   // and to the stand-in, which outlives the page
      if (!debounced(name) && !ignored(name)) onClick(b);
    });
    return b;
  }
  function leaveTo(reasonCode) {
    const url = B.logoutUrl + (reasonCode ? (B.logoutUrl.indexOf("?") >= 0 ? "&" : "?") + "reason=x&reasonCode=" + reasonCode : "");
    location.assign(url);
  }
  function ended(words) {
    root.innerHTML = "";
    root.appendChild(html(`<div data-test="meetingEndedModal"><h1>${words}</h1><button data-test="redirectButton">OK</button></div>`));
  }

  // ----- the action bar: the microphone, the camera, the hand -----
  function drawMic() {
    remove("muteMicButton"); remove("unmuteMicButton"); remove("joinAudio"); remove("leaveListenOnly");
    const bar = document.getElementById("actions");
    if (state.sound === "mic") {
      bar.appendChild(state.muted ? button("unmuteMicButton", "Unmute", () => { state.muted = false; later(drawMic); })
                                  : button("muteMicButton", "Mute", () => { state.muted = true; later(drawMic); }));
    } else if (state.sound === "listen") {
      bar.appendChild(button("leaveListenOnly", "Leave audio", () => { state.sound = "none"; later(drawMic); }));
    } else {
      bar.appendChild(button("joinAudio", "Join audio", () => soundDialog()));
    }
  }
  function drawCamera() {
    remove("joinVideo"); remove("leaveVideo");
    if (!B.webcam) return;
    const bar = document.getElementById("actions");
    bar.appendChild(state.camera ? button("leaveVideo", "Stop sharing webcam", () => { state.camera = false; later(drawCamera); })
                                 : button("joinVideo", "Share webcam", () => cameraDialog()));
  }
  function drawHand() {
    remove("raiseHandBtn"); remove("lowerHandBtn");
    document.getElementById("actions").appendChild(state.hand ? button("lowerHandBtn", "Lower hand", () => { state.hand = false; later(drawHand); })
                                                              : button("raiseHandBtn", "Raise hand", () => { state.hand = true; later(drawHand); }));
  }
  function cameraDialog() {
    if (!B.preview) { state.camera = true; later(drawCamera); return; }
    const dialog = html(`<div data-testid="webcamSettingsModal"><video data-test="videoPreview"></video></div>`);
    const start = button("startSharingWebcam", "Start sharing", () => { dialog.remove(); state.camera = true; later(drawCamera); });
    start.disabled = true;
    later(() => { start.disabled = false; });
    dialog.appendChild(start);
    dialog.appendChild(button("cancelSharingWebcam", "Cancel", () => dialog.remove()));
    root.appendChild(dialog);
  }

  // ----- the sound dialog -----
  function soundJoined(how) {
    remove("audioModal");
    state.sound = how;
    later(drawMic);
  }
  function soundDialog() {
    remove("audioModal");
    const attr = B.version === "2.7" ? "data-test" : "data-testid";
    const dialog = html(`<div ${attr}="audioModal"><h2>How would you like to join the audio?</h2><span data-test="audioModalOptions"></span></div>`);
    const options = dialog.querySelector("span");
    const localTest = () => {
      options.innerHTML = "";
      options.appendChild(button("stopHearingButton", "Stop audio feedback", () => {}));
      const join = button("joinEchoTestButton", "Join audio", () => soundJoined("mic"));
      join.disabled = true;
      later(() => { join.disabled = false; });
      options.appendChild(join);
    };
    const microphone = () => {
      if (B.echo === "none") { soundJoined("mic"); return; }
      if (B.echo === "local") { localTest(); return; }
      options.innerHTML = "<span data-test=\"connectingToEchoTest\">Connecting to the echo test</span>";
      later(() => {
        options.innerHTML = "<p>This is a private echo test. Speak a few words. Did you hear audio?</p>";
        options.appendChild(button("echoYesBtn", "Yes, echo is audible", () => soundJoined("mic")));
        options.appendChild(button("echoNoBtn", "No, echo is inaudible", () => {}));
      });
    };
    if (B.echo === "livekit") {
      localTest();
    } else {
      if (!B.onlyListen) options.appendChild(button("microphoneBtn", "Microphone", microphone));
      options.appendChild(button("listenOnlyBtn", "Listen only", () => soundJoined("listen")));
    }
    root.appendChild(dialog);
  }

  // ----- the client -----
  function leaveMenu() {
    if (B.version === "2.7") {
      return button("optionsButton", "Options", () => {
        document.getElementById("actions").appendChild(button("logout", "Leave meeting", () => later(() => leaveTo("")), "li"));
      });
    }
    return button("optionsButton", "Options", () => {
      document.getElementById("actions").appendChild(button("optionsLogoutButton", "Leave meeting", () => later(() => leaveTo("")), "li"));
    });
  }
  function recordingQuestion() {
    const dialog = html(`<div data-testid="recordingNotifyModal"><p data-test="recordingNotifyDescription">This session is being recorded</p></div>`);
    dialog.appendChild(button("recordingNotifyContinue", "Continue", () => dialog.remove()));
    root.appendChild(dialog);
  }
  function client() {
    root.innerHTML = "";
    const layout = html(`<div id="layout" data-layout="custom"><h1 data-test="presentationTitle">Weekly review</h1><div id="actions"></div></div>`);
    root.appendChild(layout);
    document.getElementById("actions").appendChild(leaveMenu());
    drawHand();
    drawCamera();
    if (B.version !== "2.7") {
      const details = html(`<div data-testid="sessionDetailsModal"><p>Welcome to Weekly review</p></div>`);
      details.appendChild(button("closeModal", "Close", () => details.remove()));
      root.appendChild(details);
    }
    if (B.recording) recordingQuestion();
    if (B.forceListen) { soundJoined("listen"); drawMic(); return; }
    drawMic();
    later(soundDialog);
  }
  function guestPage() {
    root.innerHTML = "";
    root.appendChild(html(`<div id="content"><h1 id="heading">Guest Lobby</h1><div id="positionInWaitingQueue"><p>You are the first in line</p></div>
      <p data-test="guestMessage">Please wait for a moderator to approve you joining the meeting.</p></div>`));
  }

  window.__bbb = {
    admit() { if (B.guest) { B.guest = false; client(); } },
    deny() { document.querySelector(marker("guestMessage")).textContent = "Guest denied of joining the meeting."; later(() => leaveTo("guest_deny_reason")); },
    end() { ended("This session was ended by Ana"); },
    remove(redirect) { ended("You have been removed from the session"); if (redirect) later(() => leaveTo("user_requested_eject_reason")); },
    moderatorMutes() { state.muted = true; drawMic(); },
    goTo(url) { location.assign(url); },
    recordingAsks() { recordingQuestion(); },
    state,
  };

  if (B.guest) {
    guestPage();
    if (B.admitAfterMs !== null) later(() => window.__bbb.admit(), B.admitAfterMs);
  } else {
    client();
  }
})();
"""

CLIENT_HTML = """<!DOCTYPE html><html><head><meta charset="utf-8"><title>BigBlueButton</title></head>
<body><div id="app"></div><script>window.BBB_BEHAVIOUR = {behaviour};</script><script>{script}</script></body></html>"""


class BbbStub:
    """The made-up servers: Greenlight and bbb-web on `server`, the client on `client_host` (the same, unless a test moves it)."""

    def __init__(self, server: str = "bbb.example.test", **client: Any):
        self.server = server
        self.client_host = server
        self.root = ""                         # the path Greenlight is installed under
        self.rooms = {"abc-def-ghi"}           # Greenlight's rooms
        self.running = True                    # the meeting runs; False answers status false
        self.start_after: Optional[int] = None  # the meeting begins after this many status calls
        self.access_code: Optional[str] = None
        self.signed_in_only = False
        # Greenlight asks each person to agree to a recording (its room's "record" option). A real Greenlight 3.9 makes each new room
        # with it on (rooms configuration default_enabled); the stand-in's rooms have it off, as their owner would set it (T-016).
        self.recording_consent = False
        self.join_error: Optional[str] = None  # an errors= key bbb-web answers a join with
        self.error_redirect: Optional[str] = None  # the join's errorRedirectUrl: bbb-web's refusal goes there by an HTTP redirect
        self.logout_url = f"https://{server}/logout"
        self.client: Dict[str, Any] = dict(client)
        self.requests: List[str] = []          # every address the browser asked for
        self.status_calls: List[Dict[str, Any]] = []
        self.joined_as: List[str] = []         # the fullName of each join that reached bbb-web

    def pressed(self) -> List[str]:
        """Every button the room pressed in the client, by its marker's name, in order."""
        return [url.split("/__pressed/", 1)[1] for url in self.requests if "/__pressed/" in url]

    def _client_behaviour(self) -> str:
        return json.dumps(dict(self.client, logoutUrl=self.logout_url))

    def _join_url(self, room: str, name: str) -> str:
        query = urlencode({"fullName": name, "meetingID": f"m-{room}", "role": "VIEWER", "checksum": "0123abcd"})
        return f"https://{self.client_host}/bigbluebutton/api/join?{query}"

    async def serve(self, context, *hosts: str) -> None:
        """Route the browser's requests for this server (and the client's host, and any other `hosts`) here."""
        served = set((self.server, self.client_host) + hosts)
        # By the address's host, not a glob: a glob's ** does not take every query
        await context.route(lambda url: urlsplit(url).scheme == "https" and urlsplit(url).netloc in served, self._answer)

    async def _answer(self, route) -> None:
        request = route.request
        url = request.url
        self.requests.append(url)
        parts = urlsplit(url)
        path, query = parts.path, parse_qs(parts.query)
        root = self.root
        if path.startswith(f"{root}/rooms/"):
            room = path[len(f"{root}/rooms/"):].split("/")[0]
            await route.fulfill(status=200, content_type="text/html", body=GREENLIGHT_HTML.format(csrf=CSRF) if room in self.rooms
                                else OTHER_HTML.format(what="No such room"))
            return
        if path.startswith(f"{root}/api/v1/rooms/") and path.endswith("/public.json"):
            room = path[len(f"{root}/api/v1/rooms/"):-len("/public.json")]
            if room not in self.rooms:
                await route.fulfill(status=404, content_type="application/json", body=json.dumps({"data": {}, "errors": ["RecordNotFound"]}))
                return
            data = {"name": "Weekly review", "friendly_id": room, "viewer_access_code": bool(self.access_code),
                    "moderator_access_code": False, "recording_consent": "true" if self.recording_consent else "false",
                    "require_authentication": "true" if self.signed_in_only else "false"}
            await route.fulfill(status=200, content_type="application/json", body=json.dumps({"data": data, "errors": []}))
            return
        if path.startswith(f"{root}/api/v1/meetings/") and path.endswith("/status.json"):
            await self._status(route, path[len(f"{root}/api/v1/meetings/"):-len("/status.json")])
            return
        if self.error_redirect and url.startswith(self.error_redirect):
            # the page a refused join was sent to answers with an error and nothing to show, as the real one did
            await route.fulfill(status=403, body="")
            return
        if path.endswith("/api/join"):
            if self.join_error:
                errors = json.dumps([{"key": self.join_error, "message": "A message from bbb-web"}])
                if self.error_redirect:
                    # bbb-web's own HTTP redirect to the link's errorRedirectUrl, which the guard does not see
                    await route.fulfill(status=302, headers={"Location": f"{self.error_redirect}?errors={quote(errors)}"}, body="")
                    return
                await self._redirect(route, f"{self.logout_url}?errors={quote(errors)}")
                return
            self.joined_as.append((query.get("fullName") or [""])[0])
            await self._redirect(route, f"https://{self.client_host}/html5client/join?sessionToken=tok{len(self.joined_as)}")
            return
        if path.startswith("/__pressed/"):
            await route.fulfill(status=204, body="")
            return
        if path == "/html5client/join":
            await route.fulfill(status=200, content_type="text/html",
                                body=CLIENT_HTML.format(behaviour=self._client_behaviour(), script=CLIENT_JS))
            return
        await route.fulfill(status=200, content_type="text/html", body=OTHER_HTML.format(what="Another page of the server"))

    @staticmethod
    async def _redirect(route, url: str) -> None:
        """bbb-web answers with an HTTP redirect; Chromium does not route the request that follows a fulfilled 302, so the stand-in
        sends the page on from a page of its own, and the next address is routed as any page is."""
        await route.fulfill(status=200, content_type="text/html",
                            body=f"<!DOCTYPE html><html><body><script>location.replace({json.dumps(url)});</script></body></html>")

    async def _status(self, route, room: str) -> None:
        request = route.request
        try:
            body = json.loads(request.post_data or "{}")
        except ValueError:
            body = {}
        headers = {key.lower(): value for key, value in request.headers.items()}
        self.status_calls.append({"room": room, "body": body, "csrf": headers.get("x-csrf-token"),
                                  "content_type": headers.get("content-type"), "method": request.method})

        async def answer(status: int, data: Dict[str, Any]) -> None:
            await route.fulfill(status=status, content_type="application/json", body=json.dumps({"data": data, "errors": []}))

        if request.method != "POST" or headers.get("x-csrf-token") != CSRF:
            await answer(422, {})
            return
        if room not in self.rooms:
            await answer(404, {})
            return
        if self.signed_in_only:
            await answer(401, {})
            return
        if self.access_code and body.get("access_code") != self.access_code:
            await answer(403, {})
            return
        if self.start_after is not None:
            self.start_after -= 1
            if self.start_after <= 0:
                self.running, self.start_after = True, None
        if not self.running:
            await answer(200, {"status": False})
            return
        await answer(200, {"status": True, "joinUrl": self._join_url(room, str(body.get("name") or ""))})
