// The room's page for a Microsoft Teams meeting (spec 2026-11-29 Teams): it loads Microsoft's calling library, which the room downloaded
// at its organization's request and serves itself (/static/acs.js), joins the meeting as an external participant through Azure
// Communication Services, draws the meeting on the TV (the library gives one picture per stream and no layout), and is the bridge
// between the library and the room's agent. Every control is one of the library's calls, and what it did is known from the event that
// follows it: a call that brings no event is a refusal in words.
//
// The agent reaches the bridge as window.croomTeams, and the page tells the agent what happens through window.croomTeamsEvent(state,
// detail): "joining", "lobby", "connected", "state" (the meeting as read(), as JSON), "ended" (the library's callEndReason, as JSON
// {code, subCode, message}: the agent says what it means), "error" (the page's own words: the library missing, no token). Tokens come
// from the agent through window.croomTeamsToken(), which answers {token, expiresOn} as JSON.
(function () {
  "use strict";

  // The page's waits; the join's parameters may name others (`waits`), as the agent's tests do.
  let CONFIRM_MS = 5000;        // how long a call is given to bring its event
  let LEAVE_MS = 4000;          // how long hangUp is given before the page lets go of the call anyway
  let SCRIPT_MS = 20000;        // how long the library's script is given to load
  const STATE_AFTER_MS = 100;   // a burst of events is one reading
  const RENEW_BEFORE_MS = 10 * 60 * 1000;   // a token with less than this left is renewed before it is handed to the library
  const REACTIONS = ["like", "heart", "laugh", "applause", "surprised"];
  const STRIP = 4;              // the people beside the main picture in speaker view
  const GALLERY = 9;            // the most pictures in gallery view

  const status = document.getElementById("croom-status");
  const stage = document.getElementById("croom-stage");
  const main = document.getElementById("croom-main");
  const strip = document.getElementById("croom-strip");
  const selfTile = document.getElementById("croom-self");
  const bridge = { state: "loading", detail: "" };
  window.croomTeams = bridge;

  let sdk = null;
  let params = null;
  let client = null;
  let agent = null;
  let call = null;
  let camera = null;            // the room's camera as a LocalVideoStream, made once
  let token = null;             // {token, expiresOn}
  let tokenDisposed = false;
  let stateTimer = null;
  const view = { layout: "speaker", hideSelf: false };
  const known = { me: "", connected: false };
  const pictures = new Map();   // key -> {renderer, view, element}

  function report(state, detail) {
    bridge.state = state;
    bridge.detail = detail || "";
    if (typeof window.croomTeamsEvent === "function") window.croomTeamsEvent(state, bridge.detail);
  }
  function fail(words) {
    status.hidden = false;
    status.textContent = words;
    report("error", words);
  }
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const bounded = (promise, ms, words) => Promise.race([promise, sleep(ms).then(() => { throw new Error(words); })]);
  const rawId = (identifier) => {
    try { return identifier ? String(window.communicationCommon.getIdentifierRawId(identifier)) : ""; } catch (e) { return ""; }
  };
  function feature(name) {
    if (!call || !sdk.Features || !sdk.Features[name]) return null;
    try { return call.feature(sdk.Features[name]); } catch (e) { return null; }
  }

  // ----- the token the library holds: the agent's, renewed before it runs out

  const credential = {
    async getToken() {
      if (tokenDisposed) throw new Error("The meeting is over");
      if (!token || token.expiresOn - Date.now() < RENEW_BEFORE_MS) {
        if (typeof window.croomTeamsToken !== "function") throw new Error("The room's agent gives no token");
        token = JSON.parse(await window.croomTeamsToken());
      }
      return { token: token.token, expiresOnTimestamp: token.expiresOn };
    },
    dispose() { tokenDisposed = true; },
  };

  // ----- reading the meeting

  function capabilities() {
    const caps = feature("Capabilities");
    const all = caps && caps.capabilities ? caps.capabilities : {};
    const present = (name) => (all[name] && typeof all[name].isPresent === "boolean" ? all[name].isPresent : null);
    return { unmuteMic: present("unmuteMic"), turnVideoOn: present("turnVideoOn"), raiseHand: present("raiseHand"),
             useReactions: present("useReactions") };
  }
  function hands() {
    const raise = feature("RaiseHand");
    let listed = [];
    try { listed = raise ? raise.getRaisedHands() : []; } catch (e) { listed = []; }
    return new Set((listed || []).map((hand) => rawId(hand.identifier)));
  }
  function streamOf(participant, type) {
    return (participant.videoStreams || []).find((s) => s.mediaStreamType === type && s.isAvailable) || null;
  }
  function read() {
    if (!call) return null;
    const up = hands();
    const people = (call.remoteParticipants || []).filter((p) => p.state !== "Disconnected" && p.state !== "InLobby").map((p) => ({
      id: rawId(p.identifier),
      name: String(p.displayName || ""),
      muted: typeof p.isMuted === "boolean" ? p.isMuted : undefined,
      speaking: Boolean(p.isSpeaking),
      video: Boolean(streamOf(p, "Video")),
      sharing: Boolean(streamOf(p, "ScreenSharing")),
      hand: up.has(rawId(p.identifier)),
    }));
    const recording = feature("Recording");
    const transcription = feature("Transcription");
    return {
      me: { id: known.me, muted: Boolean(call.isMuted), videoOn: Boolean(call.isLocalVideoStarted), hand: up.has(known.me) },
      capabilities: capabilities(),
      layout: view.layout,
      hideSelf: view.hideSelf,
      participants: people,
      count: people.length + 1,
      recording: Boolean(recording && recording.isRecordingActive),
      transcribing: Boolean(transcription && transcription.isTranscriptionActive),
      consent: Boolean(recording && recording.isTeamsConsentRequired),
      camera: Boolean(camera),
    };
  }
  function stateSoon() {
    if (!known.connected) return;
    clearTimeout(stateTimer);
    stateTimer = setTimeout(() => {
      draw();
      const reading = read();
      if (reading && known.connected && window.croomTeamsEvent) window.croomTeamsEvent("state", JSON.stringify(reading));
    }, STATE_AFTER_MS);
  }

  // ----- the TV's picture: the page's own layout

  async function pictureFor(key, stream) {
    let picture = pictures.get(key);
    if (picture && picture.stream === stream) return picture.element;
    if (picture) dropPicture(key);
    const element = document.createElement("div");
    element.className = "picture";
    picture = { stream, element, renderer: null, view: null };
    pictures.set(key, picture);
    try {
      picture.renderer = new sdk.VideoStreamRenderer(stream);
      picture.view = await picture.renderer.createView({ scalingMode: key.endsWith(":ScreenSharing") ? "Fit" : "Crop" });
      if (pictures.get(key) === picture) element.appendChild(picture.view.target);
      else picture.view.dispose();
    } catch (e) {
      element.textContent = "";   // a picture that cannot be drawn leaves the person's name
    }
    return element;
  }
  function dropPicture(key) {
    const picture = pictures.get(key);
    if (!picture) return;
    pictures.delete(key);
    try { if (picture.view) picture.view.dispose(); } catch (e) { /* gone already */ }
    try { if (picture.renderer) picture.renderer.dispose(); } catch (e) { /* gone already */ }
  }
  function initials(name) {
    return String(name || "?").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";
  }
  function tileFor(participant, type, wanted) {
    const tile = document.createElement("div");
    tile.className = "tile" + (type === "ScreenSharing" ? " share" : "") + (participant.isSpeaking ? " speaking" : "");
    const stream = streamOf(participant, type);
    if (stream) {
      const key = rawId(participant.identifier) + ":" + type;
      wanted.add(key);
      // (the same element for the same stream at every drawing: it moves into this tile, and the picture is not made again)
      pictureFor(key, stream).then((element) => tile.prepend(element));
    } else {
      const letters = document.createElement("div");
      letters.className = "initials";
      letters.textContent = initials(participant.displayName);
      tile.appendChild(letters);
    }
    const name = document.createElement("span");
    name.className = "name";
    name.textContent = (participant.displayName || "Someone") + (participant.isMuted ? " (muted)" : "") + (type === "ScreenSharing" ? " is sharing" : "");
    tile.appendChild(name);
    return tile;
  }
  function optimal() {
    const ovc = feature("OptimalVideoCount");
    const count = ovc && typeof ovc.optimalVideoCount === "number" ? ovc.optimalVideoCount : GALLERY;
    return Math.max(1, Math.min(GALLERY, count));
  }
  function dominantFirst(people) {
    const speakers = feature("DominantSpeakers");
    const order = speakers && speakers.dominantSpeakers ? (speakers.dominantSpeakers.speakersList || []).map(rawId) : [];
    const rank = (p) => { const i = order.indexOf(rawId(p.identifier)); return i < 0 ? order.length : i; };
    return people.slice().sort((a, b) => rank(a) - rank(b));
  }
  function grid(count) {
    const columns = Math.ceil(Math.sqrt(count));
    main.style.gridTemplateColumns = `repeat(${columns}, 1fr)`;
    main.style.gridTemplateRows = `repeat(${Math.ceil(count / columns)}, 1fr)`;
  }
  function draw() {
    if (!call) return;
    const wanted = new Set();
    const people = dominantFirst((call.remoteParticipants || []).filter((p) => p.state !== "Disconnected" && p.state !== "InLobby"));
    main.replaceChildren();
    strip.replaceChildren();
    const sharer = people.find((p) => streamOf(p, "ScreenSharing"));
    if (sharer) {
      main.appendChild(tileFor(sharer, "ScreenSharing", wanted));
      grid(1);
      people.slice(0, STRIP).forEach((p) => strip.appendChild(tileFor(p, "Video", wanted)));
      stage.classList.toggle("with-strip", people.length > 0);
    } else if (view.layout === "gallery") {
      const shown = people.slice(0, optimal());
      shown.forEach((p) => main.appendChild(tileFor(p, "Video", wanted)));
      grid(Math.max(1, shown.length));
      stage.classList.remove("with-strip");
    } else {
      if (people.length) main.appendChild(tileFor(people[0], "Video", wanted));
      grid(1);
      people.slice(1, 1 + STRIP).forEach((p) => strip.appendChild(tileFor(p, "Video", wanted)));
      stage.classList.toggle("with-strip", people.length > 1);
    }
    // the room's own picture, in a corner, unless it is hidden or the camera is off
    const local = call.isLocalVideoStarted && call.localVideoStreams && call.localVideoStreams[0];
    selfTile.hidden = view.hideSelf || !local;
    if (!selfTile.hidden) {
      wanted.add("self");
      pictureFor("self", local).then((element) => {
        const holder = selfTile.querySelector(".picture");
        if (holder && holder.firstChild !== element) holder.replaceChildren(element);
      });
    }
    for (const key of Array.from(pictures.keys())) if (!wanted.has(key)) dropPicture(key);
  }

  // ----- the controls: each asks the library, and answers from the event that follows

  function until(check, event, target, words) {
    return new Promise((resolve, reject) => {
      if (check()) { resolve(); return; }
      const listener = () => { if (check()) { done(); resolve(); } };
      const timer = setTimeout(() => { done(); if (check()) resolve(); else reject(new Error(words)); }, CONFIRM_MS);
      function done() { clearTimeout(timer); try { target.off(event, listener); } catch (e) { /* gone */ } }
      target.on(event, listener);
    });
  }
  async function attempt(promise, words) {
    try {
      await bounded(Promise.resolve(promise), CONFIRM_MS, words);
    } catch (e) {
      throw new Error(e && e.message && e.message !== words ? `${words}: ${e.message}` : words);
    }
  }
  function need() { if (!call || !known.connected) throw new Error("Not in a meeting"); }

  async function setMuted(muted) {
    need();
    muted = Boolean(muted);
    if (call.isMuted === muted) return muted;
    if (!muted && capabilities().unmuteMic === false) throw new Error("The meeting does not let the room unmute");
    const words = muted ? "Teams did not mute the microphone" : "Teams did not unmute the microphone";
    const said = until(() => call.isMuted === muted, "isMutedChanged", call, words);
    await attempt(muted ? call.mute() : call.unmute(), words);
    await said;
    return muted;
  }

  async function setCamera(on) {
    need();
    on = Boolean(on);
    if (Boolean(call.isLocalVideoStarted) === on) return on;
    if (on && !camera) throw new Error("The room has no camera Teams can use");
    if (on && capabilities().turnVideoOn === false) throw new Error("The meeting does not let the room turn its camera on");
    const words = on ? "Teams did not turn the camera on" : "Teams did not turn the camera off";
    const said = until(() => Boolean(call.isLocalVideoStarted) === on, "isLocalVideoStartedChanged", call, words);
    const stream = on ? camera : (call.localVideoStreams && call.localVideoStreams[0]) || camera;
    await attempt(on ? call.startVideo(stream) : call.stopVideo(stream), words);
    await said;
    stateSoon();
    return on;
  }

  const controls = {
    async raise_hand() {
      const raise = feature("RaiseHand");
      if (!raise) throw new Error("This meeting has no raised hands");
      const up = hands().has(known.me);
      if (!up && capabilities().raiseHand === false) throw new Error("The meeting does not let the room raise its hand");
      const words = up ? "Teams did not lower the hand" : "Teams did not raise the hand";
      const said = until(() => hands().has(known.me) === !up, up ? "loweredHandEvent" : "raisedHandEvent", raise, words);
      await attempt(up ? raise.lowerHand() : raise.raiseHand(), words);
      await said;
    },
    async reactions(value) {
      const type = String(value || "").toLowerCase();
      if (!REACTIONS.includes(type)) throw new Error("Choose one of Teams' reactions");
      if (capabilities().useReactions === false) throw new Error("The meeting does not let the room send reactions");
      const reaction = feature("Reaction");
      if (!reaction) throw new Error("This meeting has no reactions");
      await attempt(reaction.sendReaction({ reactionType: type }), "Teams did not send the reaction");
    },
    async layout(value) {
      if (value !== "gallery" && value !== "speaker") throw new Error("Choose the speaker view or the gallery view");
      view.layout = value;
      draw();
    },
    async hide_self() {
      view.hideSelf = !view.hideSelf;
      draw();
    },
  };

  async function control(name, value) {
    need();
    if (!Object.prototype.hasOwnProperty.call(controls, name)) throw new Error("Not available in a Teams meeting");
    await controls[name](value);
    return read();
  }

  // Leave: hangUp, and the page lets go of the call whether the library confirms in time or not, so the room is never left in a
  // meeting unseen.
  async function leave() {
    if (!call) { close(); return true; }
    let confirmed = true;
    try {
      const gone = until(() => call.state === "Disconnected", "stateChanged", call, "no");
      await bounded(Promise.resolve(call.hangUp()), LEAVE_MS, "no");
      await bounded(gone, LEAVE_MS, "no");
    } catch (e) {
      confirmed = false;
    }
    close();
    return confirmed;
  }

  function close() {
    clearTimeout(stateTimer);
    known.connected = false;
    for (const key of Array.from(pictures.keys())) dropPicture(key);
    main.replaceChildren();
    strip.replaceChildren();
    selfTile.hidden = true;
    const closing = agent;
    call = null;
    agent = null;
    credential.dispose();
    if (closing) {
      try { closing.dispose(); } catch (e) { /* gone already */ }
    }
  }

  Object.assign(bridge, { read: read, setMuted: setMuted, setCamera: setCamera, control: control, leave: leave, close: close });

  // ----- joining

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      const timer = setTimeout(() => reject(new Error("timeout")), SCRIPT_MS);
      script.src = src;
      script.onload = () => { clearTimeout(timer); resolve(); };
      script.onerror = () => { clearTimeout(timer); reject(new Error("failed")); };
      document.head.appendChild(script);
    });
  }

  function watchParticipant(participant) {
    const on = (event) => { try { participant.on(event, stateSoon); } catch (e) { /* an older library */ } };
    ["isMutedChanged", "isSpeakingChanged", "displayNameChanged", "stateChanged"].forEach(on);
    const watchStream = (stream) => { try { stream.on("isAvailableChanged", stateSoon); } catch (e) { /* as above */ } };
    (participant.videoStreams || []).forEach(watchStream);
    try {
      participant.on("videoStreamsUpdated", (e) => { ((e && e.added) || []).forEach(watchStream); stateSoon(); });
    } catch (e) { /* as above */ }
  }

  function listen() {
    call.on("stateChanged", () => {
      const state = call.state;
      if (state === "InLobby") {
        status.textContent = "Waiting for someone in the meeting to let the room in";
        report("lobby", "");
      } else if (state === "Connected" && !known.connected) {
        known.connected = true;
        status.hidden = true;
        draw();
        report("connected", "");
        stateSoon();
      } else if (state === "Disconnected") {
        const reason = call.callEndReason || {};
        known.connected = false;
        const detail = JSON.stringify({ code: reason.code, subCode: reason.subCode, message: String(reason.message || "") });
        close();
        report("ended", detail);
      }
    });
    for (const event of ["isMutedChanged", "isLocalVideoStartedChanged", "localVideoStreamsUpdated", "mutedByOthers"]) {
      try { call.on(event, stateSoon); } catch (e) { /* an older library */ }
    }
    (call.remoteParticipants || []).forEach(watchParticipant);
    call.on("remoteParticipantsUpdated", (e) => { ((e && e.added) || []).forEach(watchParticipant); stateSoon(); });
    const watch = (name, events) => {
      const f = feature(name);
      if (!f) return;
      for (const event of events) { try { f.on(event, stateSoon); } catch (e) { /* as above */ } }
    };
    watch("RaiseHand", ["raisedHandEvent", "loweredHandEvent"]);
    watch("Recording", ["isRecordingActiveChanged"]);
    watch("Transcription", ["isTranscriptionActiveChanged"]);
    watch("Capabilities", ["capabilitiesChanged"]);
    watch("DominantSpeakers", ["dominantSpeakersChanged"]);
    watch("OptimalVideoCount", ["optimalVideoCountChanged"]);
  }

  function refused(e) {
    report("ended", JSON.stringify({ code: e && e.code, subCode: e && e.subCode, message: String((e && e.message) || "") }));
  }

  async function start() {
    const key = location.hash.slice(1);
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { /* the key stays in the address */ }
    try {
      const response = await fetch("/join/" + encodeURIComponent(key), { cache: "no-store" });
      if (!response.ok) throw new Error("no join");
      params = await response.json();
    } catch (e) {
      fail("This page has no meeting to join");
      return;
    }
    const waits = params.waits || {};
    const positive = (value, kept) => (typeof value === "number" && value > 0 ? value : kept);
    CONFIRM_MS = positive(waits.confirmMs, CONFIRM_MS);
    LEAVE_MS = positive(waits.leaveMs, LEAVE_MS);
    SCRIPT_MS = positive(waits.scriptMs, SCRIPT_MS);
    known.me = String(params.me || "");
    if (params.token && params.token.token) token = { token: params.token.token, expiresOn: Number(params.token.expiresOn) };
    view.layout = params.layout === "gallery" ? "gallery" : "speaker";
    try {
      await loadScript("/static/acs.js");
    } catch (e) {
      fail("Microsoft's calling library is not on this room: download it in Settings, Meetings");
      return;
    }
    sdk = window["azure-communication-calling"];
    if (!sdk || typeof sdk.CallClient !== "function") {
      fail("The calling library on this room is not Microsoft's: download it again in Settings, Meetings");
      return;
    }
    report("joining", "");
    try {
      client = new sdk.CallClient();
      const devices = await client.getDeviceManager();
      await devices.askDevicePermission({ audio: true, video: true });
      const cameras = await devices.getCameras();
      camera = cameras && cameras.length ? new sdk.LocalVideoStream(cameras[0]) : null;
      agent = await client.createCallAgent(credential, { displayName: params.displayName });
    } catch (e) {
      refused(e);
      return;
    }
    const options = { audioOptions: { muted: !params.micOn } };
    if (params.cameraOn && camera) options.videoOptions = { localVideoStreams: [camera] };
    try {
      call = agent.join(params.locator, options);
    } catch (e) {
      refused(e);
      close();
      return;
    }
    listen();
  }

  start();
})();
