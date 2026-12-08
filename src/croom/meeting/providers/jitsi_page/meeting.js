// The room's page for a Jitsi Meet meeting (spec 2026-11-29): it loads the IFrame API of the one server this join is for
// (https://<server>/external_api.js), lets it put that server's meeting page in an iframe, and is the bridge between Jitsi's commands
// and events and the room's agent. Nothing of Jitsi's page is found or pressed: every control is one of the API's commands, and what
// it did is known from the event or the read that follows it. A command that brings no confirmation is a refusal in words.
//
// The agent reaches the bridge as window.croomJitsi, and the page tells the agent what happens through window.croomJitsiEvent(state,
// detail): "joining", "password" (Jitsi asks for the meeting's password: detail "wrong" when one was sent and refused), "problem" (an
// error Jitsi reported, as JSON {name, message, type, isFatal}: the agent says what it means), "connected", "state" (the meeting as
// read(), as JSON), "chat" (an incoming message, as JSON), "line" (a final line of the server's own transcription, as JSON, only while
// the agent has asked for them: notesLines), "removed", "left", "error" (the page's own: the script did not load).
(function () {
  "use strict";

  // The page's waits; the join's parameters may name others (`waits`), as the agent's tests do.
  let CONFIRM_MS = 5000;        // how long a command is given to bring its event
  let LEAVE_MS = 4000;          // how long hangup is given before the frame is taken out anyway
  let READ_MS = 4000;           // how long one of the API's functions is given to answer
  let SCRIPT_MS = 20000;        // how long the server is given to send external_api.js
  const STATE_AFTER_MS = 100;   // a burst of events is one reading
  const SETTLE_MS = 1000;       // and one more reading this long after it: Jitsi's reads can lag its own events for a moment
  const AGREE_EVERY_MS = 100;   // how often a read is asked again while it has still to agree with the event that confirmed a command
  // The commands the room uses. One the server's script does not list is not offered at the table (read().commands).
  const COMMANDS = ["toggleAudio", "toggleVideo", "toggleRaiseHand", "setTileView", "sendChatMessage", "password", "hangup",
                    "muteEveryone", "muteRemoteParticipant", "kickParticipant", "displayName"];
  // What the agent says when the call could not be told that the room takes notes (croom.meeting.providers.jitsi reads these words)
  const NAME_NOT_CONFIRMED = "Jitsi did not confirm the room's new name";
  const CHAT_NOT_CONFIRMED = "Jitsi did not confirm the chat message";

  const status = document.getElementById("croom-status");
  const bridge = { state: "loading", detail: "" };
  window.croomJitsi = bridge;

  let api = null;
  let params = null;
  let passwordSent = false;
  let stateTimer = null;
  let settleTimer = null;
  const known = { id: null, name: "", role: null, tile: null, recording: false, transcribing: false, hands: {} };
  let linesAsked = false;   // whether the agent takes the lines of the server's own transcription now (Meeting notes)

  function report(state, detail) {
    bridge.state = state;
    bridge.detail = detail || "";
    if (typeof window.croomJitsiEvent === "function") window.croomJitsiEvent(state, bridge.detail);
  }
  function fail(words) {
    status.hidden = false;
    status.textContent = words;
    report("error", words);
  }
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  // One of the API's functions, bounded in time: its answer, or null when it has none (an older script, a frame that has gone).
  async function ask(name, ...args) {
    if (!api || typeof api[name] !== "function") return null;
    try {
      return await Promise.race([Promise.resolve(api[name](...args)), sleep(READ_MS).then(() => null)]);
    } catch (e) {
      return null;
    }
  }

  function supported() {
    if (!api || typeof api.getSupportedCommands !== "function") return [];
    let listed;
    try { listed = api.getSupportedCommands(); } catch (e) { return []; }
    return Array.isArray(listed) ? COMMANDS.filter((name) => listed.includes(name)) : [];
  }
  function need(name, words) {
    if (!api) throw new Error("Not in a meeting");
    if (!supported().includes(name)) throw new Error(words + ": this Jitsi server's version has no way to");
  }

  // Wait for an event that says what a command did. Rejects in `words` when none comes in CONFIRM_MS.
  function waitFor(event, matches, words, ms) {
    return new Promise((resolve, reject) => {
      const listener = (data) => {
        let matched = false;
        try { matched = matches(data || {}); } catch (e) { matched = false; }
        if (!matched) return;
        done();
        resolve(data);
      };
      const timer = setTimeout(() => { done(); reject(new Error(words)); }, ms || CONFIRM_MS);
      function done() {
        clearTimeout(timer);
        try { api.removeListener(event, listener); } catch (e) { /* the frame has gone */ }
      }
      api.addListener(event, listener);
    });
  }
  // The same for a command that either of two events confirms.
  function waitForAny(waits, words) {
    return Promise.any(waits).catch(() => { throw new Error(words); });
  }

  // ----- reading the meeting

  function mainRoom(info) {
    const rooms = info && Array.isArray(info.rooms) ? info.rooms : [];
    return rooms.find((room) => room && room.isMainRoom) || rooms[0] || null;
  }

  async function read() {
    const [audioMuted, videoMuted, info] = await Promise.all([ask("isAudioMuted"), ask("isVideoMuted"), ask("getRoomsInfo")]);
    const room = mainRoom(info);
    const listed = room && Array.isArray(room.participants) ? room.participants.filter((p) => p && !p.isHidden) : null;
    let people = null;
    if (listed) {
      // Jitsi's roster says nothing of the room's own microphone and camera: the room's row has them from the room's own state
      const own = (p, listedValue, mine) => (p.id === known.id && typeof mine === "boolean" ? mine : typeof listedValue === "boolean" ? listedValue : undefined);
      people = listed.map((p) => {
        const audioOff = own(p, p.audioMuted, audioMuted), videoOff = own(p, p.videoMuted, videoMuted);
        return {
          id: String(p.id),
          name: String(p.displayName || ""),
          me: p.id === known.id,
          host: p.role === "moderator",
          muted: audioOff,
          video: typeof videoOff === "boolean" ? !videoOff : undefined,
          hand: Boolean(known.hands[p.id]),
        };
      });
      const mine = listed.find((p) => p.id === known.id);
      if (mine && mine.role) known.role = mine.role;
      if (!mine && known.id) {
        // (a script that lists the others only: the room is in its own meeting all the same)
        people.unshift({ id: String(known.id), name: known.name, me: true, host: known.role === "moderator",
                         muted: typeof audioMuted === "boolean" ? audioMuted : undefined,
                         video: typeof videoMuted === "boolean" ? !videoMuted : undefined, hand: Boolean(known.hands[known.id]) });
      }
    }
    let count = people ? people.length : null;
    if (count === null && api && typeof api.getNumberOfParticipants === "function") {
      try { count = Number(api.getNumberOfParticipants()) || null; } catch (e) { count = null; }
    }
    return {
      me: {
        id: known.id,
        muted: typeof audioMuted === "boolean" ? audioMuted : null,
        videoOn: typeof videoMuted === "boolean" ? !videoMuted : null,
        hand: Boolean(known.id && known.hands[known.id]),
      },
      role: known.role === "moderator" ? "host" : "participant",
      tile: known.tile,
      participants: people,
      count: count,
      recording: known.recording,
      transcribing: known.transcribing,
      commands: supported(),
    };
  }

  async function sayState() {
    if (!api || bridge.state !== "connected") return;
    const reading = await read();
    if (api && bridge.state === "connected" && window.croomJitsiEvent) window.croomJitsiEvent("state", JSON.stringify(reading));
  }
  function stateSoon() {
    if (bridge.state !== "connected") return;   // before the room is in, and once it is out, there is no meeting to read
    clearTimeout(stateTimer);
    clearTimeout(settleTimer);
    stateTimer = setTimeout(sayState, STATE_AFTER_MS);
    settleTimer = setTimeout(sayState, STATE_AFTER_MS + SETTLE_MS);
  }

  // After the event that confirmed a command, Jitsi's own read may say the old state for a moment (seen against a real server:
  // audioMuteStatusChanged said unmuted while isAudioMuted() still answered true). The control answers once the read agrees, so
  // that the reading taken next cannot put the old state back on the table.
  async function agrees(name, wanted, words) {
    const deadline = Date.now() + CONFIRM_MS;
    for (;;) {
      if ((await ask(name)) === wanted) return;
      if (Date.now() >= deadline) throw new Error(words);
      await sleep(AGREE_EVERY_MS);
    }
  }

  // ----- the controls: each sets what was asked, and answers from what Jitsi said afterwards

  async function setMuted(muted) {
    need("toggleAudio", "Could not change the microphone");
    const now = await ask("isAudioMuted");
    if (now === Boolean(muted)) return now;
    if (!muted && (await ask("isAudioAvailable")) === false) throw new Error("Jitsi has no microphone to use");
    const said = waitFor("audioMuteStatusChanged", (e) => e.muted === Boolean(muted),
                         muted ? "Jitsi did not mute the microphone" : "Jitsi did not unmute the microphone (a moderator may have to allow it)");
    api.executeCommand("toggleAudio");
    await said;
    await agrees("isAudioMuted", Boolean(muted), muted ? "Jitsi did not mute the microphone" : "Jitsi did not unmute the microphone");
    return Boolean(muted);
  }

  async function setCamera(on) {
    need("toggleVideo", "Could not switch the camera");
    const off = await ask("isVideoMuted");
    if (off === !on) return Boolean(on);
    if (on && (await ask("isVideoAvailable")) === false) throw new Error("Jitsi has no camera to use");
    const said = waitFor("videoMuteStatusChanged", (e) => e.muted === !on,
                         on ? "Jitsi did not turn the camera on (a moderator may have to allow it)" : "Jitsi did not turn the camera off");
    api.executeCommand("toggleVideo");
    await said;
    await agrees("isVideoMuted", !on, on ? "Jitsi did not turn the camera on" : "Jitsi did not turn the camera off");
    return Boolean(on);
  }

  function moderator(words) {
    if (known.role !== "moderator") throw new Error(words + ": the room is not a moderator of this meeting");
  }
  function person(value, words) {
    const id = typeof value === "string" || typeof value === "number" ? String(value) : "";
    if (!id || id === String(known.id)) throw new Error(words + ": say which person");
    return id;
  }

  const controls = {
    async raise_hand() {
      need("toggleRaiseHand", "Could not change the hand");
      const up = Boolean(known.hands[known.id]);
      const said = waitFor("raiseHandUpdated", (e) => e.id === known.id && Boolean(e.handRaised) === !up,
                           up ? "Jitsi did not lower the hand" : "Jitsi did not raise the hand");
      api.executeCommand("toggleRaiseHand");
      await said;
    },
    async layout(value) {
      if (value !== "gallery" && value !== "speaker") throw new Error("Choose the speaker view or the gallery view");
      need("setTileView", "Could not change the view");
      const tile = value === "gallery";
      if (known.tile === tile) return;
      const said = waitFor("tileViewChanged", (e) => Boolean(e.enabled) === tile, "Jitsi did not change the view");
      api.executeCommand("setTileView", tile);
      await said;
    },
    async "chat.send"(value) {
      const text = typeof value === "string" ? value.trim() : "";
      if (!text || text.length > 500) throw new Error("A chat message is 1 to 500 characters");
      need("sendChatMessage", "Could not send the message");
      const said = waitFor("outgoingMessage", (e) => e.message === text, "Jitsi did not send the message");
      api.executeCommand("sendChatMessage", text, "");
      await said;
    },
    async "host.mute_all"() {
      moderator("Could not mute everyone");
      need("muteEveryone", "Could not mute everyone");
      api.executeCommand("muteEveryone", "audio");
      await sleep(500);   // Jitsi says each person's mute as it lands (participantMuted); the reading after this has them
    },
    async "host.mute_one"(value) {
      moderator("Could not mute them");
      const id = person(value, "Could not mute them");
      need("muteRemoteParticipant", "Could not mute them");
      // (the handbook names the person `participantId`; a real server, stable-11509, sends `id`: either is the person)
      const said = waitFor("participantMuted", (e) => String(e.participantId !== undefined ? e.participantId : e.id) === id && e.isMuted === true
                           && (e.mediaType || "audio") === "audio", "Jitsi did not mute them");
      api.executeCommand("muteRemoteParticipant", id, "audio");
      await said;
    },
    async "host.remove"(value) {
      moderator("Could not remove them");
      const id = person(value, "Could not remove them");
      need("kickParticipant", "Could not remove them");
      const said = waitForAny([
        waitFor("participantLeft", (e) => String(e.id) === id, "no"),
        waitFor("participantKickedOut", (e) => e.kicked && String(e.kicked.id) === id, "no"),
      ], "Jitsi did not remove them");
      api.executeCommand("kickParticipant", id);
      await said;
    },
  };

  // ----- Meeting notes (spec 2026-11-30 AI in the room, section 3, phase 3): the call is told before a second of sound is kept.
  // The room's name is changed by the IFrame API's displayName command and confirmed by displayNameChange for the room's own id with
  // that name; the chat message is sent to everyone by sendChatMessage and confirmed by outgoingMessage with that text, not private.
  // (Both seen on a self-hosted server, stable-11509-1: the room's own displayNameChange came within milliseconds, and Jitsi keeps
  // the first 50 characters of a name, which the agent's name never passes.)

  // (force: ask even when Jitsi has said this name already: after a change whose event never came, Jitsi may have the new name all
  // the same)
  async function rename(name, words, force) {
    if (known.name === name && !force) return;   // Jitsi has said this name already (displayNameChange): asking again would bring no event
    const said = waitFor("displayNameChange", (e) => String(e.id) === String(known.id)
                         && String(e.displayname !== undefined ? e.displayname : e.displayName) === name, words);
    api.executeCommand("displayName", name);
    await said;
    known.name = name;
  }
  async function say(message, words) {
    const said = waitFor("outgoingMessage", (e) => e.message === message && !e.privateMessage, words);
    api.executeCommand("sendChatMessage", message, "");
    await said;
  }

  // on: the name, then the chat message, each confirmed, or the name goes back (and, when the message may have gone all the same,
  // the chat is told the room has stopped) and the words say which Jitsi did not confirm. Off: the name back and the chat told,
  // each tried whatever the other did.
  async function notesTell(on, name, message, back, stopped) {
    if (!api || bridge.state !== "connected") throw new Error("Not in a meeting");
    if (on) {
      need("displayName", NAME_NOT_CONFIRMED);
      need("sendChatMessage", CHAT_NOT_CONFIRMED);
      let named = false;
      try {
        await rename(String(name), NAME_NOT_CONFIRMED);
        named = true;
        await say(String(message), CHAT_NOT_CONFIRMED);
      } catch (e) {
        if (named && stopped) { try { await say(String(stopped), "no"); } catch (ignored) { /* said in the words below */ } }
        try { await rename(String(back), "no", true); } catch (ignored) { /* the agent says the name may not be back */ }
        throw e;
      }
      return true;
    }
    const failed = [];
    try { await rename(String(name), "Jitsi did not confirm the room's name back"); } catch (e) { failed.push(e.message); }
    try { await say(String(message), "Jitsi did not confirm the chat message that the room stopped"); } catch (e) { failed.push(e.message); }
    if (failed.length) throw new Error(failed.join("; "));
    return true;
  }

  // ----- Meeting notes from the Jitsi server's own transcription (spec 2026-12-08): the agent asks for the server's lines while
  // it takes notes of them, and only then does the page forward any. A line goes only when it is final, as {messageID, id,
  // language, final}: the id is the endpoint whose microphone it came from, which the agent names from the roster.
  function notesLines(on) {
    if (on && (!api || bridge.state !== "connected")) throw new Error("Not in a meeting");
    linesAsked = Boolean(on);
    return linesAsked;
  }
  function takeLine(e) {
    if (!linesAsked) return;
    // (jitsi-meet's API.js sends the line as {name, data} and its external_api.js emits all but the name, so the fields are under
    // `data`; the handbook shows them at the top: either is taken)
    const chunk = e.data && typeof e.data === "object" ? e.data : e;
    const text = typeof chunk.final === "string" ? chunk.final.trim() : "";
    if (!text) return;
    const who = chunk.participant && typeof chunk.participant === "object" ? chunk.participant : {};
    window.croomJitsiEvent && window.croomJitsiEvent("line", JSON.stringify({
      messageID: String(chunk.messageID || ""), id: String(who.id || ""), language: String(chunk.language || ""), final: text }));
  }

  async function control(name, value) {
    if (!api) throw new Error("Not in a meeting");
    if (!Object.prototype.hasOwnProperty.call(controls, name)) throw new Error("Not available in a Jitsi meeting");
    await controls[name](value);
    return read();
  }

  // Leave: hangup, and the frame is taken out whether Jitsi confirms in time or not, so the room is never left in a meeting unseen.
  async function leave() {
    if (!api) return true;
    const leaving = api;
    let confirmed = true;
    try {
      const said = waitForAny([waitFor("videoConferenceLeft", () => true, "no", LEAVE_MS), waitFor("readyToClose", () => true, "no", LEAVE_MS)], "no");
      leaving.executeCommand("hangup");
      await said;
    } catch (e) {
      confirmed = false;
    }
    close();
    return confirmed;
  }

  function close() {
    clearTimeout(stateTimer);
    clearTimeout(settleTimer);
    linesAsked = false;
    const closing = api;
    api = null;
    if (closing) {
      try { closing.dispose(); } catch (e) { /* the frame has gone already */ }
    }
  }

  Object.assign(bridge, { read: read, setMuted: setMuted, setCamera: setCamera, control: control, leave: leave, close: close,
                          supported: supported, notesTell: notesTell, notesLines: notesLines });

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

  function listen() {
    const on = (event, handler) => api.addListener(event, (data) => { try { handler(data || {}); } catch (e) { /* one event must not stop the rest */ } });
    on("videoConferenceJoined", (e) => {
      known.id = e.id;
      known.name = String(e.displayName || params.displayName || "");
      status.hidden = true;
      report("connected", "");
    });
    on("passwordRequired", () => {
      if (params.password && !passwordSent) {
        passwordSent = true;
        api.executeCommand("password", params.password);
        return;
      }
      report("password", passwordSent ? "wrong" : "");
    });
    on("errorOccurred", (e) => {
      // (the event carries the error itself, or the error under `error`, by the script's version)
      const error = e.error && typeof e.error === "object" ? e.error : e;
      window.croomJitsiEvent && window.croomJitsiEvent("problem", JSON.stringify({
        name: String(error.name || ""), message: String(error.message || ""), type: String(error.type || ""), isFatal: Boolean(error.isFatal) }));
    });
    on("participantKickedOut", (e) => {
      if (e.kicked && (e.kicked.local || e.kicked.id === known.id)) report("removed", "");
      else stateSoon();
    });
    on("videoConferenceLeft", () => { if (bridge.state !== "removed") report("left", ""); });
    on("readyToClose", () => { if (bridge.state !== "removed" && bridge.state !== "left") report("left", ""); });
    on("audioMuteStatusChanged", stateSoon);
    on("videoMuteStatusChanged", stateSoon);
    on("raiseHandUpdated", (e) => { if (e.id) known.hands[e.id] = Boolean(e.handRaised); stateSoon(); });
    on("tileViewChanged", (e) => { known.tile = Boolean(e.enabled); stateSoon(); });
    // (the event is the room's own role; before the room is in, it has no id to compare with yet)
    on("participantRoleChanged", (e) => { if (!known.id || !e.id || e.id === known.id) known.role = e.role; stateSoon(); });
    on("recordingStatusChanged", (e) => {
      known.recording = Boolean(e.on);
      if (typeof e.transcription === "boolean") known.transcribing = e.transcription;
      stateSoon();
    });
    on("transcribingStatusChanged", (e) => { known.transcribing = Boolean(e.on); stateSoon(); });
    on("transcriptionChunkReceived", takeLine);
    for (const event of ["participantJoined", "participantLeft", "participantMuted", "displayNameChange"]) on(event, stateSoon);
    on("participantLeft", (e) => { delete known.hands[e.id]; });
    // The room's own name as Jitsi has it (Meeting notes change it while they are taken)
    on("displayNameChange", (e) => { if (known.id && String(e.id) === String(known.id)) known.name = String(e.displayname !== undefined ? e.displayname : e.displayName || ""); });
    on("incomingMessage", (e) => {
      window.croomJitsiEvent && window.croomJitsiEvent("chat", JSON.stringify({
        from: String(e.nick || ""), text: String(e.message || ""), at: String(e.stamp || ""), private: Boolean(e.privateMessage) }));
    });
  }

  async function start() {
    const token = location.hash.slice(1);
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { /* the token stays in the address */ }
    try {
      const response = await fetch("/join/" + encodeURIComponent(token), { cache: "no-store" });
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
    READ_MS = positive(waits.readMs, READ_MS);
    SCRIPT_MS = positive(waits.scriptMs, SCRIPT_MS);
    status.textContent = "Connecting to Jitsi Meet on " + params.domain;
    try {
      await loadScript("https://" + params.domain + "/external_api.js");
    } catch (e) {
      fail("Could not load Jitsi Meet from " + params.domain + ": check the server's name in Settings, and that the room can reach it");
      return;
    }
    if (typeof window.JitsiMeetExternalAPI !== "function") {
      fail("The server " + params.domain + " did not answer as a Jitsi Meet server does (no external_api.js)");
      return;
    }
    const options = {
      roomName: params.roomName,
      parentNode: document.getElementById("croom-meeting"),
      width: "100%",
      height: "100%",
      userInfo: { displayName: params.displayName },
      configOverwrite: {
        startWithAudioMuted: !params.micOn,
        startWithVideoMuted: !params.cameraOn,
        prejoinConfig: { enabled: false },       // nobody is at the TV to press Join meeting
        lobby: { autoKnock: true },              // a lobby is knocked at with the room's name
        disableThirdPartyRequests: true,
      },
    };
    if (params.jwt) options.jwt = params.jwt;
    try {
      api = new window.JitsiMeetExternalAPI(params.domain, options);
    } catch (e) {
      fail("Jitsi Meet on " + params.domain + " could not start the meeting: " + (e && e.message ? e.message : "its script failed"));
      return;
    }
    listen();
    report("joining", "");
  }

  start();
})();
