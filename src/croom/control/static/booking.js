// Book the room and Use now (spec 2026-10-25), the same steps on the door sign and the room page: each page gives the steps a
// place of its own (a host element) and styles them, and this draws them there.
//
// Book: a day (today and the six after it), then one of its open start times, then a name and a length from a list in steps of
// 15 minutes, as long as the time allows. Use now: a name and a length, from this minute. The room keeps what is booked here
// and sends it to the room's calendar (Google Calendar, or a Microsoft 365 room mailbox, which people know as Outlook), so a room
// with its calendar out of reach books all the same, and says so.
//
// Left alone for a minute the steps close; the page decides what shows then. Cancel is the pages' own button, and End now the room
// page's alone, each with a second tap to confirm (confirmButton).
(function () {
  "use strict";

  const IDLE_MS = 60 * 1000;
  const DONE_MS = 4000;          // how long "Booked" stays before the steps close by themselves
  const CONFIRM_MS = 4000;       // how long End now and Cancel wait for their second tap

  // The room's language (i18n.js, spec 2026-11-29 room screens languages): every word by its key, with its English beside it, and in
  // another language than English the language's own times and dates.
  const I18N = window.croomI18n;
  const T = I18N.T, TN = I18N.TN;
  const fmtTime = (d) => (!I18N.english ? I18N.time(d) : d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }).replace(/\s+(?=[AP]M$)/, " "));
  const DAY = { weekday: "long", month: "short", day: "numeric" };
  const fmtDay = (d) => (I18N.english ? d.toLocaleDateString("en-US", DAY) : I18N.date(d, DAY));
  const dayOf = (iso) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d); };
  function fmtLength(minutes) {
    const h = Math.floor(minutes / 60), m = minutes % 60;
    if (!h) return TN("booking.length_minutes", m, "{n} min", "{n} min");
    if (!m) return TN("booking.length_hours", h, "{n} hour", "{n} hours");
    return T("booking.length_hours_minutes", "{h} hr {m} min", { h: h, m: m });
  }
  // A day of the steps by its place in the week the room offers (today first): Today, Tomorrow, then the day's name; in English the
  // room's own words, as they always were.
  function dayName(day, n, long) {
    if (I18N.english) return long || day.label === "Today" || day.label === "Tomorrow" ? day.label : day.label.slice(0, 3);
    return n === 0 ? T("booking.today", "Today") : n === 1 ? T("booking.tomorrow", "Tomorrow") : I18N.weekday(day.date, long);
  }

  // The refusals a person meets at the screens come with a code beside the room's English words (croom.calendar.bookings): in another
  // language the page words the code, and a code it does not know shows the English.
  const REFUSALS = {
    name_missing: () => T("booking.refused.name_missing", "Type your name or the meeting's name"),
    name_too_long: () => T("booking.refused.name_too_long", "The name is too long"),
    not_open: () => T("booking.refused.not_open", "That time is not open for booking"),
    slot_taken: () => T("booking.refused.slot_taken", "That time is already booked"),
    booked_now: () => T("booking.refused.booked_now", "The room is booked now or very soon"),
    duration: () => T("booking.refused.duration", "Choose a duration the time allows"),
    unknown: () => T("booking.refused.unknown", "That booking was not made at this room's screens"),
    ended: () => T("booking.refused.ended", "That booking has already ended"),
    meeting_ended: () => T("booking.refused.meeting_ended", "That meeting has already ended"),
    not_started: () => T("booking.refused.not_started", "That meeting has not started yet"),
    started: () => T("booking.refused.started", "That booking has started: end it instead"),
    not_in_calendar: () => T("booking.refused.not_in_calendar", "That meeting is not in the room's calendar"),
  };
  const refusal = (data) => (!I18N.english && data.code && REFUSALS[data.code] ? REFUSALS[data.code]() : data.error);

  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  async function call(path, options) {
    const init = Object.assign({ headers: { "Content-Type": "application/json" } }, options || {});
    const response = await fetch(path, init);
    let data = {};
    try { data = await response.json(); } catch (e) { data = {}; }
    if (!response.ok) throw new Error(refusal(data) || T("booking.went_wrong", "Something went wrong ({status}). Try again.", { status: String(response.status) }));
    return data;
  }

  // The steps, in `host`. options: mode ("book" or "now"), source ("door sign" or "room page"), now (the status's booking.now: what
  // Use now offers and until when), onClose(changed) (the steps are done, or given up: changed says a booking was made), and
  // field(input) (the page's hold on the name field, for its own keyboard).
  function open(host, options) {
    const state = { mode: options.mode, days: [], date: null, starts: null, chosen: null, busy: false, closed: false };
    const laptop = state.mode === "laptop";   // Laptop mode (spec 2026-10-27): a length only, sent to /api/laptop
    let idleTimer = null;
    let doneTimer = null;

    const root = make("div", "bk");
    root.dataset.mode = state.mode;
    const head = make("div", "bk-head");
    const title = make("h2", "bk-title", laptop ? T("booking.laptop_title", "Use a laptop for") : state.mode === "now" ? T("booking.now_title", "Use the room now") : T("booking.book_title", "Book the room"));
    const back = make("button", "button quiet bk-back", T("common.back", "Back"));
    back.type = "button";
    head.append(title, back);
    const days = make("div", "bk-days");
    days.setAttribute("role", "group");
    days.setAttribute("aria-label", T("booking.day", "Day"));
    const times = make("div", "bk-times");
    times.setAttribute("role", "group");
    times.setAttribute("aria-label", T("booking.start_time", "Start time"));
    const note = make("p", "bk-note");
    note.setAttribute("role", "status");

    const form = make("form", "bk-form");
    form.hidden = true;
    const when = make("p", "bk-when");
    const nameLabel = make("label", "bk-label", T("booking.name", "Your name or the meeting's name"));
    const name = make("input", "bk-name");
    Object.assign(name, { type: "text", maxLength: 60, autocomplete: "off", spellcheck: false });
    name.setAttribute("autocapitalize", "words");
    name.dataset.keyboard = "name";
    nameLabel.append(name);
    nameLabel.hidden = laptop;
    const lengthLabel = make("label", "bk-label", T("booking.length", "How long"));
    const length = make("select", "bk-length");
    lengthLabel.append(length);
    const actions = make("div", "bk-actions");
    const submit = make("button", "button primary bk-submit", laptop ? T("booking.laptop_submit", "Switch to laptop") : state.mode === "now" ? T("booking.start", "Start") : T("booking.book", "Book"));
    submit.type = "submit";
    const change = make("button", "button quiet bk-change", T("booking.change_time", "Change time"));
    change.type = "button";
    change.hidden = state.mode !== "book";
    actions.append(submit, change);
    const error = make("p", "bk-error");
    error.setAttribute("role", "alert");
    form.append(when, nameLabel, lengthLabel, actions, error);
    const done = make("p", "bk-done");
    done.setAttribute("role", "status");
    done.hidden = true;
    root.append(head, days, times, note, form, done);
    host.replaceChildren(root);
    host.hidden = false;
    if (options.field) options.field(name);

    function close(changed) {
      if (state.closed) return;
      state.closed = true;
      clearTimeout(idleTimer);
      clearTimeout(doneTimer);
      host.removeEventListener("pointerdown", arm, true);
      host.replaceChildren();
      host.hidden = true;
      if (options.onClose) options.onClose(Boolean(changed));
    }
    function arm() {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => close(false), IDLE_MS);
    }
    host.addEventListener("pointerdown", arm, true);
    arm();
    back.addEventListener("click", () => {
      if (!done.hidden) close(true);                                                    // Done, after a booking
      else if (state.mode === "book" && !form.hidden && !state.busy) showTimes();      // from the name and length, back to the times
      else close(false);
    });
    change.addEventListener("click", showTimes);

    // ends: for Use now, the quarter hour each length ends on (the room rounds a length to the nearest one: at 12:03, 30 min is until 12:30).
    function fillLengths(minutes, ends) {
      length.replaceChildren(...minutes.map((m, i) => {
        const o = make("option", "", fmtLength(m) + (ends && ends[i] ? " \u00b7 " + T("booking.until", "until {time}", { time: fmtTime(new Date(ends[i])) }) : ""));
        o.value = String(m);
        return o;
      }));
      length.value = String(minutes.includes(30) ? 30 : minutes[minutes.length - 1]);
    }

    function showForm() {
      days.hidden = times.hidden = true;
      note.textContent = "";
      form.hidden = false;
      error.textContent = "";
      name.focus({ preventScroll: true });
    }

    function showTimes() {
      form.hidden = true;
      days.hidden = times.hidden = false;
      error.textContent = "";
      loadDay(state.date);
    }

    function drawDays() {
      days.replaceChildren(...state.days.map((day, n) => {
        const b = make("button", "button quiet bk-day", dayName(day, n, false));
        b.type = "button";
        b.setAttribute("aria-label", dayName(day, n, true) + ", " + fmtDay(dayOf(day.date)));
        b.setAttribute("aria-pressed", String(day.date === state.date));
        const short = { month: "short", day: "numeric" };
        const date = make("span", "bk-date", I18N.english ? dayOf(day.date).toLocaleDateString("en-US", short) : I18N.date(dayOf(day.date), short));
        b.append(date);
        b.addEventListener("click", () => { if (day.date !== state.date) loadDay(day.date); });
        return b;
      }));
    }

    function drawTimes() {
      const starts = state.starts || [];
      times.replaceChildren(...starts.map((slot) => {
        const b = make("button", "button quiet bk-time", fmtTime(new Date(slot.start)));
        b.type = "button";
        b.addEventListener("click", () => {
          state.chosen = slot;
          when.textContent = T("booking.when", "{day} at {time}", { day: fmtDay(new Date(slot.start)), time: fmtTime(new Date(slot.start)) });
          fillLengths(slot.durations);
          showForm();
        });
        return b;
      }));
      if (state.starts === null) note.textContent = T("booking.loading", "Loading the open times.");
      else if (!starts.length) note.textContent = state.date === (state.days[0] || {}).date ? T("booking.none_today", "No open times left today.") : T("booking.none_this_day", "No open times this day.");
      else note.textContent = "";
    }

    async function loadDay(date) {
      state.starts = null;
      if (date) state.date = date;
      drawDays();
      drawTimes();
      try {
        const data = await call("/api/bookings/slots" + (state.date ? "?date=" + encodeURIComponent(state.date) : ""));
        if (state.closed) return;
        state.days = data.days || [];
        state.date = data.date;
        state.starts = data.starts || [];
      } catch (e) {
        if (state.closed) return;
        state.starts = [];
        note.textContent = e.message;
        drawDays();
        times.replaceChildren();
        return;
      }
      drawDays();
      drawTimes();
    }

    function finish(data) {
      const b = data.booking;
      const range = T("status.time_range", "{start} to {end}", { start: fmtTime(new Date(b.start_time)), end: fmtTime(new Date(b.end_time)) });
      let words = state.mode === "now" ? T("booking.yours_until", "The room is yours until {time}.", { time: fmtTime(new Date(b.end_time)) })
        : T("booking.booked", "Booked: {title}, {range}.", { title: b.title, range: range });
      // What the calendar is called: Outlook as it is, Google Calendar in the language's own name for it
      const named = data.calendar || "Google Calendar";
      const calendar = named === "Google Calendar" ? T("calendar.google", "Google Calendar") : named;
      if (data.warning) words += I18N.gap + data.warning;
      else if (data.pending && named === "the calendar") {
        // A calendar on the organization's own CalDAV server (spec 2026-12-07 CalDAV): it has no name, and a sentence of its own
        words += I18N.gap + T("booking.pending_calendar", "The calendar can't be reached right now; the room will send it when it can.");
      } else if (data.pending) words += I18N.gap + T("booking.pending", "{calendar} can't be reached right now; the room will send it when it can.", { calendar: calendar });
      form.hidden = true;
      done.textContent = words;
      done.hidden = false;
      back.textContent = T("common.done", "Done");
      clearTimeout(idleTimer);
      doneTimer = setTimeout(() => close(true), DONE_MS + (data.warning || data.pending ? 4000 : 0));
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (state.busy) return;
      const words = name.value.trim();
      if (!laptop && !words) { error.textContent = T("booking.name_missing", "Type your name or the meeting's name."); name.focus({ preventScroll: true }); return; }
      const body = laptop ? { to: "laptop", minutes: Number(length.value) } : { title: words, minutes: Number(length.value), source: options.source };
      if (state.mode === "book") body.start = state.chosen.start;
      state.busy = true;
      submit.disabled = true;
      error.textContent = "";
      try {
        const path = laptop ? "/api/laptop" : state.mode === "now" ? "/api/bookings/now" : "/api/bookings";
        const data = await call(path, { method: "POST", body: JSON.stringify(body) });
        if (laptop) close(true);            // the room page's Laptop screen says the rest
        else finish(data);
      } catch (err) {
        error.textContent = err.message;
      } finally {
        state.busy = false;
        submit.disabled = false;
      }
    });

    if (state.mode === "now" || laptop) {
      const now = options.now || { minutes: [], until: null };
      days.hidden = times.hidden = true;
      when.textContent = now.until ? T("status.free_until", "Free until {time}", { time: fmtTime(new Date(now.until)) }) : T("booking.from_now", "From now");
      fillLengths(now.minutes, now.ends);
      form.hidden = false;
      if (!laptop) name.focus({ preventScroll: true });
    } else {
      loadDay(null);
    }
    return { close: close, root: root };
  }

  // Cancel (and End now): the first tap asks ("Tap again to cancel"), a second within four seconds does it, saying which screen asked
  // (source). The button says what went wrong when the room refuses, and onDone runs after a change was made.
  function confirmButton(button, label, ask, key, change, source, onDone) {
    let armedUntil = 0;
    let resetTimer = null;
    button.textContent = label;
    button.addEventListener("click", async () => {
      if (Date.now() > armedUntil) {
        armedUntil = Date.now() + CONFIRM_MS;
        button.textContent = ask;
        button.classList.add("armed");
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => { button.textContent = label; button.classList.remove("armed"); }, CONFIRM_MS);
        return;
      }
      clearTimeout(resetTimer);
      armedUntil = 0;
      button.disabled = true;
      try {
        await call("/api/bookings/" + encodeURIComponent(key) + "/" + change, { method: "POST", body: JSON.stringify({ source: source }) });
        if (onDone) onDone();
      } catch (err) {
        button.textContent = err.message;
        button.classList.remove("armed");
        resetTimer = setTimeout(() => { button.textContent = label; button.disabled = false; }, CONFIRM_MS);
      }
    });
    return button;
  }

  window.croomBooking = { open: open, confirmButton: confirmButton, fmtLength: fmtLength, refusal: refusal };
})();
