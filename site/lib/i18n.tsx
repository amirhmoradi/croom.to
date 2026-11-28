"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { SITE_COPY, type SiteCopy } from "@/lib/site-copy";
import { dirOf, HREFLANG, isLang, SITE_META, type Lang } from "@/lib/site-meta";
import { readPref, writePref } from "@/lib/storage";

export type { Lang };

// Exported for the tests. The stored value is validated: a tampered "lang" in
// localStorage ("xx") would make SITE_COPY[lang] undefined and break every
// component that reads t.*; in that case we fall back to the browser's language.
export function detectLang(saved: string | null, navLang: string): Lang {
  if (saved !== null && isLang(saved)) return saved;
  const nav = navLang.toLowerCase();
  if (nav.startsWith("fr")) return "fr";
  if (nav.startsWith("de")) return "de";
  if (nav.startsWith("es")) return "es";
  if (nav.startsWith("pt")) return "pt";
  if (nav.startsWith("nl")) return "nl";
  if (nav.startsWith("ja")) return "ja";
  if (nav.startsWith("zh")) return "zh";
  if (nav.startsWith("ar")) return "ar";
  if (nav.startsWith("fa")) return "fa";
  // "in": the old code for Indonesian, still returned by some Android devices.
  if (nav.startsWith("id") || nav.startsWith("in")) return "id";
  return "en";
}

/** BCP 47 for <html lang>: Simplified Chinese needs zh-CN to get the right glyphs. */
export function htmlLang(lang: Lang): string {
  return HREFLANG[lang];
}

/**
 * CJK fonts (scripts/fonts.mjs): the stylesheet is linked in Japanese or
 * Chinese only. React places it in <head> (prerender included) and loads it
 * only once.
 */
const CJK_FONT_CSS: Partial<Record<Lang, string>> = {
  ja: "/fonts/noto-sans-jp/index.css",
  zh: "/fonts/noto-sans-sc/index.css",
};

const LangContext = createContext<{
  lang: Lang;
  setLang: (l: Lang) => void;
  t: SiteCopy;
}>({ lang: "en", setLang: () => {}, t: SITE_COPY.en });

/** Home: the root, or a language's own page (/fr, /ja…). */
function isHomePath() {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  return path === "/" || isLang(path.slice(1));
}

/** The home page's address in a language, without a reload; keeps "?…" and "#…". */
function goHome(l: Lang) {
  window.history.replaceState(null, "", SITE_META[l].path + window.location.search + window.location.hash);
}

export function LangProvider({
  children,
  forcedLang,
}: {
  children: React.ReactNode;
  forcedLang?: Lang;
}) {
  // A /fr, /en, /ja… address forces its language (shareable links); the root
  // keeps the detection: saved preference, then the browser.
  const [lang, setLangState] = useState<Lang>(forcedLang ?? "en");

  useEffect(() => {
    if (forcedLang) {
      writePref("lang", forcedLang);
      return;
    }
    const detected = detectLang(readPref("lang"), navigator.language);
    setLangState(detected);
    // The root shown in a language other than English: the address becomes
    // that language's (/fr…), without a reload, so that a copied or shared
    // link opens the right language and shows its preview. Crawlers, which
    // have no preference, keep the English root (x-default).
    if (detected !== "en" && isHomePath()) goHome(detected);
  }, [forcedLang]);

  useEffect(() => {
    document.documentElement.lang = htmlLang(lang);
    document.documentElement.dir = dirOf(lang);
    // On the home page, the tab's title and the description follow the language shown.
    if (isHomePath()) {
      document.title = SITE_META[lang].title;
      document.querySelector('meta[name="description"]')?.setAttribute("content", SITE_META[lang].description);
    }
  }, [lang]);

  const setLang = (l: Lang) => {
    writePref("lang", l);
    setLangState(l);
    // On the home page, the address reflects the language shown: it stays
    // shareable as it is. replaceState avoids unmounting the page.
    if (isHomePath()) goHome(l);
  };

  return (
    <LangContext.Provider value={{ lang, setLang, t: SITE_COPY[lang] }}>
      {CJK_FONT_CSS[lang] && <link rel="stylesheet" href={CJK_FONT_CSS[lang]} precedence="fonts" />}
      {children}
    </LangContext.Provider>
  );
}

export const useLang = () => useContext(LangContext);
export const useT = () => useContext(LangContext).t;
