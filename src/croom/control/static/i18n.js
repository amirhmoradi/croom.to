// The words of the room's screens in the room's language (spec 2026-11-29 room screens languages). Loaded first by the room page, the
// door sign and the TV page. The server writes the room's language into <html lang> (and dir="rtl" for Arabic and Persian) and, for any
// language but English, loads that language's catalog (static/i18n-<lang>.js, window.croomCatalog) just before this file.
//
// English is in the code itself: every word is looked up by a key with its English beside it, T("status.free", "Free"), and a key the
// catalog lacks shows its English, never a blank. A sentence is whole, with named places for what changes ("Free until {time}"); a count
// goes through the language's own plural rules, TN(key, count, one, other), where the count is {n}. Times, dates and day names come
// from the browser's Intl in the room's language. In English nothing on the page changes: the pages keep their own English formats.
//
// The markup's words carry their key: data-i18n (the element's text), data-i18n-placeholder and data-i18n-label (its aria-label).
(function () {
  "use strict";

  const root = document.documentElement;
  const lang = root.getAttribute("lang") || "en";
  const english = lang === "en";
  const sent = window.croomCatalog;
  const catalog = !english && sent && sent.lang === lang && sent.words ? sent.words : {};

  const cache = new Map();
  const formatter = (kind, options) => {
    const key = kind + JSON.stringify(options || {});
    if (!cache.has(key)) cache.set(key, kind === "number" ? new Intl.NumberFormat(lang, options) : new Intl.DateTimeFormat(lang, options));
    return cache.get(key);
  };
  const shown = (value) => (typeof value === "number" && !english ? formatter("number").format(value) : String(value));
  const fill = (text, values) => (values ? text.replace(/\{(\w+)\}/g, (all, name) => (name in values ? shown(values[name]) : all)) : text);

  // A word by its key, with its English beside it.
  function T(key, words, values) {
    const own = catalog[key];
    return fill(typeof own === "string" && own ? own : words, values);
  }

  // A sentence with a count in it ({n}): the catalog's form for the language's plural category of the count, or its "other" form; the
  // English when the catalog lacks the key.
  let rules = null;
  function TN(key, count, one, other, values) {
    const all = Object.assign({ n: count }, values);
    const own = catalog[key];
    if (own && typeof own === "object") {
      if (!rules) rules = new Intl.PluralRules(lang);
      const text = own[rules.select(count)] || own.other;
      if (text) return fill(text, all);
    }
    return fill(count === 1 ? one : other, all);
  }

  // A time of day in the language's own form, on one line (a time never splits across lines). Not used for English, whose pages keep
  // their 12-hour form.
  const time = (d) => formatter("date", { hour: "numeric", minute: "2-digit" }).format(d).replace(/\s/g, " ");
  const date = (d, options) => formatter("date", options).format(d);
  // A day the room's calendar names ("2026-10-14") is a date, not an instant: it is read as the browser's own day.
  const dayOf = (iso) => { const [y, m, d] = String(iso).split("-").map(Number); return new Date(y, m - 1, d); };
  const weekday = (iso, long) => date(dayOf(iso), { weekday: long ? "long" : "short" });
  // The digits of a text the page writes itself (a meeting's 12:34) in the language's own digits.
  const digits = (text) => (english ? text : String(text).replace(/\d/g, (d) => formatter("number", { useGrouping: false }).format(Number(d))));
  // What goes between two sentences: Japanese and Chinese put none after their full stop.
  const gap = lang === "ja" || lang === "zh" ? "" : " ";

  // The markup's own words, in the catalog's language. An element whose words sit beside a picture (a button with its icon) keeps the
  // picture: only its text is replaced.
  function apply(scope) {
    if (english) return;
    for (const node of scope.querySelectorAll("[data-i18n]")) {
      const texts = Array.from(node.childNodes).filter((child) => child.nodeType === 3 && child.nodeValue.trim());
      if (texts.length === 1) texts[0].nodeValue = T(node.dataset.i18n, texts[0].nodeValue.trim());
      else if (!texts.length && !node.children.length) node.textContent = T(node.dataset.i18n, "");
    }
    for (const node of scope.querySelectorAll("[data-i18n-placeholder]")) node.placeholder = T(node.dataset.i18nPlaceholder, node.placeholder);
    for (const node of scope.querySelectorAll("[data-i18n-label]")) node.setAttribute("aria-label", T(node.dataset.i18nLabel, node.getAttribute("aria-label") || ""));
  }

  window.croomI18n = { lang: lang, english: english, rtl: root.dir === "rtl", gap: gap, T: T, TN: TN, time: time, date: date, dayOf: dayOf,
                       weekday: weekday, digits: digits, apply: apply };
  apply(document);
})();
