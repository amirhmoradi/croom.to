// The Settings pages that edit the rest of the room's config (spec 2026-10-29, section 3): Calendar, Meetings, Devices, Laptop switch and
// AI & dashboard, each drawn by settings-form.js from the fields the agent gives (the Devices page's choices are the speakers,
// microphones and cameras the room has now). The TV page is Options > TV (settings.js).
//
// A key file (the Google service-account key or the Microsoft 365 client secret on Calendar, the Zoom SDK keys, a Jitsi server's
// key and the Teams key on Meetings, the Teams key with Microsoft's calling library under it) is never
// shown: its row says what it is and when it was saved ("Key for <client_email>, saved <date>"), or what is wrong with the file the
// config names, and offers Upload (from this browser: a laptop's own files), From USB stick (a stick in the TV Pi) and, for Zoom, Type
// the keys, or, for Microsoft 365, Type the secret (for CalDAV, Type the password). A key saved applies after a restart, as the form says.
//
// The Laptop switch page has Test the switch under its form: the room presses the switch, the MeetUp goes to the laptop side and back,
// and the page shows what the check says.
//
// AI & dashboard has the Meeting notes group (spec 2026-11-30 AI in the room, phase 1): its settings, the services' keys (Upload, From
// USB stick, Type the keys: a field left blank keeps the key the room has) and, under the form, Check the services: a recording that
// ships with the room goes to the speech service and fixed texts to the language model, and the page says what came back and where each
// one is. The group says what Take notes does at the table. The group Building systems (MQTT) (spec 2026-12-07) has the broker's
// password: Type the password, Upload or From USB stick.
(function () {
  "use strict";
  const S = window.croomSettings;
  const P = window.croomPage;

  const MAX_KEY_BYTES = 64 * 1024;
  const KIND_OF = { "calendar.google_credentials_path": "google", "meeting.zoom_credentials_path": "zoom",
                    "calendar.microsoft_credentials_path": "microsoft", "meeting.jitsi_credentials_path": "jitsi",
                    "meeting.teams_credentials_path": "teams", "notes.credentials_path": "notes",
                    "calendar.caldav_credentials_path": "caldav" };
  KIND_OF["building.credentials_path"] = "mqtt";   // building systems over MQTT (spec 2026-12-07): the broker's password
  KIND_OF["meeting.element_call_credentials_path"] = "element_call";   // the room's Matrix account (spec 2026-12-08 Element Call)
  KIND_OF["helpdesk.credentials_path"] = "helpdesk";   // Report a problem (spec 2026-12-08): the helpdesk's token, GLPI's App-Token, the relay's password
  const NOT_SET = "Not set";
  const NO_FILES = "No key files on a USB stick in the TV Pi: put the stick in the TV Pi and press From USB stick again";
  const TOO_LARGE = "This file is too large for a key file: a key is the few-KB .json file the console downloads";
  const TESTING = "Testing the switch… the MeetUp goes to the laptop side and back";

  const fmtDate = (iso) => new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function button(label, className) {
    const b = make("button", "button " + (className || "quiet"), label);
    b.type = "button";
    P.keepFocus(b);
    return b;
  }
  function keyInput(placeholder, type) {
    const input = make("input", "setting-input");
    input.type = type || "text";
    input.dataset.keyboard = "setting";
    input.autocomplete = "off";
    input.spellcheck = false;
    input.maxLength = 200;
    input.placeholder = placeholder;
    return input;
  }

  // What a key file is, in the row's first line.
  function describe(saved) {
    if (!saved) return NOT_SET;
    if (saved.problem) return saved.problem;
    return saved.summary + (saved.saved_at ? ", saved " + fmtDate(saved.saved_at) : "");
  }

  // --- A key file's row: what it is, and the three ways to give the room a new one.
  S.fieldKinds.credential = (field, value, page) => {
    const kind = KIND_OF[field.path] || "google";
    const box = make("div", "setting-credential");
    box.dataset.kind = kind;
    const summary = make("p", "credential-summary", value ? "" : NOT_SET);
    const actions = make("div", "credential-actions");
    const file = make("input", "visually-hidden credential-file");
    file.type = "file";
    file.accept = ".json,application/json";
    file.tabIndex = -1;
    file.setAttribute("aria-hidden", "true");
    const uploadButton = button("Upload", "quiet credential-upload");
    const usbButton = button("From USB stick", "quiet credential-usb");
    actions.append(uploadButton, usbButton);
    const usbList = make("div", "credential-list");
    usbList.hidden = true;
    const typed = make("div", "credential-typed");
    typed.hidden = true;
    let typedButton = null;
    if (kind === "zoom") {
      typedButton = button("Type the keys", "quiet credential-type");
      actions.append(typedButton);
      const keyField = keyInput("SDK key (Client ID)");
      keyField.classList.add("credential-key");
      keyField.setAttribute("aria-label", "Zoom SDK key");
      const secretField = keyInput("SDK secret (Client secret)", "password");
      secretField.classList.add("credential-secret");
      secretField.setAttribute("aria-label", "Zoom SDK secret");
      const saveKeys = button("Save the keys", "primary credential-save-typed");
      typed.append(keyField, secretField, saveKeys);
      typedButton.addEventListener("click", () => {
        typed.hidden = !typed.hidden;
        usbList.hidden = true;
        if (!typed.hidden) keyField.focus();
      });
      saveKeys.addEventListener("click", () => {
        send(() => S.post("/api/settings/credentials/zoom/typed", { key: keyField.value, secret: secretField.value }), () => {
          keyField.value = "";
          secretField.value = "";
        });
      });
    }
    // Microsoft 365: the app registration's client secret is a line of text the portal shows once, not a file it downloads
    if (kind === "microsoft") {
      typedButton = button("Type the secret", "quiet credential-type");
      actions.append(typedButton);
      const secretField = keyInput("Client secret (its Value)", "password");
      secretField.classList.add("credential-secret");
      secretField.setAttribute("aria-label", "Microsoft 365 client secret");
      const saveSecret = button("Save the secret", "primary credential-save-typed");
      typed.append(secretField, saveSecret);
      typedButton.addEventListener("click", () => {
        typed.hidden = !typed.hidden;
        usbList.hidden = true;
        if (!typed.hidden) secretField.focus();
      });
      saveSecret.addEventListener("click", () => {
        send(() => S.post("/api/settings/credentials/microsoft/typed", { secret: secretField.value }), () => { secretField.value = ""; });
      });
    }
    // CalDAV (spec 2026-12-07): the password of the room's account on the calendar server, typed as it is
    if (kind === "caldav") {
      typedButton = button("Type the password", "quiet credential-type");
      actions.append(typedButton);
      const passwordField = keyInput("Password (an app password where the server offers them)", "password");
      passwordField.classList.add("credential-secret");
      passwordField.setAttribute("aria-label", "CalDAV password");
      const savePassword = button("Save the password", "primary credential-save-typed");
      typed.append(passwordField, savePassword);
      typedButton.addEventListener("click", () => {
        typed.hidden = !typed.hidden;
        usbList.hidden = true;
        if (!typed.hidden) passwordField.focus();
      });
      savePassword.addEventListener("click", () => {
        send(() => S.post("/api/settings/credentials/caldav/typed", { password: passwordField.value }), () => { passwordField.value = ""; });
      });
    }
    // Meeting notes: a key for the speech service, one for the language model, or both, as the providers show them
    if (kind === "notes") {
      typedButton = button("Type the keys", "quiet credential-type");
      actions.append(typedButton);
      const speechField = keyInput("Speech service key (blank keeps it)", "password");
      speechField.classList.add("credential-key");
      speechField.maxLength = 512;
      speechField.setAttribute("aria-label", "Speech service key");
      const textField = keyInput("Language model key (blank keeps it)", "password");
      textField.classList.add("credential-secret");
      textField.maxLength = 512;
      textField.setAttribute("aria-label", "Language model key");
      // Phase 4: the mail relay's password, for the notes mailed to the booking's organizer
      const mailField = keyInput("Mail relay password (blank keeps it)", "password");
      mailField.classList.add("credential-mail-password");
      mailField.maxLength = 512;
      mailField.setAttribute("aria-label", "Mail relay password");
      // 2026-12-08: the notes destination's password or secret (spec 2026-12-08 notes to your tools)
      const sendField = keyInput("Notes destination password or secret (blank keeps it)", "password");
      sendField.classList.add("credential-send-secret");
      sendField.maxLength = 512;
      sendField.setAttribute("aria-label", "Notes destination password or secret");
      const saveKeys = button("Save the keys", "primary credential-save-typed");
      typed.append(speechField, textField, mailField, sendField, saveKeys);
      typedButton.addEventListener("click", () => {
        typed.hidden = !typed.hidden;
        usbList.hidden = true;
        if (!typed.hidden) speechField.focus();
      });
      saveKeys.addEventListener("click", () => {
        send(() => S.post("/api/settings/credentials/notes/typed", { speech_key: speechField.value, text_key: textField.value,
                                                                     mail_password: mailField.value, send_secret: sendField.value }), () => {
          speechField.value = "";
          textField.value = "";
          mailField.value = "";
          sendField.value = "";
        });
      });
    }
    // Building systems over MQTT (spec 2026-12-07): the broker's password is a line of text, typed
    if (kind === "mqtt") {
      typedButton = button("Type the password", "quiet credential-type");
      actions.append(typedButton);
      const passwordField = keyInput("MQTT broker password", "password");
      passwordField.classList.add("credential-secret");
      passwordField.maxLength = 512;
      passwordField.setAttribute("aria-label", "MQTT broker password");
      const savePassword = button("Save the password", "primary credential-save-typed");
      typed.append(passwordField, savePassword);
      typedButton.addEventListener("click", () => {
        typed.hidden = !typed.hidden;
        usbList.hidden = true;
        if (!typed.hidden) passwordField.focus();
      });
      savePassword.addEventListener("click", () => {
        send(() => S.post("/api/settings/credentials/mqtt/typed", { password: passwordField.value }), () => { passwordField.value = ""; });
      });
    }
    // Report a problem (spec 2026-12-08): the helpdesk's token (GLPI's remote access key, Zammad's token or the webhook's bearer),
    // GLPI's App-Token when GLPI asks for one, and the mail relay's password; a field left blank keeps what the room has
    if (kind === "helpdesk") {
      typedButton = button("Type the keys", "quiet credential-type");
      actions.append(typedButton);
      const tokenField = keyInput("Helpdesk token (blank keeps it)", "password");
      tokenField.classList.add("credential-key");
      tokenField.maxLength = 512;
      tokenField.setAttribute("aria-label", "Helpdesk token");
      const appField = keyInput("GLPI App-Token, if GLPI asks for one (blank keeps it)", "password");
      appField.classList.add("credential-secret");
      appField.maxLength = 512;
      appField.setAttribute("aria-label", "GLPI App-Token");
      const mailField = keyInput("Mail relay password (blank keeps it)", "password");
      mailField.classList.add("credential-mail-password");
      mailField.maxLength = 512;
      mailField.setAttribute("aria-label", "Mail relay password");
      const saveKeys = button("Save the keys", "primary credential-save-typed");
      typed.append(tokenField, appField, mailField, saveKeys);
      typedButton.addEventListener("click", () => {
        typed.hidden = !typed.hidden;
        usbList.hidden = true;
        if (!typed.hidden) tokenField.focus();
      });
      saveKeys.addEventListener("click", () => {
        send(() => S.post("/api/settings/credentials/helpdesk/typed", { token: tokenField.value, app_token: appField.value,
                                                                        mail_password: mailField.value }), () => {
          tokenField.value = "";
          appField.value = "";
          mailField.value = "";
        });
      });
    }
    const message = make("p", "setting-error credential-message");
    message.setAttribute("role", "alert");
    box.append(summary, actions, file, usbList, typed, message);

    const busy = (on) => { for (const b of box.querySelectorAll("button")) b.disabled = on; };

    // One save of a key, by whichever way: the row says what it is now and the page that it applies after a restart; a refusal is said
    // under the row, in the agent's words.
    async function send(request, after) {
      message.textContent = "";
      busy(true);
      try {
        const answer = await request();
        if (page.gone()) return;
        summary.textContent = describe(answer);
        box.classList.remove("credential-problem");
        usbList.hidden = true;
        typed.hidden = true;
        if (after) after();
        page.saved(answer);
      } catch (e) {
        if (page.gone() || e.locked) return;
        const errors = (e.data && e.data.errors) || {};
        message.textContent = Object.values(errors).join(". ") || e.message;
      } finally {
        busy(false);
      }
    }

    uploadButton.addEventListener("click", () => { file.value = ""; file.click(); });
    file.addEventListener("change", () => {
      const chosen = file.files && file.files[0];
      if (!chosen) return;
      if (chosen.size > MAX_KEY_BYTES) { message.textContent = TOO_LARGE; return; }
      const form = new FormData();
      form.append("file", chosen, chosen.name);
      send(() => S.upload("/api/settings/credentials/" + kind, form));
    });

    usbButton.addEventListener("click", async () => {
      message.textContent = "";
      typed.hidden = true;
      usbList.hidden = false;
      usbList.replaceChildren(make("p", "note", "Looking at the USB sticks…"));
      let listing;
      try {
        listing = await S.api("/api/settings/usb-files");
      } catch (e) {
        if (page.gone() || e.locked) return;
        usbList.replaceChildren(make("p", "note", e.message));
        return;
      }
      if (page.gone()) return;
      const files = listing.files || [];
      if (!files.length) { usbList.replaceChildren(make("p", "note", NO_FILES)); return; }
      usbList.replaceChildren(...files.map((f) => {
        const b = button(f.name + " · " + f.stick, "quiet credential-pick");
        b.dataset.path = f.path;
        b.addEventListener("click", () => send(() => S.post("/api/settings/credentials/" + kind + "/usb", { path: f.path })));
        return b;
      }));
    });

    // What the room's key is now: read from the agent, never the key itself.
    (async () => {
      try {
        const keys = await S.api("/api/settings/credentials");
        if (page.gone()) return;
        const saved = keys[kind];
        summary.textContent = describe(saved);
        box.classList.toggle("credential-problem", Boolean(saved && saved.problem));
      } catch (e) {
        if (!page.gone() && !e.locked) summary.textContent = value ? value : NOT_SET;
      }
    })();

    if (kind === "teams") box.append(teamsLibrary(page));
    return { node: box, read: () => value, readOnly: true, focus: uploadButton };
  };

  // --- Meetings: Microsoft's calling library, which Teams needs and Croom does not ship (spec 2026-11-29 Teams, decision 3). Under the
  // Teams key: whether the room has it, and Download from npm, beside the words that say whose licence the download accepts.
  const LIBRARY_ROUTE = "/api/settings/teams-library";
  const LIBRARY_TERMS = "Microsoft's calling library is not part of Croom. Downloading it accepts Microsoft's licence terms for your organization.";
  function teamsLibrary(page) {
    const box = make("div", "setting-library");
    const state = make("p", "library-state", "Looking for Microsoft's calling library…");
    const terms = make("p", "note library-terms", LIBRARY_TERMS + " ");
    const licence = make("a", "library-licence", "The licence");
    licence.target = "_blank";
    licence.rel = "noopener";
    terms.append(licence);
    const download = button("Download from npm", "quiet library-download");
    const message = make("p", "setting-error library-message");
    message.setAttribute("role", "alert");
    box.append(state, terms, download, message);
    const draw = (library) => {
      state.textContent = library.installed
        ? `Microsoft's calling library ${library.version} is on the room` + (library.saved ? ", saved " + fmtDate(library.saved) : "")
        : `Microsoft's calling library ${library.version} is not on the room yet`;
      download.textContent = library.installed ? "Download again" : "Download from npm";
      if (library.licence) licence.href = library.licence;
    };
    download.addEventListener("click", async () => {
      message.textContent = "";
      download.disabled = true;
      state.textContent = "Downloading Microsoft's calling library from npm…";
      try {
        const library = await S.post(LIBRARY_ROUTE, {});
        if (!page.gone()) draw(library);
      } catch (e) {
        if (page.gone() || e.locked) return;
        message.textContent = e.message;
        state.textContent = "";
      } finally {
        download.disabled = false;
      }
    });
    (async () => {
      try {
        const library = await S.api(LIBRARY_ROUTE);
        if (!page.gone()) draw(library);
      } catch (e) {
        if (!page.gone() && !e.locked) state.textContent = e.message;
      }
    })();
    return box;
  }

  // --- Meetings: the room's Google sign-in (spec 2026-10-29, section 3). The row says whom the room is signed in to Google as, and Sign in
  // to Google closes the TV's meeting browser and opens Google's sign-in there: this screen becomes the touchpad (the room Pi's mouse), with
  // Type on the TV (the keyboard, typing on the room Pi), Cancel and Done. Done checks that Google kept the sign-in and says as whom; the
  // TV has its browser back whatever ends the sign-in (Cancel, Done, or the agent after 15 minutes without a touch). A room with no Google
  // profile folder is offered the room's own (it applies after a restart).
  const SIGN_IN = "/api/settings/google/sign-in";
  const SIGN_IN_POLL_MS = 3000;
  const SIGN_IN_TITLE = "Sign in to Google on the TV";
  const SIGN_IN_LINE = "Google's sign-in is on the TV: move the mouse here, and Type on the TV for the address and password";
  const NOT_SIGNED_IN = "Not signed in";
  const SET_UP_FIRST = "Set up Google Meet first: the room keeps its Google sign-in in a folder of its own";

  S.fieldKinds.signin = (field, value, page) => {
    const box = make("div", "setting-signin");
    const status = make("p", "signin-status", "Looking at the sign-in…");
    const actions = make("div", "signin-actions");
    const start = button("Sign in to Google", "quiet signin-start");
    const setUp = button("Use the room's folder", "quiet signin-setup");
    start.hidden = setUp.hidden = true;
    actions.append(start, setUp);
    const message = make("p", "setting-error signin-message");
    message.setAttribute("role", "status");
    box.append(status, actions, message);
    const T = window.croomTouchpad;
    let folder = value || "";
    let offered = "";        // the folder the agent offers to a room that has none
    let poller = null;

    const say = (words, ok) => { message.textContent = words || ""; message.classList.toggle("ok", Boolean(ok)); };

    function drawState(state) {
      offered = state.default_profile_dir || offered;
      start.hidden = setUp.hidden = true;
      if (!state.configured) {
        if (folder) {
          status.textContent = "The room starts using " + folder + " for its Google sign-in after a restart";
        } else {
          status.textContent = SET_UP_FIRST;
          setUp.textContent = "Use " + offered;
          setUp.hidden = !offered;
        }
        return;
      }
      if (state.active) {
        status.textContent = "Signing in on the TV";
        start.textContent = "Back to the sign-in";
      } else {
        status.textContent = state.signed_in ? "Signed in as " + state.address : NOT_SIGNED_IN;
        start.textContent = "Sign in to Google";
      }
      start.hidden = false;
    }

    async function load() {
      try {
        const state = await S.api(SIGN_IN + "/state");
        if (!page.gone()) drawState(state);
      } catch (e) {
        if (!page.gone() && !e.locked) status.textContent = e.message;
      }
    }

    function stopPolling() {
      clearInterval(poller);
      poller = null;
    }
    // The sign-in has ended (Done, Cancel, or by itself): the touchpad goes, and the row says how it ended.
    function closed(words, ok) {
      stopPolling();
      if (T.surface.signingIn()) T.surface.hide();
      if (page.gone()) return;
      if (words) say(words, ok);
      load();
    }
    // While the touchpad is up, the agent is asked how the sign-in is: one that it ended (15 minutes without a touch, the browser closed by
    // itself) closes the touchpad. Each look also keeps Settings unlocked for as long as the sign-in goes on.
    function poll() {
      stopPolling();
      poller = setInterval(async () => {
        if (!T.surface.signingIn()) { stopPolling(); load(); return; }   // put away by something else (a view left)
        try {
          const state = await S.api(SIGN_IN + "/state");
          if (!state.active) closed(state.last && state.last.words, true);
        } catch (e) {
          if (e.locked) closed();
        }
      }, SIGN_IN_POLL_MS);
    }

    async function finish(done) {
      T.surface.update({ busy: true, line: done ? "Checking the sign-in, then the TV's browser comes back…" : "Closing the sign-in…" });
      let answer;
      try {
        answer = await S.post(SIGN_IN + (done ? "/done" : "/cancel"), {});
      } catch (e) {
        if (e.locked) { closed(); return; }
        if (e.status === 409) { closed(e.message); return; }   // ended already (the agent closed it): the row says how
        T.surface.update({ busy: false, line: e.message });
        return;
      }
      closed(answer.words, answer.signed_in !== false);   // (Google kept no sign-in: said as a problem)
    }

    function openTouchpad() {
      T.surface.show({
        tv: { usable: false, name: "", configured: false }, target: "pi", opener: start,
        signIn: { title: SIGN_IN_TITLE, line: SIGN_IN_LINE, busy: false, done: () => finish(true), cancel: () => finish(false), token: S.token },
      });
      poll();
    }

    start.addEventListener("click", async () => {
      say("");
      start.disabled = true;
      status.textContent = "Opening Google's sign-in on the TV…";
      try {
        await S.post(SIGN_IN, {});
      } catch (e) {
        if (page.gone() || e.locked) return;
        say(e.message);
        load();
        return;
      } finally {
        start.disabled = false;
      }
      if (page.gone()) return;
      status.textContent = "Signing in on the TV";
      openTouchpad();
    });

    setUp.addEventListener("click", async () => {
      say("");
      setUp.disabled = true;
      try {
        const answer = await S.post("/api/settings/config/meetings", { values: { "meeting.google_profile_dir": offered } });
        if (page.gone()) return;
        folder = offered;
        page.saved(answer);
        load();
      } catch (e) {
        if (page.gone() || e.locked) return;
        const errors = (e.data && e.data.errors) || {};
        say(Object.values(errors).join(". ") || e.message);
      } finally {
        setUp.disabled = false;
      }
    });

    load();
    return { node: box, read: () => folder, readOnly: true, focus: start };
  };

  // --- Laptop switch: Test the switch, under the form.
  function testTheSwitch(box, gone) {
    const title = make("p", "kicker", "Test the switch");
    const help = make("p", "note setting-help",
      "The room presses the switch: the MeetUp goes to the laptop side and comes back. Not during a meeting.");
    const run = button("Test the switch", "quiet laptop-test");
    const result = make("div", "laptop-test-result");
    result.setAttribute("role", "status");
    box.append(title, help, run, result);
    run.addEventListener("click", async () => {
      run.disabled = true;
      result.classList.remove("ok", "failed");
      result.replaceChildren(make("p", "note", TESTING));
      try {
        const answer = await S.post("/api/settings/laptop/test", {});
        if (gone()) return;
        result.classList.add(answer.ok ? "ok" : "failed");
        result.replaceChildren(make("p", "laptop-test-verdict", answer.ok ? "The switch works" : "The switch did not pass"),
          ...(answer.lines || []).map((line) => make("p", "laptop-test-line", line)));
      } catch (e) {
        if (gone() || e.locked) return;
        result.classList.add("failed");
        result.replaceChildren(make("p", "laptop-test-verdict", e.message));
      } finally {
        run.disabled = false;
      }
    });
  }

  // --- AI & dashboard: Check the meeting notes services, under the form. The settings as they are saved, and the keys from their file.
  // The long text may take as long as the language model's time limit (20 minutes by default), longer than Settings stays unlocked:
  // the Check goes on, and an answer that comes while its page is closed is kept here and shown when the page is opened again.
  const NOTES_CHECKING = "Checking: the recording goes to the speech service, then two texts to the language model\u2026";
  let notesRunning = null;   // the Check under way: a promise of {answer} or {error}
  let notesUnseen = null;    // {outcome, at}: a Check that finished while its page was closed
  const clockTime = (at) => String(at.getHours()).padStart(2, "0") + ":" + String(at.getMinutes()).padStart(2, "0");
  function notesCheck(box, gone) {
    const title = make("p", "kicker", "Check the meeting notes services");
    const help = make("p", "note setting-help",
      "Sends a recording that ships with the room, a sentence read by a synthesized voice, to the speech service, and two fixed texts " +
      "to the language model, one as long as an hour's meeting. Never the room's microphone. Uses the settings as they are saved. " +
      "A model on a computer with no graphics card can take many minutes: if Settings locks meanwhile, the answer is shown here when " +
      "you open this page again.");
    const run = button("Check the services", "quiet notes-check");
    const result = make("div", "notes-check-result");
    result.setAttribute("role", "status");
    box.append(title, help, run, result);
    function show(outcome, at) {
      result.classList.remove("ok", "failed");
      const when = () => make("p", "notes-service-line notes-check-when", "This check finished at " + clockTime(at) + ", while this page was closed");
      if (outcome.error) {                                   // kept or not, a failure says when it came, as an answer does
        result.classList.add("failed");
        result.replaceChildren(make("p", "notes-check-verdict", outcome.error.message), ...(at ? [when()] : []));
        return;
      }
      const answer = outcome.answer;
      result.classList.add(answer.ok ? "ok" : "failed");
      const parts = [make("p", "notes-check-verdict", answer.ok ? "Both services answered" : "Not every service passed")];
      if (at) parts.push(when());
      if (!answer.enabled) parts.push(make("p", "notes-service-line", "Meeting notes is off: the services were checked all the same"));
      for (const service of answer.services || []) {
        const part = make("div", "notes-service" + (service.ok ? " ok" : " failed"));
        part.dataset.service = service.service;
        part.append(make("p", "notes-service-title", service.title + (service.ok ? ": answered" : ": did not pass")));
        if (service.where) part.append(make("p", "notes-service-where", service.where));
        for (const line of service.lines || []) part.append(make("p", "notes-service-line", line));
        parts.push(part);
      }
      result.replaceChildren(...parts);
    }
    async function follow() {
      run.disabled = true;
      result.classList.remove("ok", "failed");
      result.replaceChildren(make("p", "note", NOTES_CHECKING));
      const outcome = await notesRunning;
      run.disabled = false;
      if (gone()) return;                                    // kept in notesUnseen for the next time the page is opened
      if (notesUnseen && notesUnseen.outcome === outcome) notesUnseen = null;
      if (!(outcome.error && outcome.error.locked)) show(outcome);
    }
    run.addEventListener("click", () => {
      if (notesRunning) return;
      const started = S.post("/api/settings/notes/check", {}).then((answer) => ({ answer: answer }), (error) => ({ error: error }));
      notesRunning = started;
      started.then((outcome) => {                            // before any page's follow(), which takes the outcome back when it shows it
        notesRunning = null;
        notesUnseen = outcome.error && outcome.error.locked ? null : { outcome: outcome, at: new Date() };
      });
      follow();
    });
    if (notesRunning) follow();
    else if (notesUnseen) {
      const unseen = notesUnseen;
      notesUnseen = null;
      show(unseen.outcome, unseen.at);
    }
  }

  S.define("calendar", (host) => S.form(host, "calendar"));
  S.define("meetings", (host) => S.form(host, "meetings"));
  S.define("devices", (host) => S.form(host, "devices"));
  S.define("laptop", (host) => S.form(host, "laptop", { after: testTheSwitch }));
  S.define("ai", (host) => S.form(host, "ai", { after: notesCheck }));
})();
