"""
A stand-in for Microsoft's calling library (@azure/communication-calling 2.0.0), so the room's Teams page and provider can be driven
in the venv's Chromium without it, without an Azure resource and without a Teams meeting (spec 2026-11-29 Teams, section 8). The
tests put STUB_JS where the room keeps the library it downloaded (<data dir>/teams-library/2.0.0/sdk.bundle.js); the room's site
serves it at /static/acs.js as it would serve the real one.

STUB_JS sets window["azure-communication-calling"], as the real library's script does, with the part of 2.0.0's type definitions
(types/communication-calling.d.ts) that the page uses, under the same names and shapes:

- `new CallClient()`; `getDeviceManager()` (a promise) with `askDevicePermission({audio, video})`, `getCameras()`,
  `getMicrophones()`; `createCallAgent(credential, {displayName})` (a promise), which asks `credential.getToken()` at once and
  then again whenever the token it holds has under ten minutes left (the real library asked six times at its start).
- `callAgent.join(locator, {audioOptions: {muted}, videoOptions: {localVideoStreams}})`, which throws as the real library did when it
  was tried offline on 2026-11-30: a link without `context`, or not on Teams, `400/40210` "The provided Teams meeting link is
  invalid."; a `teams.live.com` link `400/40238` "Joining a Teams for life meeting is not supported". `callAgent.dispose()`.
- The call: `state` (`None`, `Connecting`, `InLobby`, `Connected`, `Disconnecting`, `Disconnected`), `callEndReason` `{code,
  subCode, message}`, `isMuted`, `isLocalVideoStarted`, `localVideoStreams`, `remoteParticipants`, `mute()`, `unmute()`,
  `startVideo(stream)`, `stopVideo(stream)`, `hangUp()`, `feature(factory)`, and the events `stateChanged`, `isMutedChanged`,
  `isLocalVideoStartedChanged`, `localVideoStreamsUpdated`, `remoteParticipantsUpdated`, `mutedByOthers`.
- A remote participant: `identifier` (a Teams user's: {microsoftTeamsUserId, rawId}), `displayName`, `isMuted`, `isSpeaking`,
  `state`, `videoStreams` (each {id, mediaStreamType "Video" or "ScreenSharing", isAvailable} with `isAvailableChanged`), and the
  events `isMutedChanged`, `isSpeakingChanged`, `displayNameChanged`, `stateChanged`, `videoStreamsUpdated`.
- `Features.RaiseHand` (raiseHand, lowerHand, getRaisedHands, raisedHandEvent and loweredHandEvent with {identifier, order}),
  `Features.Reaction` (sendReaction({reactionType}) of like, heart, laugh, applause, surprised, and the `reaction` event),
  `Features.Recording` and `Features.Transcription` (isRecordingActive, isTranscriptionActive, isTeamsConsentRequired and their
  change events), `Features.Capabilities` (capabilities {name: {isPresent, reason}}, capabilitiesChanged),
  `Features.DominantSpeakers` (dominantSpeakers.speakersList, dominantSpeakersChanged), `Features.OptimalVideoCount`.
- `new LocalVideoStream(camera)`; `new VideoStreamRenderer(stream)` whose `createView()` gives {target, dispose()}: here a coloured
  element that names the stream, where the real library gives a video element.

The documented end reasons the hands use: 0/4097 ended for everyone by the organizer, 0/5300 removed by another participant,
0/5854 access to the meeting denied (at the lobby), 495/4507 the token not valid, 410/301005 media connectivity lost, 410/3111 the
call could not be set up (what the real library said with nothing reachable).

How the stand-in behaves is set in window.AcsStub.behaviour, by script appended to STUB_JS (stub(...)):

- me: the room's identity (the one the Identity API stand-in creates); its events carry {communicationUserId: me}.
- lobby: the join waits in the lobby until call._admit() or call._deny().
- endOnJoin: {code, subCode, message}: the join ends at once with this reason.
- agentError: {code, subCode, message}: createCallAgent is refused with this error.
- silent: the join stays Connecting and nothing more is said.
- ignore: calls that resolve and change nothing (mute, unmute, startVideo, stopVideo, raiseHand, lowerHand, sendReaction).
- capabilities: {name: false} withholds one; every other is present.
- people: who is in the meeting already ([{id, displayName, isMuted, video, sharing}]).
- noCamera: getCameras answers [].
- forceMuted: the meeting has the room muted whatever it asked.
- consent: the meeting asks for explicit consent to its recording.

window.__acsCalls logs ["client"], ["agent", displayName], ["token", token], ["join", locator, options], and every call the page
makes ("mute", "unmute", "startVideo", "stopVideo", "raiseHand", "lowerHand", ["reaction", type], "hangUp", "disposeAgent", ["view",
streamKey], ["disposeView", streamKey]); window.__acsCall is the call, whose underscore methods are the tests' hands on the meeting.
"""

