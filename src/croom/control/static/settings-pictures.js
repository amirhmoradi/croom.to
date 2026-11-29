// Settings › Door sign pictures (spec 2026-11-29 door sign photos), behind the PIN as every Settings page is: the room's own
// photographs for the door sign. Add pictures takes files from this browser (a laptop's or a phone's own), several at once, and sends
// them one after another; the agent decodes each and keeps it as a JPEG of its own making, or refuses it in words, which the page
// shows beside the file's name. The pictures are tiles: a tap on one puts it on the door sign (the one there is marked On the sign),
// Remove under it takes it out of the room at the second tap.
//
// The table screen has no photographs on it and no way to choose a file, so on the kiosk the page shows the pictures, with their
// Remove, and says where to add them from instead of offering Add pictures.
//
// Which picture is on the sign is the room's everyday setting (sign_background), chosen outside the PIN under Options > Door sign as
// well: this page changes it through the same route, and tells the room page, so that both screens agree.
(function () {
  "use strict";
  const S = window.croomSettings;
  const P = window.croomPage;

  const ROUTE = "/api/settings/sign-pictures";
  const ACCEPT = "image/jpeg,image/png,image/webp";
  const HELP = "Photographs of your own behind the door sign: JPEG, PNG or WebP, up to 20 MB each. The room keeps up to 12 and makes " +
    "each one smaller to fit a sign. Everyone who passes the door sees them.";
  const NONE = "No pictures of your own yet";
  const TAP = "Tap a picture to put it on the door sign";
  const TOO_LARGE = "This file is too large: a picture is 20 MB at most";
  const AGAIN = "Tap again to remove";
  const ON_THE_SIGN = "On the sign";

  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function button(label, className, icon) {
    const b = make("button", "button " + (className || "quiet"));
    b.type = "button";
    if (icon) P.labelWithIcon(b, label, icon);
    else b.textContent = label;
    P.keepFocus(b);
    return b;
  }
  const plural = (n, word) => n + " " + word + (n === 1 ? "" : "s");

  // Where this page is, for the table screen's line about a laptop or a phone: nothing when the kiosk reaches the room as localhost.
  function roomAddress() {
    const host = window.location.hostname;
    return /^(localhost|127\.|\[?::1\]?$)/.test(host) ? "" : window.location.origin + "/";
  }

  function draw(host) {
    let gone = false;
    let state = null;      // the agent's answer: { pictures, limit, max_bytes, background }
    let busy = false;      // pictures are being sent, or one is being removed
    let asking = null;     // the Remove that has had its first tap: { key, until }
    let askTimer = null;

    const root = make("div", "tool-page pictures-page");
    const help = make("p", "tool-note pictures-help", HELP);
    const bar = make("div", "tool-bar pictures-bar");
    const add = button("Add pictures", "primary pictures-add", "image");
    const file = make("input", "visually-hidden pictures-file");
    file.type = "file";
    file.accept = ACCEPT;
    file.multiple = true;
    file.tabIndex = -1;
    file.setAttribute("aria-hidden", "true");
    const count = make("p", "pictures-count");
    const message = make("p", "message pictures-message");
    message.setAttribute("role", "status");
    bar.append(add, count, message);
    const elsewhere = make("p", "tool-note pictures-elsewhere");
    const refusals = make("div", "pictures-refusals");
    refusals.setAttribute("role", "alert");
    const grid = make("div", "pictures-grid");
    grid.setAttribute("role", "group");
    grid.setAttribute("aria-label", "The room's own pictures");
    root.append(help, bar, file, elsewhere, refusals, grid);
    host.append(root);

    if (P.kiosk) {
      const address = roomAddress();
      add.hidden = true;
      elsewhere.textContent = "To add pictures, open the room page on a laptop or a phone on the office network" +
        (address ? " (" + address + ")" : "") + ", then Options, Settings, Door sign pictures.";
    } else {
      elsewhere.hidden = true;
    }

    const say = (words, ok) => { message.textContent = words || ""; message.classList.toggle("ok", Boolean(ok)); };
    function refuse(lines) {
      refusals.replaceChildren(...lines.map((line) => make("p", "setting-error", line)));
    }

    function tile(picture, n) {
      const box = make("div", "picture-tile");
      box.dataset.key = picture.key;
      const current = state.background === picture.key;
      const use = make("button", "picture-use");
      use.type = "button";
      use.disabled = busy;
      use.setAttribute("aria-pressed", String(current));
      use.setAttribute("aria-label", "Picture " + (n + 1) + (current ? ", on the door sign" : ": put it on the door sign"));
      P.keepFocus(use);
      const image = make("img");
      image.alt = "";
      image.decoding = "async";
      image.src = picture.small;
      use.append(image);
      if (current) use.append(make("span", "picture-mark", ON_THE_SIGN));
      use.addEventListener("click", () => choose(picture.key));
      const confirming = asking && asking.key === picture.key && Date.now() < asking.until;
      const remove = button(confirming ? AGAIN : "Remove", (confirming ? "danger" : "quiet") + " picture-remove");
      remove.disabled = busy;
      remove.setAttribute("aria-label", (confirming ? AGAIN + ": picture " : "Remove picture ") + (n + 1));
      remove.addEventListener("click", () => removeTapped(picture.key));
      box.append(use, remove);
      return box;
    }

    function render() {
      if (gone || !state) return;
      const pictures = state.pictures || [];
      count.textContent = pictures.length + " of " + state.limit;
      add.disabled = busy || pictures.length >= state.limit;
      if (!pictures.length) grid.replaceChildren(make("p", "tool-note pictures-none", NONE));
      else grid.replaceChildren(...pictures.map(tile));
    }

    // What the agent answered becomes what the page shows, and the room page is told: its own door sign screen lists these pictures
    // too, from the status.
    function took(answer) {
      state = { pictures: answer.pictures || [], limit: answer.limit, max_bytes: answer.max_bytes, background: answer.background };
      if (answer.settings) P.model.settings = answer.settings;
      render();
      P.refreshStatus();
    }

    // The room's pictures, asked for when the page opens. After a refusal (`quiet`) they are asked for again, since the room may
    // not be as the page shows it, and the refusal's words stay on the screen: they are what the person needs to read.
    async function load(quiet) {
      if (!quiet) say("Looking at the room's pictures…", true);
      try {
        const answer = await S.api(ROUTE);
        if (gone) return;
        took(answer);
        if (!quiet) say(state.pictures.length ? TAP : "", true);
      } catch (e) {
        if (gone || e.locked) return;
        say(e.message);
      }
    }

    // The files chosen, sent one after another: the agent makes one picture at a time. A file the agent refuses is named with the
    // agent's words; the others go on. The room being full ends the run, since every file after it would be told the same. The
    // page's return to the idle screen (ten minutes without a tap, which would lock Settings under the run) waits until it is over.
    async function send(files) {
      if (busy || !state) return;
      P.holdIdleReturn(true);
      try {
        await sendEach(files);
      } finally {
        P.holdIdleReturn(false);
      }
    }

    async function sendEach(files) {
      busy = true;
      refuse([]);
      render();
      const refused = [];
      let added = 0, had = 0;
      for (let n = 0; n < files.length; n++) {
        if (gone) return;
        const chosen = files[n];
        say("Adding " + (n + 1) + " of " + files.length + "…", true);
        if (chosen.size > state.max_bytes) { refused.push(chosen.name + ": " + TOO_LARGE); continue; }
        const form = new FormData();
        form.append("file", chosen, "picture");   // the file's own name stays here: the room has no use for it
        try {
          const answer = await S.upload(ROUTE, form);
          if (gone) return;
          if (answer.added) added += 1; else had += 1;
          took(answer);
        } catch (e) {
          if (gone || e.locked) return;
          refused.push(chosen.name + ": " + e.message);
          if (e.status === 409) {
            if (files.length - n - 1) refused.push(plural(files.length - n - 1, "more file") + " not sent");
            break;
          }
        }
      }
      busy = false;
      const parts = [];
      if (added) parts.push("Added " + plural(added, "picture"));
      if (had) parts.push(plural(had, "picture") + " the room had already");
      say(parts.length ? parts.join(", ") + ". " + TAP : "", true);
      refuse(refused);
      render();
    }

    async function choose(key) {
      if (busy || !state || state.background === key) return;
      try {
        const settings = await P.post("/api/settings", { sign_background: key });
        if (gone) return;
        state.background = settings.sign_background;
        P.model.settings = settings;
        say("On the door sign within a few seconds", true);
      } catch (e) {
        if (gone) return;
        say(e.message);
        load(true);   // the picture may have been removed at another screen
      }
      render();
    }

    function removeTapped(key) {
      if (busy) return;
      clearTimeout(askTimer);
      if (!(asking && asking.key === key && Date.now() < asking.until)) {
        asking = { key: key, until: Date.now() + P.CONFIRM_MS };
        askTimer = setTimeout(() => { asking = null; render(); }, P.CONFIRM_MS + 50);
        render();
        return;
      }
      asking = null;
      remove(key);
    }

    async function remove(key) {
      busy = true;
      refuse([]);
      render();
      const wasOnTheSign = state.background === key;
      try {
        const answer = await S.post(ROUTE + "/" + encodeURIComponent(key) + "/remove", {});
        if (gone) return;
        busy = false;
        took(answer);
        say(wasOnTheSign ? "Removed. The door sign is back on Austin skyline" : "Removed", true);
      } catch (e) {
        if (gone || e.locked) return;
        busy = false;
        say(e.message);
        load(true);
      }
    }

    add.addEventListener("click", () => { file.value = ""; file.click(); });
    file.addEventListener("change", () => {
      const files = Array.from(file.files || []);
      if (files.length) send(files);
    });

    load();
    return () => { gone = true; clearTimeout(askTimer); };
  }

  S.define("pictures", draw);
})();
