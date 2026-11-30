// The trust page (spec 2026-11-29 HTTPS on the room's pages, section 5.3): what the room says of its HTTPS, from /api/https, put
// into the page. Every address comes from the room; nothing here is typed.
(function () {
  "use strict";
  const el = (id) => document.getElementById(id);

  function link(url) {
    const a = document.createElement("a");
    a.href = url;
    a.textContent = url;
    return a;
  }

  function show(answer) {
    const state = el("state");
    if (!answer.on) {
      state.textContent = "This room has no HTTPS now. " + (answer.problem || "");
      state.dataset.kind = "off";
      el("steps").hidden = true;
      return;
    }
    state.textContent = answer.secure
      ? "This page came to you over HTTPS."
      : "This page came to you over plain HTTP: it is not encrypted.";
    state.dataset.kind = answer.secure ? "secure" : "plain";
    el("plain-warning").hidden = Boolean(answer.secure);
    el("fingerprint").textContent = answer.fingerprint || "";
    const urls = el("urls");
    urls.replaceChildren();
    for (const url of answer.urls || []) {
      if (urls.childNodes.length) urls.append(document.createElement("br"));
      urls.append(link(url));
    }
    if (!urls.childNodes.length) urls.textContent = "The room has no address on the network yet.";
    el("steps").hidden = false;
  }

  async function ask() {
    try {
      const response = await fetch("/api/https", { cache: "no-store" });
      if (!response.ok) throw new Error("status " + response.status);
      show(await response.json());
    } catch (e) {
      el("state").textContent = "Can't reach the room";
      el("state").dataset.kind = "off";
    }
  }
  ask();
})();
