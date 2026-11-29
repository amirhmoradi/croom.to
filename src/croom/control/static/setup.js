// Get started (docs/quick-start.md): on a room's first run, the idle screen lists the few things a single room may want, each with where
// it stands now, read from the room (/api/setup), and each opening the screen that does it: the Settings page behind the PIN, or
// Options > TV. A row says what it is needed for, or that it is optional. The list is the room's, not this screen's: it goes from
// every screen, for good, once the room has joined its first call or someone hides it here (two taps: there is no way back from
// the page), and the TV's first-run screen goes with it.
//
// The rows are built once and changed in place: nothing under a finger is replaced while it has not changed.
(function () {
  "use strict";
  const P = window.croomPage;
  const el = P.el;
  const EVERY_MS = 5000;   // how often the room is asked while the list is on the screen
  const settings = (page) => () => window.croomSettings.open(page);

  const ITEMS = [
    { key: "google", title: "Sign in to Google", why: "Needed to join Google Meet", done: "Signed in", todo: "Not signed in", icon: "video", open: settings("meetings") },
    { key: "zoom", title: "Add Zoom keys", why: "Needed to join Zoom", done: "Added", todo: "Not added", icon: "video", open: settings("meetings") },
    { key: "pin", title: "Choose a Settings PIN", why: "Settings asks you to choose it the first time", done: "Chosen", todo: "Not chosen", icon: "lock", open: settings() },
    { key: "calendar", title: "Connect a calendar", why: "Optional: today's bookings and Join now", done: "Connected", todo: "Not connected", icon: "calendar", open: settings("calendar") },
    { key: "tv", title: "Pair the TV", why: "Optional: turn the TV on and change its input from here", done: "Paired", todo: "Not paired", icon: "tv", open: () => P.setView("tv") },
  ];
  const HIDE = "Hide this list";
  const HIDE_AGAIN = "Tap again to hide it for good";

  const box = el("setup");
  const list = el("setup-list");
  const hide = el("setup-hide");
  const rows = new Map();
  let setup = null;        // the room's last answer
  let askedAt = 0;
  let asking = false;
  let armed = 0;           // until when a second tap on Hide hides the list
  let armTimer = null;

  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  for (const item of ITEMS) {
    const li = make("li", "setup-row");
    const b = make("button", "setup-item");
    b.type = "button";
    b.dataset.item = item.key;
    const words = make("span", "setup-words");
    words.append(make("span", "setup-title", item.title), make("span", "setup-why", item.why));
    const state = make("span", "setup-state");
    b.append(P.icon(item.icon), words, state);
    b.addEventListener("click", item.open);
    li.append(b);
    li.hidden = true;
    list.append(li);
    rows.set(item.key, { li: li, button: b, state: state, item: item });
  }

  const firstRun = () => Boolean(P.model.status && !P.model.offline && P.model.status.setup && P.model.status.setup.first_run);

  // What the room can join now, in a line over the rows: a newcomer's first question.
  function leadWords(items) {
    const meet = items.google === true, zoom = items.zoom === true;
    const offers = [["google" in items, "sign in to Google"], ["zoom" in items, "add Zoom keys"]].filter((o) => o[0]).map((o) => o[1]);
    if (meet && zoom) return "This room can join Google Meet and Zoom calls.";
    if (meet) return "This room can join Google Meet calls.";
    if (zoom) return "This room can join Zoom calls.";
    return offers.length ? "This room cannot join a call yet: " + offers.join(" or ") + " first." : "";
  }

  function draw() {
    const on = firstRun() && Boolean(setup) && setup.first_run !== false;
    box.hidden = !on;
    // With no calendar the Today list has nothing to say that the Calendar row does not: the list has the column to itself.
    const cal = P.model.status && P.model.status.calendar;
    box.parentNode.classList.toggle("setup-only", on && !(cal && (cal.connected || cal.offline_since)));
    if (!on) return;
    const items = setup.items || {};
    for (const [key, row] of rows) {
      const known = key in items;
      row.li.hidden = !known;
      if (!known) continue;
      const done = items[key] === true;
      const words = done ? row.item.done : row.item.todo;
      if (row.state.textContent !== words) row.state.textContent = words;
      row.button.dataset.done = done ? "true" : "false";
    }
    const lead = leadWords(items);
    if (el("setup-lead").textContent !== lead) el("setup-lead").textContent = lead;
    P.labelWithIcon(hide, Date.now() < armed ? HIDE_AGAIN : HIDE, "x-circle");
  }

  async function ask() {
    if (asking) return;
    asking = true;
    askedAt = Date.now();
    try {
      setup = await P.api("/api/setup");
    } catch (e) {
      // keep the last answer: the next look is in a few seconds
    }
    asking = false;
    draw();
  }

  P.onRender(() => {
    if (!firstRun()) { setup = null; armed = 0; draw(); return; }
    if (P.view() === "idle" && Date.now() - askedAt >= EVERY_MS) ask();
    draw();
  });
  // Back on the idle screen (from Settings, from the TV view): what was just done there shows at once.
  P.onViewChange((name) => { if (name === "idle" && firstRun()) ask(); });

  hide.addEventListener("click", async () => {
    el("setup-message").textContent = "";
    if (Date.now() >= armed) {
      armed = Date.now() + P.CONFIRM_MS;
      clearTimeout(armTimer);
      armTimer = setTimeout(() => { armed = 0; draw(); }, P.CONFIRM_MS);
      draw();
      return;
    }
    armed = 0;
    clearTimeout(armTimer);
    hide.disabled = true;
    try {
      await P.post("/api/setup/dismiss", {});
      setup = null;
      await P.refreshStatus();
    } catch (e) {
      el("setup-message").textContent = e.message;
    }
    hide.disabled = false;
    draw();
  });
  P.keepFocus(hide);
})();
