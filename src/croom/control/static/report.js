// Report a problem from the table (spec 2026-12-08 report a problem, section 3.8): an item of Options, and a second button under a failed
// join's error, while the room's Report a problem is on (the status has a `report` block then, and none otherwise). Three steps: what
// is wrong (nine large buttons, eight in a room without Laptop mode), a note (optional, with the on-screen keyboard, 500 characters),
// and Send, after the two sentences that say what goes with the report. Then the answer, in the room's language from the code the room
// gives: sent (with the helpdesk's ticket number when it gives one), not sent yet (the room tries again for an hour), reported a few
// minutes ago, or refused. The page goes back to the screen that opened it after 10 seconds, or at a tap.
(function () {
  "use strict";

  const P = window.croomPage;
  const I18N = window.croomI18n;
  const T = I18N.T, TN = I18N.TN;
  const el = P.el;
  const NOTE_MAX = 500;
  const BACK_AFTER_MS = 10000;

  const CATEGORIES = [
    ["sound", () => T("report.category.sound", "Sound"), "volume"],
    ["camera", () => T("report.category.camera", "Camera"), "video"],
    ["tv", () => T("report.category.tv", "TV"), "tv"],
    ["call", () => T("report.category.call", "Joining or in a call"), "phone-off"],
    ["bookings", () => T("report.category.bookings", "Bookings"), "calendar"],
    ["door_sign", () => T("report.category.door_sign", "Door sign"), "door"],
    ["table_screen", () => T("report.category.table_screen", "Table screen"), "monitor"],
    ["laptop", () => T("report.category.laptop", "Laptop mode"), "laptop"],
    ["other", () => T("report.category.other", "Something else"), "info"],
  ];

  let step = "what";       // what, note, send, sending, answer
  let category = "";
  let answer = "";         // the answer's words
  let answerKind = "";     // ok, wait or refused: the answer's colour
  let returnTo = "idle";   // the view that opened the steps
  let backTimer = null;
  let laptopOn = false;

  const reportOf = (s) => (s && s.report && s.report.on ? s.report : null);

  function minutesAgo(iso) {
    const at = Date.parse(iso || "");
    return Number.isFinite(at) ? Math.max(1, Math.round((Date.now() - at) / 60000)) : 1;
  }

  // The answer to a POST, in words: the code the room gives, worded here
  function wordsOf(data, status) {
    if (data.sent) {
      answerKind = "ok";
      return data.ticket ? T("report.sent_ticket", "Sent. Ticket {ticket}.", { ticket: data.ticket }) : T("report.sent", "Sent.");
    }
    if (data.retrying || data.code === "retrying") {
      answerKind = "wait";
      return T("report.retrying", "Not sent yet: the room tries again for an hour.");
    }
    answerKind = "refused";
    if (data.code === "too_soon") {
      answerKind = "wait";
      const n = minutesAgo(data.last && data.last.at);
      const ticket = data.last && data.last.ticket;
      return ticket ? TN("report.too_soon_ticket", n, "Reported {n} minute ago (ticket {ticket}).", "Reported {n} minutes ago (ticket {ticket}).", { ticket: ticket })
        : TN("report.too_soon", n, "Reported {n} minute ago.", "Reported {n} minutes ago.");
    }
    if (data.code === "day_limit") return T("report.day_limit", "Not sent: this room has sent all the reports it may today. Tell IT another way.");
    if (data.code === "off") return T("report.off", "Report a problem is off in this room.");
    if (data.code === "refused") return T("report.refused", "Not sent: the helpdesk refused it. Tell IT.");
    return status ? T("report.failed", "Not sent: the room could not send it. Tell IT.") : T("report.no_answer", "Not sent: the room did not answer. Try again.");
  }

  async function send() {
    if (step !== "send") return;
    step = "sending";
    draw();
    let data = {}, status = 0;
    try {
      const response = await fetch("/api/report", { method: "POST", headers: { "Content-Type": "application/json" },
                                                     body: JSON.stringify({ category: category, note: el("report-note").value.slice(0, NOTE_MAX) }) });
      status = response.status;
      try { data = await response.json(); } catch (e) { data = {}; }
    } catch (e) {
      data = {};
    }
    answer = wordsOf(data, status);
    step = "answer";
    draw();
    clearTimeout(backTimer);
    backTimer = setTimeout(close, BACK_AFTER_MS);
    P.refreshStatus();
  }

  function open() {
    returnTo = P.view() === "options" ? "options" : "idle";
    step = "what";
    category = "";
    answer = "";
    el("report-note").value = "";
    clearTimeout(backTimer);
    P.setView("report");
    draw();
  }

  function close() {
    clearTimeout(backTimer);
    backTimer = null;
    if (P.view() === "report") P.setView(returnTo);
    step = "what";
  }

  function choose(key) {
    category = key;
    step = "note";
    draw();
  }

  function draw() {
    const kicker = el("report-kicker"), headline = el("report-headline");
    kicker.textContent = T("report.title", "Report a problem");
    const grid = el("report-grid");
    grid.hidden = step !== "what";
    el("report-note-form").hidden = step !== "note";
    el("report-words").hidden = step !== "send" && step !== "sending";
    const message = el("report-message");
    message.textContent = step === "answer" ? answer : step === "sending" ? T("report.sending", "Sending…") : "";
    message.dataset.kind = step === "answer" ? answerKind : "";
    const specs = [];
    if (step === "what") {
      headline.textContent = T("report.what", "What is wrong?");
      const shown = CATEGORIES.filter(([key]) => key !== "laptop" || laptopOn);
      const drawn = shown.map(([key]) => key).join(" ");
      if (grid.dataset.drawn !== drawn || grid.dataset.lang !== document.documentElement.lang) {
        grid.dataset.drawn = drawn;
        grid.dataset.lang = document.documentElement.lang;
        grid.replaceChildren(...shown.map(([key, words, icon]) => {
          const b = P.button(words(), "quiet report-category", () => choose(key), false, icon);
          b.dataset.category = key;
          return b;
        }));
      }
    } else if (step === "note") {
      headline.textContent = T("report.note_title", "Anything to add? You can skip this.");
      specs.push({ label: T("report.skip", "Skip"), className: "quiet", icon: "right", onClick: () => { el("report-note").value = ""; step = "send"; draw(); } });
      specs.push({ label: T("report.next", "Next"), className: "primary", icon: "right", onClick: () => { step = "send"; draw(); } });
    } else if (step === "send" || step === "sending") {
      headline.textContent = T("report.send_title", "Send the report to IT?");
      specs.push({ label: T("common.cancel", "Cancel"), className: "quiet", icon: "x-circle", onClick: close, disabled: step === "sending" });
      specs.push({ label: T("report.send", "Send"), className: "primary", icon: "check", onClick: send, disabled: step === "sending" });
    } else {
      headline.textContent = T("report.title", "Report a problem");
      specs.push({ label: T("common.done", "Done"), className: "primary", icon: "check", onClick: close });
    }
    const row = el("report-actions");
    row.replaceChildren(...specs.map((s) => P.button(s.label, "report-action " + s.className, s.onClick, s.disabled, s.icon)));
  }

  // The note's form: the keyboard's Done (data-keyboard="report") and the browser's Enter send it to the next step
  el("report-note").maxLength = NOTE_MAX;
  el("report-note-form").addEventListener("submit", (e) => {
    e.preventDefault();
    if (step === "note") { step = "send"; draw(); }
  });
  // The item of Options, put in the menu only while Report a problem is on (after Settings, the menu's last)
  const item = P.button(T("report.title", "Report a problem"), "quiet menu-item", open, false, "message");
  item.id = "open-report";
  el("back-from-report").addEventListener("click", () => {
    if (step === "note") { step = "what"; draw(); return; }
    if (step === "send") { step = "note"; draw(); return; }
    close();
  });
  // A tap on the answer goes back at once
  el("report-message").addEventListener("click", () => { if (step === "answer") close(); });

  P.onRender((s) => {
    const on = Boolean(reportOf(s));
    laptopOn = Boolean(s && s.laptop && s.laptop.enabled);
    const menu = document.querySelector(".view[data-view='options'] .menu");
    if (on && item.parentNode !== menu) menu.append(item);
    else if (!on && item.parentNode) item.remove();
    item.disabled = false;
    if (!on && P.view() === "report" && step !== "answer") close();
  });
  // Under a failed join's error: a second way in
  P.addErrorActions((s) => (reportOf(s) ? [{ id: "report", label: T("report.title", "Report a problem"), className: "quiet", icon: "message", onClick: open }] : []));
  P.onViewChange((name) => { if (name !== "report") { clearTimeout(backTimer); backTimer = null; } });

  // The tests' hold on the steps
  window.croomReport = { open: open, close: close, step: () => step };
})();
