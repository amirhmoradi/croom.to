"""
A stand-in for a Jitsi Meet server, so the room's Jitsi page and provider can be driven in the venv's Chromium without one (spec
2026-11-29, section 7). The browser's requests for a made-up server name are routed here (serve_jitsi): `/external_api.js` answers
with STUB_JS, and any other address on the server with a small page, which is what the stub's iframe loads in the meeting's place.

STUB_JS defines window.JitsiMeetExternalAPI as Jitsi's handbook documents the IFrame API (read 2026-11-30):

- `new JitsiMeetExternalAPI(domain, options)` with roomName, parentNode, width, height, userInfo.displayName, jwt and
  configOverwrite; it adds an iframe to parentNode whose address is `https://<domain>/<roomName>` and whose `allow` attribute names
  what Jitsi's own script names (camera, microphone, display-capture and the rest).
- `addListener(event, listener)` and `removeListener(event, listener)` (and `on`, `off`, `addEventListener`, as its EventEmitter has).
- `executeCommand(name, ...args)`: toggleAudio, toggleVideo, toggleRaiseHand, setTileView, toggleTileView, sendChatMessage, password,
  hangup, muteEveryone, muteRemoteParticipant, kickParticipant, displayName (the room's own name, said by displayNameChange for its
  own id, as a real server, stable-11509-1, says it). A command answers nothing; a name the script does not have is ignored.
- `getSupportedCommands()`, `isAudioMuted()`, `isVideoMuted()`, `isAudioAvailable()`, `isVideoAvailable()` (promises),
  `getRoomsInfo()` (a promise of {rooms: [{isMainRoom, id, jid, participants: [{id, jid, role, displayName, audioMuted,
  videoMuted, isHidden}]}]}), `getNumberOfParticipants()`, `getIFrame()`, `dispose()`.
- The events, with the fields the handbook gives them: videoConferenceJoined {roomName, id, displayName, avatarURL, breakoutRoom,
  visitor}, videoConferenceLeft {roomName}, readyToClose, passwordRequired, errorOccurred {name, message, type, isFatal},
  audioMuteStatusChanged {muted}, videoMuteStatusChanged {muted}, raiseHandUpdated {id, handRaised}, tileViewChanged {enabled},
  participantJoined {id, displayName}, participantLeft {id}, participantKickedOut {kicked: {id, local}, kicker: {id}},
  participantMuted {participantId, isMuted, mediaType} (a real server, stable-11509, names the person `id` instead: the stand-in
  does as the server does, and as the handbook says with mutedEventKey "participantId"), participantRoleChanged {id, role},
  displayNameChange {id, displayname},
  incomingMessage {from, nick, privateMessage, message, stamp}, outgoingMessage {message, privateMessage},
  recordingStatusChanged {on, mode, transcription}, transcribingStatusChanged {on}, transcriptionChunkReceived {data: {messageID,
  language, participant: {avatarUrl, id, name}, final | stable | unstable}} (the shape jitsi-meet's own code sends; `chunkShape`).
- The errors' coded names are lib-jitsi-meet's: conference.connectionError.membersOnly (a lobby), conference.passwordRequired,
  conference.connectionError.accessDenied (the lobby's refusal), conference.authenticationRequired (guests wait for a moderator),
  connection.passwordRequired (a server that wants a token), conference.destroyed.

How the stand-in behaves is set in window.JitsiStub.behaviour, by script appended to STUB_JS (stub(...)):

- lobby: the room is told membersOnly and waits; it is let in by api._admit(), after lobbyAdmitAfterMs, or refused by api._deny().
  A room that did not ask to knock (configOverwrite.lobby.autoKnock) is never let in.
- waitForModerator: the room is told authenticationRequired and waits for api._moderatorComes().
- password: the meeting's password. A join without it is told conference.passwordRequired and passwordRequired; the `password`
  command tries again.
- secured: the server wants a token: a join without one (or with another than `token`, when that is set) is told
  connection.passwordRequired, fatal.
- joinError: {name, message, isFatal}: told in place of the join.
- silent: the server answers nothing at all.
- commands: the commands this script has (an older server's has fewer); every documented one when null.
- ignore: commands that bring no event (a microphone a moderator will not let the room unmute; a chat message or a name change the
  server swallows).
- late: {command: milliseconds}: the command's event comes that long after it (a server slow to confirm a chat message or a name).
- nameMax: a display name is cut to this many characters, as a real server (stable-11509-1, tried 2026-12-01) cuts it to 50.
- role: the room's role ("participant", "moderator").
- listsSelf: whether getRoomsInfo lists the room itself. A real server (stable-11509, tried 2026-11-30) lists it, with its role
  and without audioMuted and videoMuted, and so does the stand-in.
- readLagMs: how long isAudioMuted() and isVideoMuted() go on answering the old state after the event that says the new one. The
  real server's read lagged its event for a moment; 150 here, so that every test meets it.
- noMicrophone, noCamera: isAudioAvailable and isVideoAvailable answer false.
- forceAudioMuted: the server starts everyone muted, whatever the room asked.
- people: who is in the meeting already ([{id, displayName, role, audioMuted, videoMuted}]).
- chunkShape: "data" (jitsi-meet's code: the line's fields under `data`) or "flat" (the handbook's: at the top).

window.__jitsiCalls logs ["new", domain, options], ["command", name, args] and ["dispose"]; window.__jitsiApi is the last API
object made, whose underscore methods are the tests' hands on the meeting (_remoteJoin, _remoteLeave, _remoteMute, _remoteHand,
_chat, _kickMe, _end, _fatal, _moderatorMutesMe, _record, _transcribe, _line, _becomes, _admit, _deny, _moderatorComes). window.__jitsiFrame is
what the page in the iframe said of the permissions it was handed ({camera, microphone, displayCapture}).
"""

