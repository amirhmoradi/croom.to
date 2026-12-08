// Meeting notes at the table (spec 2026-11-30 AI in the room, section 9, phase 2): Take notes on the idle card, for a meeting held in
// the room with no call, in a room whose Meeting notes is on (the status has a `notes` block then, and none otherwise). The card says
// where the sound and the words go and how long the notes are kept, and asks the person to tell everyone, before Start taking notes.
// While the room listens the tile is red with its badge, the card has Pause and the two Stops (anyone, no PIN), and the room's table
// screen, opened over HTTPS, has the code to the notes page: /api/notes gives it to that screen and to no other.
//
// Phase 3: in a Jitsi Meet call on a server the organization runs, Take notes is in the meeting screen's top bar, beside Magnify, and
// opens the same card, which says the room also listens to the people on the call and will tell them, in its name and in the chat,
// before it records. /api/notes says whether the call allows notes (its `call`): the status keeps saying only on and paused, so in a
// call the card's answer is asked every few seconds while the room offers notes. The card's Back goes to the screen that opened it.
//
// Phase 4: with Mail the notes to the organizer on in Settings, the ready card has a tick, off each time it opens, to mail the notes
// also to the organizer of the booking under way. /api/notes names the organizer only to the room's table screen over HTTPS; every
// other screen reads "the booking's organizer". After the notes are written, the card says whether the mail went.
//
// 2026-12-08 (spec notes to your tools): with a destination chosen in Settings, the ready card has a second tick, off each time it
// opens, naming it in the administrator's words and by its host in the room's ("on this network", "outside this network"). The name
// and the host are no one's personal data: every screen shows them. After the notes are written, the card says whether they went.
(function () {
  "use strict";

  const P = window.croomPage;
  const I18N = window.croomI18n;
  const T = I18N.T, TN = I18N.TN;
  const el = P.el;
  const POLL_MS = 2000;
  const CALL_POLL_MS = 5000;   // in a call, how often the card's answer is asked for the top bar's button
  const QUIET = 4;   // the QR code's quiet zone, in modules
  const fmtTime = (d) => (!I18N.english ? I18N.time(d) : d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }).replace(/\s+(?=[AP]M$)/, " "));

  let card = null;         // what /api/notes last answered
  let message = "";        // a refusal, in words, until the next action
  let busy = false;
  let askThrow = 0;        // when Stop and throw away had its first tap
  let wasOn = false;       // whether the last status said notes were on: a join that stops them is said on the meeting screen
  let poll = null;
  let callPoll = null;     // in a call: the card's answer, for the top bar's button
  let drawnKey = null;
  let codeKey = null;
  let mailTicked = false;  // the tick to mail the notes to the organizer: off each time the card opens
  let sendTicked = false;  // the tick to send the notes to the destination Settings names: off each time the card opens

  const notesOf = (s) => (s && s.notes) || null;
  const NO_NOTES = {
    no_words: T("notes.none.no_words", "No words were heard in the recording, so there are no notes."),
    speech_failed: T("notes.none.speech_failed", "The speech service could not turn the recording into words within an hour. The recording was deleted."),
    model_failed: T("notes.none.model_failed", "The language model could not write the notes within an hour. The recording was deleted."),
    read_part: T("notes.none.read_part", "The model read only the first part of the meeting: its context length must be raised."),
    too_long: T("notes.none.too_long", "The meeting's words are longer than the model's context: its context length must be raised."),
    declined: T("notes.none.declined", "The model declined to write the notes."),
    cut_short: T("notes.none.cut_short", "The model's notes stopped at its length limit, before their end."),
    error: T("notes.none.error", "The room had a problem of its own: its log says what."),
  };
  const WHY = {
    call: T("notes.why.call", "Notes stopped when the room joined a call."),
    limit: T("notes.why.limit", "Notes stopped after three hours, the longest a room takes notes."),
    microphone: T("notes.why.microphone", "Notes stopped because the microphone stopped recording."),
    memory: T("notes.why.memory", "Notes stopped because the memory the recording is kept in was nearly full."),
    laptop: T("notes.why.laptop", "Notes stopped when the camera, microphone and speaker went to the laptop."),
    left: T("notes.why.left", "Notes stopped when the room left the call."),
    ended: T("notes.why.ended", "Notes stopped when the call ended, or the room was taken out of it."),
    speaker: T("notes.why.speaker", "Notes stopped because the recording of the call stopped."),
    settings: T("notes.why.settings", "Notes stopped because the call's server is no longer one the room may take notes of."),
    untranscribed: T("notes.why.untranscribed", "Notes stopped when the Jitsi server stopped transcribing the call."),
  };
  // Spec 2026-12-08 (notes from Jitsi's transcription): no line came from the server's transcription in three minutes
  const noLines = (outcome) => (outcome && outcome.code === "no_lines"
    ? T("notes.why.no_lines", "No words came from {host}'s transcription in 3 minutes, so the room stopped. The server may not be sending its lines to the people in the call.", { host: outcome.server || "" })
    : "");

  // Why a mail did not go, in a few plain sentences (croom.notes.mail's codes, grouped)
  function mailWhy(code) {
    switch (code) {
      case "unreachable": case "dropped": case "temporary": case "relay_not_found":
        return T("notes.mail_why.reach", "The relay could not be reached, or asked the room to try again later.");
      case "no_starttls": case "certificate": case "tls":
        return T("notes.mail_why.tls", "The relay could not be reached over an encrypted connection the room could verify, so nothing was sent.");
      case "login_refused": case "no_password": case "no_auth":
        return T("notes.mail_why.login", "The relay refused the room's sign-in: check its user name and password in Settings.");
      case "recipient_refused": return T("notes.mail_why.recipient", "The relay refused the organizer's address.");
      case "sender_refused": case "refused": return T("notes.mail_why.refused", "The relay refused the mail.");
      case "relay_outside": case "relay_clear": return T("notes.mail_why.outside", "The relay is outside this network, and Settings do not allow it to be reached this way.");
      default: return T("notes.mail_why.error", "The room had a problem of its own: its log says what.");
    }
  }

  // 2026-12-08: why the notes did not reach their destination (croom.notes.destination's codes, grouped)
  function sendWhy(code) {
    switch (code) {
      case "unreachable": case "dropped": case "temporary": case "send_not_found":
        return T("notes.send_why.reach", "The destination could not be reached, or asked the room to try again later.");
      case "certificate": case "tls":
        return T("notes.send_why.tls", "The destination could not be reached over an encrypted connection the room could verify, so nothing was sent.");
      case "secret_refused": case "no_secret": case "send_no_secret":
        return T("notes.send_why.secret", "The destination refused the room's password or secret, or the room has none: check it in Settings.");
      case "no_folder": return T("notes.send_why.folder", "The folder does not exist: make it, or check the address in Settings.");
      case "no_room": case "too_large": return T("notes.send_why.full", "The destination has no room left, or the notes are too large for it.");
      case "gone": return T("notes.send_why.gone", "The destination says this webhook is gone.");
      case "names_taken": return T("notes.send_why.names", "Every name the room tried is taken in the folder.");
      case "send_outside": case "send_clear": return T("notes.send_why.outside", "The destination is outside this network, and Settings do not allow it to be reached this way.");
      case "answer": return T("notes.send_why.answer", "The destination answered in a way the room does not send to.");
      default: return T("notes.mail_why.error", "The room had a problem of its own: its log says what.");
    }
  }

  function refusal(code, host, words) {
    switch (code) {
      case "send_off": return T("notes.send_off", "Sending the notes elsewhere is not set up in Settings.");
      case "send_no_secret": case "send_outside": case "send_clear": case "send_not_found": return sendWhy(code);
      case "mail_no_organizer": return T("notes.mail_no_organizer", "No booking under way names an organizer, so the notes cannot be mailed.");
      case "mail_off": return T("notes.mail_off", "Mailing the notes is not set up in Settings.");
      case "mail_relay_outside": case "mail_relay_clear": case "mail_relay_not_found": return mailWhy(code.slice(5));
      case "outside": return T("notes.refused.outside", "{host} is outside this network: switch on Allow services outside this network in Settings to use it.", { host: host });
      case "not_https": return T("notes.refused.not_https", "{host} is outside this network, so its address must start with https:\/\/.", { host: host });
      case "not_found": return T("notes.refused.not_found", "{host} cannot be found on the network: check the address in Settings.", { host: host });
      case "no_key": return T("notes.refused.no_key", "A service needs a key: save it in Settings.");
      case "memory": return T("notes.refused.memory", "The room cannot record: it has no folder in memory to record into, and it never records onto the card.");
      case "address": return T("notes.refused.address", "A service's address or kind is not right: check it in Settings.");
      case "table": return T("notes.only_table", "Notes are started at the room's table screen, opened over HTTPS: the code to read them is shown there and nowhere else.");
      case "call": return T("notes.refused.call_platform", "No notes in this call: a room takes notes only in a call on a Jitsi Meet server your organization runs.");
      case "call_server": return host ? T("notes.refused.call_server", "{host} is not one of the Jitsi Meet servers your organization runs, as Settings names them: no notes in this call.", { host: host })
        : T("notes.refused.call_unknown", "The room cannot tell which server this call is on: no notes in it.");
      case "call_joining": return T("notes.refused.call_joining", "Notes of a call start once the room is in it.");
      case "not_told_name": return T("notes.refused.not_told_name", "The call could not be told, so nothing was recorded: Jitsi did not confirm the room's new name.");
      case "not_told_chat": return T("notes.refused.not_told_chat", "The call could not be told, so nothing was recorded: Jitsi did not confirm the chat message.");
      case "way_changed": return T("notes.refused.way_changed", "How the room would take these notes changed since the card opened, so nothing started: read the card again.");
      case "not_told_page": return T("notes.refused.not_told_page", "The call could not be told, so nothing was recorded: the meeting's page did not answer.");
      default: return words || "";
    }
  }

  const where = (role) => (card.outside[role] ? T("notes.outside", "{host}, outside this network", { host: card.hosts[role] })
    : T("notes.on_network", "{host}, on this network", { host: card.hosts[role] }));

  // The tile: Take notes, then red with its badge while the room listens
  P.addIdleActions((s) => {
    const n = notesOf(s);
    if (!n) return [];
    return [{ id: "notes", label: n.on ? T("notes.notes", "Notes") : T("notes.take_notes", "Take notes"), className: n.on ? "off" : "quiet",
              badge: n.on ? (n.paused ? T("notes.badge_paused", "Notes paused") : T("notes.badge_on", "Taking notes")) : "",
              icon: n.on ? "record" : "mic", onClick: openNotes }];
  });

  const ofCall = () => Boolean(card && card.call && (card.state === "listening" || card.state === "paused"));
  const home = () => P.setView(P.mode() === "meeting" ? "meeting" : "idle");   // the screen the card was opened from

  P.onRender((s) => {
    const on = Boolean(notesOf(s) && notesOf(s).on);
    if (wasOn && !on && P.mode() === "meeting" && !ofCall()) {   // notes of the meeting in the room, stopped by the join
      P.model.error = WHY.call + I18N.gap + T("notes.being_written", "The notes are being written.");
      P.model.errorOn = "meeting";
    }
    wasOn = on;
    if (!notesOf(s) && P.view() === "notes") home();   // Meeting notes switched off in Settings
    // In a call, the card's answer is asked every few seconds, for the top bar's button (the status says only on and paused)
    const asking = P.mode() === "meeting" && Boolean(notesOf(s)) && P.view() !== "notes";
    if (asking && !callPoll) { refresh(); callPoll = setInterval(refresh, CALL_POLL_MS); }
    else if (!asking && callPoll) { clearInterval(callPoll); callPoll = null; }
    if (P.mode() !== "meeting" && card && card.call) card = null;   // the call's answer is not the idle card's
    topButton();
  });

  // The top bar's Take notes, in a call that allows notes: red while the room takes notes of it
  function topButton() {
    const b = el("open-notes");
    const s = P.model.status, n = notesOf(s);
    const allowed = Boolean(card && card.call && card.call.allowed);
    b.hidden = P.model.offline || P.mode() !== "meeting" || !n || !(n.on || allowed);
    if (b.hidden) return;
    const words = !n.on ? T("notes.take_notes", "Take notes") : n.paused ? T("notes.badge_paused", "Notes paused") : T("notes.badge_on", "Taking notes");
    P.labelWithIcon(b, words, n.on ? "record" : "mic");
    b.setAttribute("aria-label", words);
    b.classList.toggle("notes-on", Boolean(n.on));
  }

  P.onViewChange((name) => {
    clearInterval(poll);
    poll = null;
    if (name !== "notes") { message = ""; askThrow = 0; return; }
    refresh();
    poll = setInterval(refresh, POLL_MS);
  });

  function openNotes() {
    message = "";
    mailTicked = false;
    el("notes-mail-tick").checked = false;
    sendTicked = false;
    el("notes-send-tick").checked = false;
    P.setView("notes");
  }

  async function refresh() {
    try {
      const response = await fetch("/api/notes", { cache: "no-store" });
      if (response.ok) card = await response.json();
    } catch (e) {
      // keep the last card: the status poll says when the room cannot be reached
    }
    draw();
    topButton();
  }

  async function send(path, body) {
    if (busy) return;
    busy = true;
    message = "";
    draw();
    try {
      const response = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) });
      let answer = {};
      try { answer = await response.json(); } catch (e) { answer = {}; }
      if (response.ok) card = answer;
      else message = refusal(answer.code, answer.host, answer.error) || T("common.request_failed", "Request failed ({status})", { status: String(response.status) });
      if (answer.code === "way_changed") { busy = false; await refresh(); }   // the card shows the way the room would take now
    } catch (e) {
      message = T("room.cant_reach", "Can't reach the room");
    }
    busy = false;
    draw();
    topButton();
    P.refreshStatus();
  }

  function drawCode(code) {
    const figure = el("notes-code");
    const rows = code && code.qr;
    const ok = Array.isArray(rows) && rows.length > 0 && rows.every((row) => typeof row === "string" && row.length === rows.length);
    figure.hidden = !code;
    el("notes-link").textContent = code ? code.link : "";
    const key = ok ? rows.join("") : "";
    if (key === codeKey) return;
    codeKey = key;
    const canvas = el("notes-qr");
    canvas.hidden = !ok;
    if (!ok) return;
    const scale = 6;
    canvas.width = canvas.height = (rows.length + 2 * QUIET) * scale;
    const pen = canvas.getContext("2d");
    pen.fillStyle = "#fff";
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.fillStyle = "#000";
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) if (row[x] === "1") pen.fillRect((x + QUIET) * scale, (y + QUIET) * scale, scale, scale);
    });
  }

  function lines(items) {
    el("notes-lines").replaceChildren(...items.filter(Boolean).map((item) => {
      const li = document.createElement("li");
      li.textContent = typeof item === "string" ? item : item.text;
      if (item.strong) li.className = "strong";
      return li;
    }));
  }

  // The tick, and the lines under it, on the ready card (phase 4)
  function drawMail(c) {
    const label = el("notes-mail");
    const m = c && c.state === "ready" ? c.mail : null;
    label.hidden = !(m && m.offered);
    if (label.hidden) { mailTicked = false; return; }
    const tick = m.organizer
      ? T("notes.mail_tick", "Also mail the notes to the organizer ({organizer}) through {relay}", { organizer: m.organizer, relay: m.relay })
      : T("notes.mail_tick_hidden", "Also mail the notes to the booking's organizer through {relay}", { relay: m.relay });
    const words = el("notes-mail-words");
    words.replaceChildren(document.createTextNode(tick));
    const under = document.createElement("small");
    under.textContent = T("notes.mail_copy", "A mail is a copy the room cannot delete.")
      + (m.clear ? I18N.gap + T("notes.mail_clear", "The notes then cross this network in the clear on their way to the relay.") : "");
    words.append(under);
    el("notes-mail-tick").checked = mailTicked;
  }

  // The second tick, and the lines under it, on the ready card (2026-12-08)
  function drawSend(c) {
    const label = el("notes-send");
    const d = c && c.state === "ready" ? c.send : null;
    label.hidden = !(d && d.offered);
    if (label.hidden) { sendTicked = false; return; }
    const tick = d.on_network === false
      ? T("notes.send_tick_outside", "Also send the notes to {name} ({host}, outside this network)", { name: d.name, host: d.host })
      : T("notes.send_tick", "Also send the notes to {name} ({host}, on this network)", { name: d.name, host: d.host });
    const words = el("notes-send-words");
    words.replaceChildren(document.createTextNode(tick));
    const under = document.createElement("small");
    under.textContent = T("notes.send_copy", "A copy there is kept by {host}, and the room cannot delete it.", { host: d.host })
      + (d.clear ? I18N.gap + T("notes.send_clear", "The notes then cross this network in the clear.") : "");
    words.append(under);
    el("notes-send-tick").checked = sendTicked;
  }

  // What the card says of the destination while the notes are taken and written, and after
  function sendLines(c) {
    const d = c.send;
    if (c.state === "ready") return d && !d.offered && d.refused ? [sendWhy(d.refused.code)] : [];
    if (d && d.asked) return [T("notes.send_asked", "The notes will also be sent to {name}.", { name: d.name })];
    const sent = c.outcome && c.outcome.send;
    if (!sent) return [];
    const places = { name: sent.name, host: sent.host };
    if (sent.state === "sending") return [T("notes.send_sending", "Sending the notes to {name} ({host}).", places)];
    if (sent.state === "sent") return [T("notes.send_sent", "The notes were sent to {name} ({host}).", places)];
    return [T("notes.send_failed", "The notes could not be sent to {name} ({host}).", places), sendWhy(sent.code)];
  }

  // What the card says of the mail while the notes are taken and written, and after
  function mailLines(c) {
    const m = c.mail;
    if (c.state === "ready") {
      if (!m || m.offered) return [];
      if (m.refused) return [mailWhy(m.refused.code)];
      return m.why === "no_organizer" ? [T("notes.mail_no_organizer", "No booking under way names an organizer, so the notes cannot be mailed.")] : [];
    }
    if (m && m.asked) {
      return [m.organizer ? T("notes.mail_asked", "The notes will also be mailed to the organizer ({organizer}) through {relay}.", { organizer: m.organizer, relay: m.relay })
        : T("notes.mail_asked_hidden", "The notes will also be mailed to the booking's organizer.")];
    }
    const sent = c.outcome && c.outcome.mail;
    if (!sent) return [];
    if (sent.state === "sending") return [T("notes.mail_sending", "Mailing the notes to the booking's organizer through {host}.", { host: sent.host })];
    if (sent.state === "sent") return [T("notes.mail_sent", "The notes were mailed to the booking's organizer through {host}.", { host: sent.host })];
    return [T("notes.mail_failed", "The notes could not be mailed to the booking's organizer through {host}.", { host: sent.host }), mailWhy(sent.code)];
  }

  const done = () => ({ id: "notes-done", label: T("notes.done", "Done"), className: "quiet", icon: "check", onClick: home });

  function draw() {
    if (P.view() !== "notes") return;
    const c = card;
    let specs = [];
    let code = null;
    let reason = "";   // why the card cannot do more, said under it (a refusal of the last action, in `message`, comes first)
    if (!c || !c.offered) {
      el("notes-kicker").textContent = T("notes.take_notes", "Take notes");
      el("notes-headline").textContent = c ? T("notes.off", "Meeting notes is off in this room") : T("common.connecting", "Connecting");
      lines([]);
      specs = [done()];
    } else if (c.state === "ready") {
      el("notes-kicker").textContent = T("notes.take_notes", "Take notes");
      el("notes-headline").textContent = T("notes.ready_title", "Take notes of this meeting");
      const thrown = c.outcome && c.outcome.code === "thrown";
      const call = c.call && c.call.allowed ? c.call : null;
      const fromServer = Boolean(call && call.way === "lines");   // the words from the Jitsi server's own transcription (spec 2026-12-08)
      lines([thrown ? T("notes.thrown", "The recording was thrown away, and no notes were written.") : noLines(c.outcome),
        fromServer ? T("notes.listen_lines", "The words come from {host}'s own transcription, which is running in this call: the room records nothing.", { host: call.server })
          : call ? T("notes.listen_call", "The room will listen to this meeting: to the people here and to the people on the call.")
          : T("notes.listen", "The room will listen to this meeting: to the people here."),
        fromServer ? T("notes.lines_where", "Where that server sends the sound is set on the server; the room cannot see it.") : "",
        call ? T("notes.tell_call", "First its name in the call becomes “{name}”, and it writes in the chat that it is taking notes.", { name: call.name }) : "",
        fromServer ? "" : T("notes.sound_to", "The sound goes to {where}.", { where: where("speech") }),
        T("notes.words_to", "The words go to {where}.", { where: where("text") }),
        TN("notes.kept", c.keep_hours, "The notes are kept {n} hour for whoever scans the code.", "The notes are kept {n} hours for whoever scans the code."),
        c.keep_words ? "" : T("notes.notes_alone", "The words they are written from are not kept."),
        ...mailLines(c),
        ...sendLines(c),
        { text: T("notes.tell_everyone", "Tell everyone before you start."), strong: true }]);
      const why = c.refused ? refusal(c.refused.code, c.refused.host, c.refused.words)
        : !c.can_start ? (c.screen && c.screen.table ? T("notes.only_https", "Notes are started at a table screen that opens the room page over HTTPS, so that the code to read them never crosses the network in the clear.")
          : refusal("table")) : "";
      reason = why;
      specs = [{ id: "notes-start", label: T("notes.start", "Start taking notes"), className: "primary", icon: "record", disabled: busy || !c.can_start,
                 // (the way the card showed goes with the tap: the room refuses with way_changed when it no longer holds, spec 2026-12-08)
                 onClick: () => send("/api/notes/start", Object.assign({ mail: Boolean(c.mail && c.mail.offered && mailTicked),
                                                                         send: Boolean(c.send && c.send.offered && sendTicked) },
                                                                       call ? { way: call.way } : {})) },
               { id: "notes-cancel", label: T("common.cancel", "Cancel"), className: "quiet", icon: "x-circle", onClick: home }];
    } else if (c.state === "listening" || c.state === "paused") {
      const paused = c.state === "paused";
      const fromServer = Boolean(c.call && c.call.way === "lines");
      el("notes-kicker").textContent = paused ? T("notes.badge_paused", "Notes paused") : T("notes.badge_on", "Taking notes");
      // (the server goes on transcribing while paused: the room keeps nothing, which is all it can say)
      el("notes-headline").textContent = fromServer
        ? (paused ? T("notes.paused_title_lines", "The room keeps nothing while notes are paused") : T("notes.listening_title_lines", "The room is taking notes of this meeting"))
        : (paused ? T("notes.paused_title", "Nothing is recorded while notes are paused") : T("notes.listening_title", "The room is listening to this meeting"));
      lines([c.started_at ? T("notes.since", "Since {time}. The room stops by itself at {end}.", { time: fmtTime(new Date(c.started_at)), end: fmtTime(new Date(c.ends_at)) }) : "",
        c.call ? T("notes.told_call", "In the call the room is named “{name}”, and the chat was told.", { name: c.call.name }) : "",
        fromServer ? T("notes.lines_from", "The words come from {host}'s own transcription.", { host: c.call.server })
          : T("notes.sound_to", "The sound goes to {where}.", { where: where("speech") }),
        T("notes.words_to", "The words go to {where}.", { where: where("text") }),
        ...mailLines(c),
        ...sendLines(c)]);
      code = c.code;
      if (!code) reason = (c.screen && c.screen.table ? T("notes.code_https", "The code to read the notes is shown when this table screen opens the room page over HTTPS.")
        : T("notes.code_table", "The code to read the notes is shown on the room's table screen."));
      const asking = Date.now() - askThrow < P.CONFIRM_MS;
      specs = [{ id: "notes-pause", label: paused ? T("notes.go_on", "Go on") : T("notes.pause", "Pause"), className: "quiet", icon: paused ? "play" : "pause", disabled: busy,
                 onClick: () => send("/api/notes/pause", { paused: !paused }) },
               { id: "notes-write", label: T("notes.stop_write", "Stop and write the notes"), className: "primary", icon: "stop", disabled: busy,
                 onClick: () => send("/api/notes/stop", { write: true }) },
               { id: "notes-throw", label: asking ? T("notes.throw_ask", "Tap again to throw away") : T("notes.stop_throw", "Stop and throw away"), className: asking ? "danger" : "quiet",
                 icon: "x-circle", disabled: busy, onClick: () => {
                   if (Date.now() - askThrow < P.CONFIRM_MS) { askThrow = 0; send("/api/notes/stop", { write: false }); return; }
                   askThrow = Date.now();
                   draw();
                   setTimeout(draw, P.CONFIRM_MS + 50);
                 } }];
    } else if (c.state === "writing") {
      el("notes-kicker").textContent = T("notes.writing_kicker", "Writing the notes");
      el("notes-headline").textContent = T("notes.writing_title", "The room is writing the notes");
      lines([c.outcome && WHY[c.outcome.why],
        c.outcome && c.outcome.from ? T("notes.writing_detail_lines", "The words of {host}'s transcription go to the language model.", { host: c.outcome.from })
          : T("notes.writing_detail", "The sound goes to the speech service, then the words to the language model. The sound is deleted as it becomes words."),
        ...mailLines(c),
        ...sendLines(c)]);
      code = c.code;
      specs = [done()];
    } else if (c.state === "written") {
      el("notes-kicker").textContent = T("notes.written_kicker", "Notes written");
      el("notes-headline").textContent = T("notes.written_title", "The notes are written");
      lines([c.outcome && WHY[c.outcome.why],
        c.outcome && c.outcome.until ? T("notes.written_until", "Whoever scanned the code can read them until {time}, then they are deleted.", { time: fmtTime(new Date(c.outcome.until)) }) : "",
        ...mailLines(c),
        ...sendLines(c)]);
      specs = [done()];
    } else {
      el("notes-kicker").textContent = T("notes.failed_kicker", "No notes");
      el("notes-headline").textContent = T("notes.failed_title", "There are no notes of this meeting");
      const o = c.outcome || {};
      lines([WHY[o.why], NO_NOTES[o.code] || o.words || ""]);
      specs = [done()];
    }
    drawMail(c);
    drawSend(c);
    drawCode(code);
    el("notes-message").textContent = message || reason;
    const key = JSON.stringify(specs.map((s) => [s.id, s.label, s.className, Boolean(s.disabled)]));
    if (key === drawnKey) return;
    drawnKey = key;
    el("notes-actions").replaceChildren(...specs.map((s) => {
      const b = P.button(s.label, s.className, s.onClick, s.disabled, s.icon);
      b.dataset.key = s.id;
      return b;
    }));
  }

  el("notes-mail-tick").addEventListener("change", (event) => { mailTicked = event.target.checked; });
  el("notes-send-tick").addEventListener("change", (event) => { sendTicked = event.target.checked; });
  el("back-from-notes").addEventListener("click", home);
  el("open-notes").addEventListener("click", openNotes);
})();
