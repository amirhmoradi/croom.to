// The notes of one meeting (spec 2026-11-30 AI in the room, section 9 point 9). The server wrote what the link opens into the page
// (#notes-data): the notes and the words, that they will be here when the meeting is over, or that there are none. Everything is
// written as text, never as markup. Copy and Download use what the page holds; Delete now asks the room to delete the file.
(function () {
  "use strict";

  const WAIT_MS = 20000;
  const CONFIRM_MS = 5000;
  const el = (id) => document.getElementById(id);
  const I18N = window.croomI18n;
  const T = I18N.T;
  const data = JSON.parse((el("notes-data") || {}).textContent || "{}");
  const fmtTime = (d) => (!I18N.english ? I18N.time(d) : d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }));
  const fmtDay = (d) => (I18N.english ? d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })
    : I18N.date(d, { weekday: "long", month: "long", day: "numeric" }));
  const NO_NOTES = {
    no_words: T("notes.none.no_words", "No words were heard in the recording, so there are no notes."),
    speech_failed: T("notes.none.speech_failed", "The speech service could not turn the recording into words within an hour. The recording was deleted."),
    model_failed: T("notes.none.model_failed", "The language model could not write the notes within an hour. The recording was deleted."),
    read_part: T("notes.none.read_part", "The model read only the first part of the meeting: its context length must be raised."),
    too_long: T("notes.none.too_long", "The meeting's words are longer than the model's context: its context length must be raised."),
    declined: T("notes.none.declined", "The model declined to write the notes."),
    cut_short: T("notes.none.cut_short", "The model's notes stopped at its length limit, before their end."),
  };

  el("room").textContent = data.room || "";
  document.body.dataset.state = data.state || "none";

  function show(id) {
    for (const name of ["waiting", "none", "deleted", "notes"]) el(name).hidden = name !== id;
  }

  // The notes as the model wrote them: a line that starts with # is a heading, one that starts with - or * an item; the rest are
  // paragraphs. Text only.
  function drawNotes(text) {
    const holder = el("notes-text");
    holder.replaceChildren();
    let list = null;
    for (const raw of String(text || "").split("\n")) {
      const line = raw.trim();
      if (!line) { list = null; continue; }
      const heading = line.match(/^#{1,6}\s*(.*)$/);
      const item = line.match(/^(?:[-*•]|\d+[.)])\s+(.*)$/);
      if (heading) {
        list = null;
        const h = document.createElement("h2");
        h.textContent = heading[1].replace(/\*\*/g, "");
        holder.append(h);
      } else if (item) {
        if (!list) { list = document.createElement("ul"); holder.append(list); }
        const li = document.createElement("li");
        li.textContent = item[1].replace(/\*\*/g, "");
        list.append(li);
      } else {
        list = null;
        const p = document.createElement("p");
        p.textContent = line.replace(/\*\*/g, "");
        holder.append(p);
      }
    }
  }

  // Where the words were heard: the room's microphone, or, in a call (phase 3), what the room's speaker played
  // (spec 2026-12-08: a line of the Jitsi server's own transcription has the name the person typed in the call, beside the mark)
  const mark = (w) => (w.where === "On the call" ? T("notes_page.on_the_call", "On the call") : T("notes_page.in_the_room", "In the room"))
    + (w.who ? ", " + w.who : "");
  // Where the words came from: this room's recording, or the Jitsi server's own transcription (spec 2026-12-08)
  const caution = () => (data.transcribed_by
    ? T("notes_page.caution_server", "Written by a language model from the transcription made by {server}. Check it against what you remember.", { server: data.transcribed_by })
    : T("notes_page.caution", "Written by a language model from this room's recording. Check it against what you remember."));

  function drawWords(words) {
    el("words-section").hidden = !words.length;
    el("words").replaceChildren(...words.map((w) => {
      const li = document.createElement("li");
      const at = document.createElement("span");
      at.className = "at";
      at.textContent = I18N.digits(w.at) + " · " + mark(w);
      const said = document.createElement("span");
      said.className = "said";
      said.textContent = w.text;
      li.append(at, said);
      return li;
    }));
  }

  // Phase 4: the stretches in which the room found no speech, so that nothing of them was sent to the speech service
  const silentLine = (s) => (s.where === "On the call"
    ? T("notes_page.silent_call", "From {from} to {to} no speech was heard on the call, so nothing of it was sent.", { from: I18N.digits(s.at), to: I18N.digits(s.until) })
    : T("notes_page.silent_room", "From {from} to {to} no speech was heard in the room, so nothing of it was sent.", { from: I18N.digits(s.at), to: I18N.digits(s.until) }));

  function drawSilent(silent) {
    el("silent").hidden = !silent.length;
    el("silent").replaceChildren(...silent.map((s) => {
      const li = document.createElement("li");
      li.textContent = silentLine(s);
      return li;
    }));
  }

  // Phase 4: what became of the copy mailed to the booking's organizer, when one was asked for (never to whom)
  function drawMail(mail) {
    const line = el("mail");
    line.hidden = !mail;
    if (!mail) return;
    if (mail.state === "sending") {
      line.textContent = T("notes_page.mail_sending", "The notes are being mailed to the booking's organizer through {host}.", { host: mail.host });
    } else if (mail.state === "sent") {
      line.textContent = T("notes_page.mail_sent", "A copy was mailed to the booking's organizer through {host}. The room cannot delete that copy.", { host: mail.host });
    } else {
      line.textContent = T("notes_page.mail_failed", "The notes could not be mailed to the booking's organizer through {host}. They are still here until they are deleted.", { host: mail.host })
        + I18N.gap + mailWhy(mail.code);
    }
  }

  // 2026-12-08: what became of the copy sent to the destination Settings names, when one was asked for
  function drawSend(send) {
    const line = el("send");
    line.hidden = !send;
    if (!send) return;
    if (send.state === "sending") {
      line.textContent = T("notes_page.send_sending", "The notes are being sent to {host}.", { host: send.host });
    } else if (send.state === "sent") {
      line.textContent = T("notes_page.send_sent", "A copy was sent to {host}. The room cannot delete that copy.", { host: send.host });
    } else {
      line.textContent = T("notes_page.send_failed", "The notes could not be sent to {host}. They are still here until they are deleted.", { host: send.host })
        + I18N.gap + sendWhy(send.code);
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

  function asText() {
    const lines = [data.room ? data.room + " · " + T("notes_page.title", "Meeting notes") : T("notes_page.title", "Meeting notes"), "",
      caution(), "",
      data.notes || ""];
    if ((data.silent || []).length) {
      lines.push("");
      for (const s of data.silent) lines.push(silentLine(s));
    }
    if ((data.words || []).length) {
      lines.push("", T("notes_page.what_was_said", "What was said"), "");
      for (const w of data.words) lines.push(w.at + " " + mark(w) + ": " + w.text);
    }
    return lines.join("\n") + "\n";
  }

  const say = (words) => { el("message").textContent = words; };

  if (data.state === "waiting") {
    show("waiting");
    setTimeout(() => location.reload(), WAIT_MS);
  } else if (data.state === "none") {
    show("none");
    el("none-why").textContent = NO_NOTES[data.reason] || "";
  } else if (data.state === "notes") {
    show("notes");
    if (data.transcribed_by) document.querySelector("#notes .caution").textContent = caution();
    if (data.written_at) el("when").textContent = fmtDay(new Date(data.written_at));
    if (data.delete_at) {
      const at = new Date(data.delete_at);
      el("delete-at").textContent = T("notes_page.deleted_at", "They are deleted from the room computer on {day} at {time}.", { day: fmtDay(at), time: fmtTime(at) });
    }
    drawMail(data.mail);
    drawSend(data.send);
    drawNotes(data.notes);
    drawSilent(data.silent || []);
    drawWords(data.words || []);
  } else {
    show("none");
  }

  el("copy").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(asText());
      say(T("notes_page.copied", "Copied."));
    } catch (e) {
      const range = document.createRange();
      range.selectNodeContents(el("notes"));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      say(T("notes_page.select", "Selected: copy it with your device's Copy."));
    }
  });

  el("download").addEventListener("click", () => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([asText()], { type: "text/plain;charset=utf-8" }));
    link.download = "meeting-notes.txt";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  });

  let askedAt = 0;
  el("delete").addEventListener("click", async () => {
    const button = el("delete");
    if (Date.now() - askedAt > CONFIRM_MS) {
      askedAt = Date.now();
      button.textContent = T("notes_page.delete_ask", "Tap again to delete");
      setTimeout(() => { if (Date.now() - askedAt >= CONFIRM_MS) button.textContent = T("notes_page.delete", "Delete now"); }, CONFIRM_MS + 50);
      return;
    }
    askedAt = 0;
    button.disabled = true;
    try {
      const response = await fetch(location.pathname + "/delete", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}",
                                                                   referrerPolicy: "no-referrer", cache: "no-store" });
      if (!response.ok) throw new Error(String(response.status));
      data.notes = "";
      data.words = [];
      el("notes-text").replaceChildren();
      el("words").replaceChildren();
      show("deleted");
    } catch (e) {
      button.disabled = false;
      button.textContent = T("notes_page.delete", "Delete now");
      say(T("notes_page.not_deleted", "The notes could not be deleted: try again."));
    }
  });
})();