import json

STUB_JS = r"""
(function () {
  "use strict";
  const calls = (window.__acsCalls = window.__acsCalls || []);
  const log = (...entry) => calls.push(entry);
  window.AcsStub = { behaviour: { me: "8:acs:stub_room", lobby: false, endOnJoin: null, agentError: null, silent: false, ignore: [],
                                  capabilities: {}, people: [], noCamera: false, forceMuted: false, consent: false } };
  const B = () => window.AcsStub.behaviour;
  const REACTIONS = ["like", "heart", "laugh", "surprised", "applause"];
  const CAPABILITIES = ["turnVideoOn", "unmuteMic", "shareScreen", "removeParticipant", "hangUpForEveryOne", "manageLobby",
                        "raiseHand", "muteOthers", "useReactions", "spotlightParticipant"];
  const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

  class Emitter {
    constructor() { this._listeners = {}; }
    on(event, listener) { (this._listeners[event] = this._listeners[event] || []).push(listener); }
    off(event, listener) { this._listeners[event] = (this._listeners[event] || []).filter((l) => l !== listener); }
    _emit(event, data) { for (const listener of (this._listeners[event] || []).slice()) { try { listener(data); } catch (e) { /* as an emitter does */ } } }
  }

  class CallingError extends Error {
    constructor(reason) { super(reason.message || ""); this.name = "CallingCommunicationError"; this.code = reason.code; this.subCode = reason.subCode; }
  }

  function checkLink(link) {
    let url;
    try { url = new URL(link); } catch (e) { throw new CallingError({ code: 400, subCode: 40210, message: "The provided Teams meeting link is invalid." }); }
    const host = url.hostname.toLowerCase();
    if (host === "teams.live.com") throw new CallingError({ code: 400, subCode: 40238, message: "Joining a Teams for life meeting is not supported" });
    const teams = ["teams.microsoft.com", "teams.cloud.microsoft", "gov.teams.microsoft.us", "dod.teams.microsoft.us"].includes(host);
    const classic = /^\/l\/meetup-join\/[^/]+\/[^/]+/.test(url.pathname) && url.searchParams.has("context");
    const short = /^\/meet\/\d+/.test(url.pathname);
    if (!teams || !(classic || short)) throw new CallingError({ code: 400, subCode: 40210, message: "The provided Teams meeting link is invalid." });
  }

  class LocalVideoStream {
    constructor(source) { this.source = source; this.mediaStreamType = "Video"; this._key = "local"; }
    dispose() {}
  }

  let nextStream = 1;
  class RemoteVideoStream extends Emitter {
    constructor(owner, type, available) {
      super(); this.id = nextStream++; this.mediaStreamType = type; this.isAvailable = available; this.isReceiving = available;
      this._key = owner + ":" + type;
    }
    _available(on) { this.isAvailable = on; this.isReceiving = on; this._emit("isAvailableChanged"); }
  }

  class VideoStreamRenderer {
    constructor(stream) { if (!stream) throw new Error("A stream is needed"); this._stream = stream; }
    async createView() {
      const key = this._stream._key || "stream";
      log("view", key);
      const target = document.createElement("div");
      target.className = "acs-stub-video";
      target.dataset.stream = key;
      target.style.cssText = "width:100%;height:100%;background:#2563eb";
      target.textContent = key;
      return { target, scalingMode: "Crop", isMirrored: false, dispose: () => { log("disposeView", key); target.remove(); },
               updateScalingMode: async () => {} };
    }
    dispose() {}
  }

  class RemoteParticipant extends Emitter {
    constructor(person) {
      super();
      this.identifier = { microsoftTeamsUserId: person.id, rawId: "8:orgid:" + person.id };
      this.displayName = person.displayName || "";
      this.isMuted = Boolean(person.isMuted);
      this.isSpeaking = false;
      this.state = "Connected";
      this.videoStreams = [new RemoteVideoStream(person.id, "Video", Boolean(person.video)),
                           new RemoteVideoStream(person.id, "ScreenSharing", Boolean(person.sharing))];
    }
  }

  const sameId = (a, b) => (a && b && (a.rawId || a.communicationUserId || a.microsoftTeamsUserId) === (b.rawId || b.communicationUserId || b.microsoftTeamsUserId));

  class Call extends Emitter {
    constructor(agent, locator, options) {
      super();
      this.id = "stub-call";
      this.kind = "Call";
      this.state = "None";
      this.callEndReason = undefined;
      const audio = (options && options.audioOptions) || {};
      const video = (options && options.videoOptions && options.videoOptions.localVideoStreams) || [];
      this.isMuted = Boolean(audio.muted) || B().forceMuted;
      this.localVideoStreams = video.slice();
      this.isLocalVideoStarted = video.length > 0;
      this.remoteParticipants = (B().people || []).map((p) => new RemoteParticipant(p));
      this._agent = agent;
      this._me = { communicationUserId: B().me };
      this._hands = [];
      this._recording = false;
      this._transcribing = false;
      this._caps = {};
      for (const name of CAPABILITIES) this._caps[name] = { isPresent: B().capabilities[name] !== false, reason: B().capabilities[name] === false ? "RoleRestricted" : "Capable" };
      this._dominant = [];
      this._features = {};
      window.__acsCall = this;
      setTimeout(() => this._start(), 30);
    }
    _set(state) { if (this.state === state) return; this.state = state; this._emit("stateChanged"); }
    _start() {
      if (this.state !== "None") return;
      this._set("Connecting");
      if (B().silent) return;
      if (B().endOnJoin) { setTimeout(() => this._end(B().endOnJoin), 30); return; }
      if (B().lobby) { setTimeout(() => this._set("InLobby"), 30); return; }
      setTimeout(() => this._set("Connected"), 30);
    }
    _end(reason) {
      if (this.state === "Disconnected") return;
      this.callEndReason = { code: reason.code, subCode: reason.subCode, message: reason.message || "" };
      this._set("Disconnecting");
      this._set("Disconnected");
    }
    _ignored(name) { return (B().ignore || []).includes(name); }
    async mute() { log("mute"); await tick(); if (this._ignored("mute") || this.isMuted) return; this.isMuted = true; this._emit("isMutedChanged"); }
    async unmute() {
      log("unmute"); await tick();
      if (!this._caps.unmuteMic.isPresent) throw new CallingError({ code: 403, subCode: 41023, message: "Unmute is not allowed" });
      if (this._ignored("unmute") || !this.isMuted) return;
      this.isMuted = false; this._emit("isMutedChanged");
    }
    async startVideo(stream) {
      log("startVideo"); await tick();
      if (!(stream instanceof LocalVideoStream)) throw new CallingError({ code: 400, subCode: 41025, message: "LocalVideoStream instance is invalid or empty" });
      if (this._ignored("startVideo") || this.isLocalVideoStarted) return;
      this.localVideoStreams = [stream]; this.isLocalVideoStarted = true;
      this._emit("localVideoStreamsUpdated", { added: [stream], removed: [] }); this._emit("isLocalVideoStartedChanged");
    }
    async stopVideo(stream) {
      log("stopVideo"); await tick();
      if (this._ignored("stopVideo") || !this.isLocalVideoStarted) return;
      const removed = this.localVideoStreams; this.localVideoStreams = []; this.isLocalVideoStarted = false;
      this._emit("localVideoStreamsUpdated", { added: [], removed }); this._emit("isLocalVideoStartedChanged");
    }
    async hangUp() { log("hangUp"); await tick(); this._end({ code: 0, subCode: 0, message: "Call ended successfully by local participant." }); }
    feature(factory) {
      const name = factory && factory.name;
      if (!this._features[name]) this._features[name] = this._makeFeature(name);
      return this._features[name];
    }
    _makeFeature(name) {
      const call = this;
      const feature = new Emitter();
      if (name === "RaiseHand") {
        Object.assign(feature, {
          async raiseHand() { log("raiseHand"); await tick(); if (!call._ignored("raiseHand")) call._hand(call._me, true); },
          async lowerHand() { log("lowerHand"); await tick(); if (!call._ignored("lowerHand")) call._hand(call._me, false); },
          getRaisedHands() { return call._hands.slice(); },
        });
      } else if (name === "Reaction") {
        feature.sendReaction = async (message) => {
          log("reaction", message && message.reactionType); await tick();
          if (!message || !REACTIONS.includes(message.reactionType)) throw new CallingError({ code: 400, subCode: 0, message: "Invalid reaction" });
          if (!call._ignored("sendReaction")) feature._emit("reaction", { identifier: call._me, reactionMessage: { reactionType: message.reactionType } });
        };
      } else if (name === "Recording") {
        Object.defineProperty(feature, "isRecordingActive", { get: () => call._recording });
        Object.defineProperty(feature, "isTeamsConsentRequired", { get: () => Boolean(B().consent) });
        feature.recordings = [];
        feature.grantTeamsConsent = async () => { log("grantTeamsConsent"); };
      } else if (name === "Transcription") {
        Object.defineProperty(feature, "isTranscriptionActive", { get: () => call._transcribing });
        Object.defineProperty(feature, "isTeamsConsentRequired", { get: () => false });
      } else if (name === "Capabilities") {
        Object.defineProperty(feature, "capabilities", { get: () => call._caps });
      } else if (name === "DominantSpeakers") {
        Object.defineProperty(feature, "dominantSpeakers", { get: () => ({ speakersList: call._dominant.slice(), timestamp: new Date() }) });
      } else if (name === "OptimalVideoCount") {
        feature.optimalVideoCount = 16;
      }
      return feature;
    }
    _hand(identifier, up) {
      const raise = this.feature(window["azure-communication-calling"].Features.RaiseHand);
      const already = this._hands.find((h) => sameId(h.identifier, identifier));
      if (up && !already) {
        const hand = { identifier, order: this._hands.length + 1 };
        this._hands.push(hand);
        raise._emit("raisedHandEvent", hand);
      } else if (!up && already) {
        this._hands = this._hands.filter((h) => h !== already);
        raise._emit("loweredHandEvent", { identifier, order: already.order });
      }
    }
    _person(id) { return this.remoteParticipants.find((p) => p.identifier.microsoftTeamsUserId === id); }
    // ----- the tests' hands on the meeting
    _admit() { if (this.state === "InLobby") this._set("Connected"); }
    _deny() { this._end({ code: 0, subCode: 5854, message: "Access to Teams meeting denied." }); }
    _remove() { this._end({ code: 0, subCode: 5300, message: "Call ended for this participant as it was removed from the conversation by another participant." }); }
    _endForAll() { this._end({ code: 0, subCode: 4097, message: "Call ended for all users by the meeting organizer." }); }
    _drop() { this._end({ code: 410, subCode: 301005, message: "Participant removed from the call by the Azure Communication Services infrastructure due to loss of media connectivity." }); }
    _tokenRefused() { this._end({ code: 495, subCode: 4507, message: "Call ended as application didn't provide valid Azure Communication Services token." }); }
    _join(person) {
      const participant = new RemoteParticipant(person);
      this.remoteParticipants = this.remoteParticipants.concat([participant]);
      this._emit("remoteParticipantsUpdated", { added: [participant], removed: [] });
    }
    _leave(id) {
      const participant = this._person(id);
      if (!participant) return;
      this.remoteParticipants = this.remoteParticipants.filter((p) => p !== participant);
      this._emit("remoteParticipantsUpdated", { added: [], removed: [participant] });
    }
    _video(id, on) { this._person(id).videoStreams[0]._available(Boolean(on)); }
    _share(id, on) { this._person(id).videoStreams[1]._available(Boolean(on)); }
    _speak(id) {
      const participant = this._person(id);
      this._dominant = participant ? [participant.identifier] : [];
      for (const p of this.remoteParticipants) { const speaking = p === participant; if (p.isSpeaking !== speaking) { p.isSpeaking = speaking; p._emit("isSpeakingChanged"); } }
      this.feature(window["azure-communication-calling"].Features.DominantSpeakers)._emit("dominantSpeakersChanged");
    }
    _mutePerson(id, muted) { const p = this._person(id); p.isMuted = Boolean(muted); p._emit("isMutedChanged"); }
    _handOf(id, up) { this._hand(this._person(id).identifier, up); }
    _muteMe() { if (this.isMuted) return; this.isMuted = true; this._emit("isMutedChanged"); this._emit("mutedByOthers"); }
    _record(on) { this._recording = Boolean(on); this.feature(window["azure-communication-calling"].Features.Recording)._emit("isRecordingActiveChanged"); }
    _transcribe(on) { this._transcribing = Boolean(on); this.feature(window["azure-communication-calling"].Features.Transcription)._emit("isTranscriptionActiveChanged"); }
    _capability(name, present) {
      const old = this._caps[name];
      this._caps[name] = { isPresent: Boolean(present), reason: present ? "Capable" : "RoleRestricted" };
      this.feature(window["azure-communication-calling"].Features.Capabilities)._emit("capabilitiesChanged", { oldValue: { [name]: old }, newValue: { [name]: this._caps[name] }, reason: "RoleUpdated" });
    }
  }

  class CallAgent extends Emitter {
    constructor(credential, options) {
      super();
      this.kind = "CallAgent";
      this.connectionState = "Connected";
      this.calls = [];
      this._credential = credential;
      this.displayName = (options && options.displayName) || "";
      this._timer = setInterval(() => this._check(), 200);
    }
    async _token() {
      const token = await this._credential.getToken();
      log("token", token && token.token);
      this._held = token;
      return token;
    }
    async _check() {
      if (!this._held || this._asking) return;
      if (this._held.expiresOnTimestamp - Date.now() > 10 * 60 * 1000) return;
      this._asking = true;
      try {
        await this._token();
        if (!this._held || this._held.expiresOnTimestamp <= Date.now()) this.calls.forEach((c) => c._tokenRefused());
      } catch (e) {
        this.calls.forEach((c) => c._tokenRefused());
      } finally {
        this._asking = false;
      }
    }
    join(locator, options) {
      log("join", locator, options ? { audioOptions: options.audioOptions, video: Boolean(options.videoOptions && options.videoOptions.localVideoStreams && options.videoOptions.localVideoStreams.length) } : null);
      if (locator && locator.meetingLink !== undefined) checkLink(locator.meetingLink);
      else if (!(locator && locator.meetingId)) throw new CallingError({ code: 400, subCode: 40210, message: "The provided Teams meeting link is invalid." });
      const call = new Call(this, locator, options);
      this.calls.push(call);
      return call;
    }
    async dispose() { log("disposeAgent"); clearInterval(this._timer); this._held = null; }
  }

  class DeviceManager extends Emitter {
    async askDevicePermission(asked) { return { audio: Boolean(asked && asked.audio), video: Boolean(asked && asked.video) }; }
    async getCameras() { return B().noCamera ? [] : [{ id: "stub-camera", name: "Stub camera", deviceType: "UsbCamera" }]; }
    async getMicrophones() { return [{ id: "stub-microphone", name: "Stub microphone", deviceType: "Microphone", isSystemDefault: true }]; }
  }

  class CallClient {
    constructor() {
      log("client");
      if (location.hostname === "127.0.0.1") throw new CallingError({ code: 400, subCode: 0, message: "ACS Web Calling SDK must be used through https, file:, or localhost" });
    }
    async getDeviceManager() { return new DeviceManager(); }
    async createCallAgent(credential, options) {
      log("agent", options && options.displayName);
      if (!credential || typeof credential.getToken !== "function") throw new CallingError({ code: 400, subCode: 0, message: "Invalid credential" });
      if (B().agentError) throw new CallingError(B().agentError);
      const agent = new CallAgent(credential, options);
      await agent._token();
      return agent;
    }
  }

  const Features = {};
  for (const name of ["Recording", "Transcription", "Captions", "RaiseHand", "Reaction", "Spotlight", "Capabilities", "DominantSpeakers",
                      "OptimalVideoCount", "MediaStats", "UserFacingDiagnostics"]) Features[name] = { name };

  window["azure-communication-calling"] = { CallClient, Features, LocalVideoStream, VideoStreamRenderer };
})();
"""


def stub(**behaviour) -> str:
    """STUB_JS with the given behaviours set."""
    return STUB_JS + "".join(f"window.AcsStub.behaviour.{name} = {json.dumps(value)};" for name, value in behaviour.items())