import json

STUB_JS = r"""
(function () {
  "use strict";
  const ALL = ["toggleAudio", "toggleVideo", "toggleRaiseHand", "setTileView", "toggleTileView", "sendChatMessage", "password", "hangup",
               "muteEveryone", "muteRemoteParticipant", "kickParticipant", "displayName", "toggleChat", "pinParticipant"];
  const behaviour = {
    lobby: false, lobbyAdmitAfterMs: null, waitForModerator: false, password: null, secured: false, token: null, joinError: null,
    silent: false, commands: null, ignore: [], role: "participant", listsSelf: true, noMicrophone: false, noCamera: false,
    forceAudioMuted: false, people: [], joinAfterMs: 20, tileAtJoin: true, readLagMs: 150, mutedEventKey: "id", late: {}, nameMax: 50,
    chunkShape: "data",
  };
  window.JitsiStub = { behaviour: behaviour };
  window.__jitsiCalls = [];
  window.__jitsiFrame = null;
  window.addEventListener("message", (e) => { if (e.data && e.data.croomStubFrame) window.__jitsiFrame = e.data.croomStubFrame; });

  class JitsiMeetExternalAPI {
    constructor(domain, options) {
      options = options || {};
      window.__jitsiCalls.push(["new", domain, JSON.parse(JSON.stringify(Object.assign({}, options, { parentNode: undefined })))]);
      window.__jitsiApi = this;
      this._domain = domain;
      this._options = options;
      this._listeners = {};
      this._config = options.configOverwrite || {};
      this._id = "local1";
      this._name = (options.userInfo && options.userInfo.displayName) || "";
      this._role = behaviour.role;
      this._joined = false;
      this._gone = false;
      this._password = null;
      this._admitted = false;
      this._moderator = false;
      this._audioMuted = Boolean(this._config.startWithAudioMuted) || behaviour.forceAudioMuted;
      this._videoMuted = Boolean(this._config.startWithVideoMuted);
      this._audioRead = this._audioMuted;     // what isAudioMuted() answers: the state, a moment late (readLagMs)
      this._videoRead = this._videoMuted;
      this._hand = 0;
      this._tile = false;
      this._people = behaviour.people.map((p) => Object.assign({ role: "participant", audioMuted: false, videoMuted: false }, p));
      this._muted = (id, isMuted, mediaType) => this._emit("participantMuted", { [behaviour.mutedEventKey]: id, isMuted: isMuted, mediaType: mediaType || "audio" });
      this._frame = document.createElement("iframe");
      this._frame.allow = "autoplay; camera; clipboard-write; compute-pressure; display-capture; fullscreen; hid; microphone; screen-wake-lock; speaker-selection";
      this._frame.name = this._frame.id = "jitsiConferenceFrame0";
      this._frame.style.border = 0;
      this._frame.style.width = typeof options.width === "number" ? options.width + "px" : options.width || "100%";
      this._frame.style.height = typeof options.height === "number" ? options.height + "px" : options.height || "100%";
      this._frame.src = "https://" + domain + "/" + (options.roomName || "") + (options.jwt ? "?jwt=" + options.jwt : "") + "#jitsi_meet_external_api_id=0";
      (options.parentNode || document.body).appendChild(this._frame);
      setTimeout(() => this._begin(), behaviour.joinAfterMs);
    }

    // --- the EventEmitter's part
    addListener(event, listener) { (this._listeners[event] = this._listeners[event] || []).push(listener); return this; }
    on(event, listener) { return this.addListener(event, listener); }
    addEventListener(event, listener) { return this.addListener(event, listener); }
    removeListener(event, listener) { this._listeners[event] = (this._listeners[event] || []).filter((l) => l !== listener); return this; }
    off(event, listener) { return this.removeListener(event, listener); }
    removeEventListener(event, listener) { return this.removeListener(event, listener); }
    _emit(event, data) { if (!this._gone) for (const listener of (this._listeners[event] || []).slice()) listener(data); }

    // --- joining
    _error(name, type, isFatal, message) { this._emit("errorOccurred", { name: name, message: message || "", type: type, isFatal: Boolean(isFatal) }); }
    _begin() {
      if (this._gone || this._joined || behaviour.silent) return;
      if (behaviour.secured && (!this._options.jwt || (behaviour.token && this._options.jwt !== behaviour.token))) {
        this._error("connection.passwordRequired", "CONNECTION", true, "Connection failed");
        return;
      }
      if (behaviour.joinError) {
        this._error(behaviour.joinError.name, behaviour.joinError.type || "CONFERENCE", behaviour.joinError.isFatal, behaviour.joinError.message);
        return;
      }
      if (behaviour.password !== null && this._password !== behaviour.password) {
        this._error("conference.passwordRequired", "CONFERENCE", false);
        this._emit("passwordRequired");
        return;
      }
      if (behaviour.lobby && !this._admitted) {
        this._error("conference.connectionError.membersOnly", "CONFERENCE", false);
        if (behaviour.lobbyAdmitAfterMs !== null) setTimeout(() => this._admit(), behaviour.lobbyAdmitAfterMs);
        return;
      }
      if (behaviour.waitForModerator && !this._moderator) {
        this._error("conference.authenticationRequired", "CONFERENCE", false);
        return;
      }
      this._joined = true;
      this._emit("participantRoleChanged", { id: this._id, role: this._role });
      this._emit("videoConferenceJoined", { roomName: this._options.roomName, id: this._id, displayName: this._name, avatarURL: "", breakoutRoom: false, visitor: false });
      this._emit("audioMuteStatusChanged", { muted: this._audioMuted });
      this._emit("videoMuteStatusChanged", { muted: this._videoMuted });
      if (behaviour.tileAtJoin) this._emit("tileViewChanged", { enabled: this._tile });
    }
    _knocks() { return Boolean(this._config.lobby && this._config.lobby.autoKnock); }
    _admit() { if (this._knocks() && !this._joined) { this._admitted = true; this._begin(); } }
    _deny() { if (this._knocks() && !this._joined) this._error("conference.connectionError.accessDenied", "CONFERENCE", false); }
    _moderatorComes() { this._moderator = true; this._begin(); }

    // --- commands
    getSupportedCommands() { return (behaviour.commands || ALL).slice(); }
    executeCommands(commands) { for (const name of Object.keys(commands)) this.executeCommand(name, ...commands[name]); }
    executeCommand(name, ...args) {
      window.__jitsiCalls.push(["command", name, args]);
      if (this._gone || !this.getSupportedCommands().includes(name) || behaviour.ignore.includes(name)) return;
      const moderator = this._role === "moderator";
      const person = (id) => this._people.find((p) => p.id === id);
      if (name === "password") {
        this._password = args[0];
        if (!this._joined) setTimeout(() => this._begin(), 10);
      } else if (!this._joined) {
        return;
      } else if (name === "toggleAudio") {
        this._setAudio(!this._audioMuted);
      } else if (name === "toggleVideo") {
        this._setVideo(!this._videoMuted);
      } else if (name === "toggleRaiseHand") {
        this._hand = this._hand ? 0 : Date.now();
        this._emit("raiseHandUpdated", { id: this._id, handRaised: this._hand });
      } else if (name === "setTileView" || name === "toggleTileView") {
        const wanted = name === "setTileView" ? Boolean(args[0]) : !this._tile;
        if (wanted !== this._tile) { this._tile = wanted; this._emit("tileViewChanged", { enabled: wanted }); }
      } else if (name === "sendChatMessage") {
        this._later(name, () => this._emit("outgoingMessage", { message: args[0], privateMessage: Boolean(args[1]) }));
      } else if (name === "displayName") {
        const said = String(args[0] || "").slice(0, behaviour.nameMax);
        this._later(name, () => {
          this._name = said;
          this._emit("displayNameChange", { displayname: said, formattedDisplayName: said + " (me)", id: this._id });
        });
      } else if (name === "hangup") {
        this._joined = false;
        this._emit("videoConferenceLeft", { roomName: this._options.roomName });
        this._emit("readyToClose");
      } else if (name === "muteEveryone" && moderator) {
        for (const p of this._people) if (!p.audioMuted) { p.audioMuted = true; this._muted(p.id, true, args[0]); }
      } else if (name === "muteRemoteParticipant" && moderator && person(args[0])) {
        person(args[0]).audioMuted = true;
        this._muted(args[0], true, args[1]);
      } else if (name === "kickParticipant" && moderator && person(args[0])) {
        this._people = this._people.filter((p) => p.id !== args[0]);
        this._emit("participantKickedOut", { kicked: { id: args[0], local: false }, kicker: { id: this._id } });
        this._emit("participantLeft", { id: args[0] });
      }
    }

    // A command's event now, or `late[name]` milliseconds from now (a server slow to confirm)
    _later(name, fn) {
      const ms = behaviour.late[name];
      if (typeof ms === "number" && ms > 0) setTimeout(() => { if (!this._gone) fn(); }, ms); else fn();
    }

    // --- functions
    _setAudio(muted) {
      this._audioMuted = muted;
      this._emit("audioMuteStatusChanged", { muted: muted });
      setTimeout(() => { this._audioRead = this._audioMuted; }, behaviour.readLagMs);
    }
    _setVideo(muted) {
      this._videoMuted = muted;
      this._emit("videoMuteStatusChanged", { muted: muted });
      setTimeout(() => { this._videoRead = this._videoMuted; }, behaviour.readLagMs);
    }
    isAudioMuted() { return Promise.resolve(this._audioRead); }
    isVideoMuted() { return Promise.resolve(this._videoRead); }
    isAudioAvailable() { return Promise.resolve(!behaviour.noMicrophone); }
    isVideoAvailable() { return Promise.resolve(!behaviour.noCamera); }
    getNumberOfParticipants() { return this._joined ? this._people.length + 1 : 0; }
    getIFrame() { return this._frame; }
    getRoomsInfo() {
      const jid = (id) => this._options.roomName + "@conference.stub/" + id;
      const people = this._people.map((p) => ({ id: p.id, jid: jid(p.id), role: p.role, displayName: p.displayName, audioMuted: p.audioMuted, videoMuted: p.videoMuted, isHidden: Boolean(p.isHidden) }));
      if (behaviour.listsSelf && this._joined) {
        people.unshift({ id: this._id, jid: jid(this._id), role: this._role, displayName: this._name });
      }
      return Promise.resolve({ rooms: [{ isMainRoom: true, id: this._options.roomName + "@conference.stub", jid: jid("focus"), participants: people }] });
    }
    dispose() {
      window.__jitsiCalls.push(["dispose"]);
      this._gone = true;
      this._joined = false;
      if (this._frame.parentNode) this._frame.parentNode.removeChild(this._frame);
    }

    // --- the tests' hands on the meeting
    _remoteJoin(id, displayName, more) {
      this._people.push(Object.assign({ id: id, displayName: displayName, role: "participant", audioMuted: false, videoMuted: false }, more || {}));
      this._emit("participantJoined", { id: id, displayName: displayName });
    }
    _remoteLeave(id) { this._people = this._people.filter((p) => p.id !== id); this._emit("participantLeft", { id: id }); }
    _remoteMute(id, muted) {
      const p = this._people.find((q) => q.id === id);
      if (p) { p.audioMuted = muted; this._muted(id, muted); }
    }
    _remoteHand(id, up) { this._emit("raiseHandUpdated", { id: id, handRaised: up ? Date.now() : 0 }); }
    _chat(id, text, isPrivate) {
      const p = this._people.find((q) => q.id === id) || { displayName: "" };
      this._emit("incomingMessage", { from: id, nick: p.displayName, privateMessage: Boolean(isPrivate), message: text, stamp: "2026-11-30T10:42:00.000Z" });
    }
    _moderatorMutesMe() { this._setAudio(true); }
    _becomes(role) { this._role = role; this._emit("participantRoleChanged", { id: this._id, role: role }); }
    _record(on, mode) { this._emit("recordingStatusChanged", { on: on, mode: mode || "file", error: undefined, transcription: Boolean(this._transcribing) }); }
    _transcribe(on) { this._transcribing = on; this._emit("transcribingStatusChanged", { on: on }); }
    // A line of the server's own transcription (spec 2026-12-08), as jitsi-meet's subtitles middleware hands it to its IFrame API:
    // participant {avatarUrl, id, name} copied from the line (the bridge's lines carry an id and no name), and the text under
    // `final`, `stable` or `unstable`. jitsi-meet's API.js sends it as {name, data} and external_api.js emits all but the name, so
    // a listener receives {data: {...}}; the handbook shows the fields at the top instead (chunkShape "flat").
    _line(id, text, kind, messageID, name) {
      const chunk = { messageID: messageID, language: "en", participant: { avatarUrl: "", id: id, name: name || undefined }, [kind || "final"]: text };
      this._emit("transcriptionChunkReceived", behaviour.chunkShape === "flat" ? chunk : { data: chunk });
    }
    _kickMe() {
      this._joined = false;
      this._emit("participantKickedOut", { kicked: { id: this._id, local: true }, kicker: { id: "mod1" } });
      this._emit("videoConferenceLeft", { roomName: this._options.roomName });
    }
    _end() {
      this._joined = false;
      this._error("conference.destroyed", "CONFERENCE", false, "The meeting has been terminated");
      this._emit("videoConferenceLeft", { roomName: this._options.roomName });
    }
    _fatal(name, message) { this._error(name || "connection.droppedError", "CONNECTION", true, message || ""); }
  }
  window.JitsiMeetExternalAPI = JitsiMeetExternalAPI;
})();
"""

