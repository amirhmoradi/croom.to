(function () {
  "use strict";

  window.__tvLoadedAt = Date.now(); // a style change re-renders; it never reloads the page

  const SOON_MS = 10 * 60 * 1000;
  const STATUS_EVERY_MS = 2000;
  const EVENTS_EVERY_MS = 60000;
  const IN_PROGRESS = ["joining", "in_lobby", "connected", "leaving"];
  const STYLES = ["info", "quiet", "brand", "bounce"];
  const PALETTE = ["#1B52E5", "#BDCEFF", "#FFFFFF", "#6C92F5", "#1FA971", "#E8A013"];
  const SPEED = 140; // pixels per second

  const el = (id) => document.getElementById(id);
  const model = { status: null, events: [], offline: false, style: "info", setup: null };
  // The room's language (i18n.js, spec 2026-11-29 room screens languages): every word by its key, with its English beside it.
  const I18N = window.croomI18n;
  const T = I18N.T, TN = I18N.TN;
  // Times read the American way whatever the browser's locale: 12-hour with AM or PM, and the date as "October 13, 2026"
  // (the Pi's Chromium would otherwise follow the system locale and show 24-hour times). In another language, the language's own forms.
  const fmtTime = (d) => (!I18N.english ? I18N.time(d)
    : d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }).replace(/\s+(?=[AP]M$)/, "\u00A0"));   // no-break space: a time never splits across lines
  const DATE = { month: "long", day: "numeric", year: "numeric" };
  const fmtDate = (d) => (I18N.english ? d.toLocaleDateString("en-US", DATE) : I18N.date(d, DATE));

  async function getJson(path) {
    const options = typeof AbortSignal !== "undefined" && AbortSignal.timeout ? { signal: AbortSignal.timeout(4000) } : {};
    const response = await fetch(path, options);
    if (!response.ok) throw new Error("Request failed (" + response.status + ")");
    return response.json();
  }

  // The room's page files when this page was loaded (status.page): other ones mean the room was updated under it (Update all reboots a
  // touch Pi onto its update before the TV Pi's own switch), so the page reloads itself rather than stay the old one.
  let pageFiles = null;
  const pageFilesChanged = (status) => {
    if (pageFiles === null) pageFiles = status.page || "";
    return Boolean(status.page) && status.page !== pageFiles;
  };

  async function refreshStatus() {
    try {
      const status = await getJson("/api/status");
      if (pageFilesChanged(status)) { location.reload(); return; }
      model.status = status;
      model.offline = false;
      if (STYLES.includes(model.status.screensaver)) model.style = model.status.screensaver;
    } catch (e) {
      model.offline = true;
    }
    render();
  }

  async function refreshEvents() {
    try {
      model.events = (await getJson("/api/calendar/events")).events || [];
    } catch (e) {
      // keep the last list
    }
    render();
  }

  function setStatus(state, kicker, headline, detail) {
    document.body.dataset.state = state;
    el("kicker").textContent = kicker;
    el("headline").textContent = headline;
    el("headline").classList.toggle("long", headline.length > 34);
    el("detail").textContent = detail || "";
  }

  const startMs = (ev) => new Date(ev.start_time).getTime();
  const endMs = (ev) => new Date(ev.end_time).getTime();
  const ongoingEvent = (now) => model.events.filter((ev) => startMs(ev) <= now && endMs(ev) > now).sort((a, b) => endMs(a) - endMs(b))[0] || null;
  const upcomingEvent = (now) => model.events.filter((ev) => startMs(ev) > now).sort((a, b) => startMs(a) - startMs(b))[0] || null;
  const earliest = (a, b) => (!a ? b : !b ? a : startMs(a) <= startMs(b) ? a : b);

  // The idle camera preview (spec 2026-10-08, section 4.7): on while the room page's Camera panel is
  // open and no meeting runs. One stream at a time, and every way out stops its tracks, so the camera
  // is free again before a meeting provider needs it.
  // The MeetUp films in 4K (Ben, 2026-10-25): asked for nothing more, Chromium opens a camera at 640 by 480. Ideals, so a camera, or a Pi, that
  // cannot give that much gives its best instead of no picture. The camera's tap for the touch Pi asks the same when it opens the camera
  // first (croom/meeting/camera_view.py PREVIEW_SIZE): keep the two the same.
  const PREVIEW_SIZE = { width: { ideal: 3840 }, height: { ideal: 2160 }, frameRate: { ideal: 30 } };
  const preview = (function () {
    const video = el("camera-preview");
    const caption = el("preview-caption");
    let wanted = false;   // the preview is asked for right now
    let opening = false;  // a getUserMedia call is pending
    let stream = null;    // the live stream
    let failed = false;   // the camera did not open, and the preview is still asked for

    function setFailed(value) {
      failed = value;
      caption.textContent = failed ? T("tv.preview_unavailable", "Camera preview unavailable") : T("tv.preview", "Camera preview");
    }

    function release(s) {
      s.getTracks().forEach((t) => t.stop());
    }

    function stop() {
      if (stream) release(stream);
      stream = null;
      if (video.srcObject) video.srcObject = null;
    }

    // A camera that goes away mid-preview ends its tracks, and the picture would freeze under a caption that
    // still says "Camera preview": let the stream go, say so, and let the next poll try again.
    function adopt(opened) {
      stream = opened;
      video.srcObject = opened;
      opened.getTracks().forEach((t) => t.addEventListener("ended", () => {
        if (stream !== opened) return;   // the track of a stream that was already let go
        stop();
        setFailed(true);
      }));
    }

    async function start() {
      opening = true;
      let opened = null;
      try {
        opened = await navigator.mediaDevices.getUserMedia({ video: PREVIEW_SIZE });
      } catch (e) {
        // no camera, no permission or a busy camera: the caption says so, and the next poll tries again
      }
      opening = false;
      if (!wanted) {
        // The preview ended while the camera was opening: nobody is waiting for this stream.
        if (opened) release(opened);
        return;
      }
      if (opened) adopt(opened);
      setFailed(!opened);
    }

    // Leaving the page, as a meeting provider takes the browser over, lets the camera go too.
    window.addEventListener("pagehide", () => {
      wanted = false;
      stop();
    });

    return {
      // Shows or ends the preview for this status; true while it is shown
      update(status) {
        wanted = Boolean(status && status.camera && status.camera.preview && !IN_PROGRESS.includes(status.meeting.state));
        video.hidden = !wanted;
        caption.hidden = !wanted;
        if (wanted) {
          document.body.dataset.preview = "on";
          if (!stream && !opening) start();
        } else {
          delete document.body.dataset.preview;
          if (failed) setFailed(false);
          stop();
        }
        return wanted;
      },
    };
  })();

  // A room's first run (docs/quick-start.md): the status says so (setup.first_run), and /api/setup says where the room page is. The
  // addresses are asked for when the first run is first seen and every ten seconds after: a cable plugged in later, or an address
  // the network gives late, shows without a reload. An address is the agent's text, written as text; its scheme is drawn dimmer.
  const SETUP_EVERY_MS = 10000;
  const SMALLEST_TYPE = 0.45;   // an address steps down to this share of its type to stay on one line; a longer one breaks
  const QUIET = 4;              // the light modules round a QR code, which a reader needs
  const NO_ADDRESS = "This device has no network address yet. Connect it to your network: the address will show here.";
  let setupAskedAt = 0;
  const onFirstRun = () => Boolean(!model.offline && model.status && model.status.setup && model.status.setup.first_run
    && !IN_PROGRESS.includes(model.status.meeting.state));

  async function refreshSetup() {
    setupAskedAt = Date.now();
    try {
      model.setup = await getJson("/api/setup");
    } catch (e) {
      // keep the last answer: the screen says what it knew
    }
    render();
  }

  function writeAddress(node, lead, address) {
    const at = address.indexOf("://");
    const scheme = document.createElement("span");
    scheme.className = "scheme";
    scheme.textContent = at < 0 ? "" : address.slice(0, at + 3);
    node.replaceChildren(lead, scheme, (at < 0 ? address : address.slice(at + 3)).replace(/\/$/, ""));
  }

  // An address is one line: its type steps down, in proportion, until it is, and comes back when there is room again (a shorter
  // address, a larger window). One too long even for the smallest type is set in that type and breaks where it must.
  function fitLine(node) {
    node.classList.remove("wrap");
    node.style.fontSize = "";
    if (node.hidden || !node.clientWidth || node.scrollWidth <= node.clientWidth) return;
    const share = node.clientWidth / node.scrollWidth;
    const size = parseFloat(getComputedStyle(node).fontSize);
    if (share < SMALLEST_TYPE) {
      node.style.fontSize = (size * SMALLEST_TYPE) + "px";
      node.classList.add("wrap");
      return;
    }
    node.style.fontSize = (size * share * 0.99) + "px";
  }
  function fitAddresses() {
    if (el("first-run").hidden) return;
    if (!el("first-run-url").classList.contains("none")) fitLine(el("first-run-url"));
    fitLine(el("first-run-name"));
  }
  window.addEventListener("resize", fitAddresses);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAddresses);   // the page's own type is wider than the one drawn before it came

  // The QR code the agent made of the address (rows of "1" and "0"): dark on white, each module a whole number of pixels.
  function drawCode(rows) {
    const figure = el("first-run-scan");
    const ok = Array.isArray(rows) && rows.length > 0 && rows.every((row) => typeof row === "string" && row.length === rows.length);
    figure.hidden = !ok;
    if (!ok) return;
    const canvas = el("first-run-qr");
    const scale = 12;
    canvas.width = canvas.height = (rows.length + 2 * QUIET) * scale;
    const pen = canvas.getContext("2d");
    pen.fillStyle = "#fff";
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.fillStyle = "#000";
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) if (row[x] === "1") pen.fillRect((x + QUIET) * scale, (y + QUIET) * scale, scale, scale);
    });
  }

  function renderFirstRun(on) {
    if (on) document.body.dataset.firstRun = "on"; else delete document.body.dataset.firstRun;
    el("first-run").hidden = !on;
    if (!on) return;
    if (Date.now() - setupAskedAt >= SETUP_EVERY_MS) refreshSetup();
    el("first-run-room").textContent = model.status.room.name;
    const found = (model.setup && model.setup.addresses) || {};
    const url = el("first-run-url");
    const name = el("first-run-name");
    const https = (model.setup && model.setup.https) || null;
    const key = JSON.stringify([found.url || null, found.name_url || null, Boolean(model.setup), found.qr || null, https]);
    if (url.dataset.key === key) { fitAddresses(); return; }   // drawn already: nothing on the screen is replaced while it has not changed
    url.dataset.key = key;
    el("first-run-lead").hidden = !found.url;
    url.classList.toggle("none", !found.url);
    if (found.url) writeAddress(url, "", found.url);
    else { url.style.fontSize = ""; url.textContent = model.setup ? T("tv.no_address", NO_ADDRESS) : ""; }
    name.hidden = !found.name_url;
    if (found.name_url) writeAddress(name, T("tv.or", "or") + " ", found.name_url);
    drawCode(found.url ? found.qr : null);
    // The room's pages are on HTTPS too: where a phone learns to trust the room, and the fingerprint to compare there by eye
    const line = el("first-run-https");
    line.hidden = !(https && https.fingerprint);
    if (!line.hidden) {
      const print = document.createElement("span");
      print.className = "print";
      print.textContent = https.fingerprint;
      line.replaceChildren(T("tv.https_lead", "For HTTPS, add /trust to that address. The fingerprint of this room's authority:") + " ", print);
    }
    fitAddresses();
  }

  // Meeting notes (spec 2026-11-30 AI in the room, section 9 point 3): the badge for as long as the room listens. The status says only
  // whether notes are on, and paused; a room that offers none has no notes in it at all.
  function renderNotes() {
    const notes = !model.offline && model.status && model.status.notes;
    const on = Boolean(notes && notes.on);
    el("notes-badge").hidden = !on;
    el("notes-badge").classList.toggle("paused", on && Boolean(notes.paused));
    el("notes-badge-words").textContent = !on ? "" : notes.paused ? T("tv.notes_paused", "Notes paused") : T("tv.notes_on", "This room is taking notes");
  }

  function render() {
    renderNotes();
    const firstRun = onFirstRun();
    document.body.dataset.style = firstRun ? "info" : model.style;   // the first-run screen is the same whatever the idle style
    el("brand-logo").hidden = firstRun || model.style !== "brand";
    el("bounce-logo").hidden = firstRun || model.style !== "bounce";
    const previewing = preview.update(model.offline ? null : model.status);
    bounce.setActive(model.style === "bounce" && !previewing && !firstRun);   // no animation frames under the preview, which hides the logo
    renderFirstRun(firstRun);
    if (!model.status && !model.offline) return; // still loading: wait for the first status result
    if (model.offline) {
      setStatus("offline", T("common.not_connected", "Not connected"), T("common.not_connected", "Not connected"), T("tv.offline_detail", "Croom is not answering on this device."));
      return;
    }
    const s = model.status;
    el("room-name").textContent = s.room.name;
    const m = s.meeting;
    const cal = s.calendar;
    const now = Date.now();
    // The API's "current" only covers bookings with a video link; an in-person
    // booking still occupies the room, so fall back to today's event list.
    const current = cal.current || ongoingEvent(now);
    const next = earliest(cal.next, upcomingEvent(now));

    if (IN_PROGRESS.includes(m.state)) {
      setStatus("occupied", T("status.in_use", "In use"), T("status.in_use", "In use"), m.title || "");
    } else if (current) {
      setStatus("occupied", T("tv.booked", "Booked"), T("status.booked_until", "Booked until {time}", { time: fmtTime(new Date(current.end_time)) }), current.title);
    } else if (next && startMs(next) - now <= SOON_MS) {
      const minutes = Math.max(0, Math.round((startMs(next) - now) / 60000));
      setStatus("soon", T("status.starting_soon", "Starting soon"), minutes === 0 ? T("status.title_starting", "{title} is starting", { title: next.title })
        : TN("status.title_starts_in", minutes, "{title} starts in {n} minute", "{title} starts in {n} minutes", { title: next.title }),
        T("status.time_range", "{start} to {end}", { start: fmtTime(new Date(next.start_time)), end: fmtTime(new Date(next.end_time)) }));
    } else if (next) {
      setStatus("free", T("tv.available", "Available"), T("status.free_until", "Free until {time}", { time: fmtTime(new Date(next.start_time)) }), T("status.next", "Next: {title}", { title: next.title }));
    } else {
      setStatus("free", T("tv.available", "Available"), cal.connected ? T("status.free_rest_of_day", "Free for the rest of the day") : T("status.free", "Free"),
        cal.connected ? T("status.nothing_else_booked", "Nothing else is booked in here today.") : "");
    }
  }

  // The DVD-style bounce: constant speed, a new brand colour at every edge.
  const bounce = (function () {
    const box = el("bounce-logo");
    let active = false, x = 40, y = 40, dx = 1, dy = 1, colour = 0, last = null, frame = null;
    function paint() {
      box.style.transform = "translate(" + Math.round(x) + "px, " + Math.round(y) + "px)";
      box.style.color = PALETTE[colour];
    }
    function step(ts) {
      if (!active) return;
      const dt = last === null ? 0 : Math.min(0.05, (ts - last) / 1000);
      last = ts;
      const maxX = Math.max(0, window.innerWidth - box.offsetWidth);
      const maxY = Math.max(0, window.innerHeight - box.offsetHeight);
      x += dx * SPEED * dt;
      y += dy * SPEED * dt;
      let hit = false;
      if (x <= 0) { x = 0; dx = 1; hit = true; } else if (x >= maxX) { x = maxX; dx = -1; hit = true; }
      if (y <= 0) { y = 0; dy = 1; hit = true; } else if (y >= maxY) { y = maxY; dy = -1; hit = true; }
      if (hit) colour = (colour + 1) % PALETTE.length;
      paint();
      frame = requestAnimationFrame(step);
    }
    return {
      setActive(on) {
        if (on === active) return;
        active = on;
        last = null;
        if (frame) cancelAnimationFrame(frame);
        frame = null;
        if (active) {
          paint();
          frame = requestAnimationFrame(step);
        }
      },
    };
  })();

  // The logo file is white; inlined with currentColor it can take the bounce colours.
  async function inlineLogo() {
    try {
      const response = await fetch("/static/croom-logo-white.svg");
      if (!response.ok) return;
      const svg = (await response.text()).replace(/<\?xml[^>]*\?>/, "").replace(/#ffffff\b|#fff\b/gi, "currentColor");
      el("bounce-logo").innerHTML = svg;
    } catch (e) {
      // the empty placeholder stays; the page still works
    }
  }

  function tick() {
    el("clock").textContent = fmtTime(new Date());
    el("date").textContent = fmtDate(new Date());
  }

  inlineLogo();
  tick();
  setInterval(tick, 10000);
  refreshStatus();
  refreshEvents();
  setInterval(refreshStatus, STATUS_EVERY_MS);
  setInterval(refreshEvents, EVENTS_EVERY_MS);
})();