# What the stub's iframe loads in the meeting's place: it tells the page above which of the room's devices it was handed.
FRAME_HTML = """<!DOCTYPE html><html><head><meta charset="utf-8"><title>Stub meeting</title></head>
<body style="margin:0;background:#1f2937;color:#fff;font-family:sans-serif"><p id="stub-room">A stand-in for a Jitsi Meet meeting</p>
<script>
const policy = document.featurePolicy || document.permissionsPolicy;
const allows = (name) => (policy && policy.allowsFeature ? policy.allowsFeature(name) : null);
parent.postMessage({ croomStubFrame: { camera: allows("camera"), microphone: allows("microphone"), displayCapture: allows("display-capture"),
                                       href: location.href } }, "*");
</script></body></html>"""


def stub(**behaviour) -> str:
    """STUB_JS with the given behaviours set."""
    return STUB_JS + "".join(f"window.JitsiStub.behaviour.{name} = {json.dumps(value)};" for name, value in behaviour.items())


async def serve_jitsi(context, server: str, script: str = STUB_JS, requests=None) -> None:
    """Route the browser's requests for https://<server>/ to the stand-in: its external_api.js is `script`, and anything else is the
    small page the stub's iframe shows. `requests`, a list, is given every address asked for."""

    async def answer(route):
        url = route.request.url
        if requests is not None:
            requests.append(url)
        if url.split("?")[0].split("#")[0].endswith("/external_api.js"):
            await route.fulfill(status=200, content_type="application/javascript", body=script)
        else:
            await route.fulfill(status=200, content_type="text/html", body=FRAME_HTML)

    await context.route(f"https://{server}/**", answer)
