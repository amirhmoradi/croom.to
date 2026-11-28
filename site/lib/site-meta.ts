// Per-language metadata, importable on the server (layout, static pages) and
// on the client (share button). Never add "use client" here.

import { SITE_URL } from "@/lib/brand";
import { META_AR } from "@/lib/locales/ar/meta";
import { META_DE } from "@/lib/locales/de/meta";
import { META_EN } from "@/lib/locales/en/meta";
import { META_ES } from "@/lib/locales/es/meta";
import { META_FA } from "@/lib/locales/fa/meta";
import { META_FR } from "@/lib/locales/fr/meta";
import { META_ID } from "@/lib/locales/id/meta";
import { META_JA } from "@/lib/locales/ja/meta";
import { META_NL } from "@/lib/locales/nl/meta";
import { META_PT } from "@/lib/locales/pt/meta";
import { META_ZH } from "@/lib/locales/zh/meta";

export { SITE_URL };

/** English is the source language and the x-default. */
export const LANG_CODES = ["en", "fr", "de", "es", "pt", "nl", "ja", "zh", "ar", "fa", "id"] as const;
export type Lang = (typeof LANG_CODES)[number];

export const isLang = (v: string): v is Lang =>
  (LANG_CODES as readonly string[]).includes(v);

/** hreflang and <html lang>: Simplified Chinese needs zh-CN to get the right glyphs. */
export const HREFLANG: Record<Lang, string> = {
  en: "en",
  fr: "fr",
  de: "de",
  es: "es",
  pt: "pt",
  nl: "nl",
  ja: "ja",
  zh: "zh-CN",
  ar: "ar",
  fa: "fa",
  id: "id",
};

/** Languages written from right to left: <html dir="rtl">. */
export const RTL_LANGS: readonly Lang[] = ["ar", "fa"];
export const dirOf = (lang: Lang): "rtl" | "ltr" => (RTL_LANGS.includes(lang) ? "rtl" : "ltr");

// hreflang: the root detects the language, /en /fr /ja… each force one.
export const LANGUAGE_ALTERNATES: Record<string, string> = {
  "x-default": "/",
  ...Object.fromEntries(LANG_CODES.map((l) => [l, `/${l}`])),
};

/** hreflang alternates of a page that exists in every language ("/hardware", "/privacy"…). */
export function pageAlternates(suffix: string, withDefault = false): Record<string, string> {
  const out: Record<string, string> = withDefault ? { "x-default": suffix } : {};
  for (const l of LANG_CODES) out[l] = `/${l}${suffix}`;
  return out;
}

export type SiteMeta = {
  path: string;
  ogLocale: string;
  title: string;
  ogTitle: string;
  description: string;
};

export type PageMeta = { title: string; description: string };

/** A language's metadata, in lib/locales/<lang>/meta.ts. */
export type LocaleMeta = {
  site: SiteMeta;
  guides: PageMeta;
  compare: PageMeta;
  hardware: PageMeta;
  why: PageMeta;
  privacy: PageMeta;
  contact: PageMeta;
};

const META: Record<Lang, LocaleMeta> = {
  en: META_EN,
  fr: META_FR,
  de: META_DE,
  es: META_ES,
  pt: META_PT,
  nl: META_NL,
  ja: META_JA,
  zh: META_ZH,
  ar: META_AR,
  fa: META_FA,
  id: META_ID,
};

const pick = <K extends keyof LocaleMeta>(key: K) =>
  Object.fromEntries(LANG_CODES.map((l) => [l, META[l][key]])) as Record<Lang, LocaleMeta[K]>;

export const SITE_META: Record<Lang, SiteMeta> = pick("site");
export const GUIDES_META: Record<Lang, PageMeta> = pick("guides");
export const COMPARE_META: Record<Lang, PageMeta> = pick("compare");
export const HARDWARE_META: Record<Lang, PageMeta> = pick("hardware");
export const WHY_META: Record<Lang, PageMeta> = pick("why");
export const PRIVACY_META: Record<Lang, PageMeta> = pick("privacy");
export const CONTACT_META: Record<Lang, PageMeta> = pick("contact");

/**
 * Title of a content page: " | Croom" is added only if it fits (search
 * engines show about 60 characters) and if the name is not already there
 * ("Croom or Zoom Rooms? | Croom" would say it twice).
 */
export function pageTitle(title: string): string {
  const full = `${title} | Croom`;
  return title.includes("Croom") || full.length > 60 ? title : full;
}

/**
 * The language's share image (Open Graph, X…): 1200×630, drawn by
 * scripts/og.ts and committed in public/og/.
 */
export function ogImage(lang: Lang) {
  return { url: `/og/${lang}.png`, width: 1200, height: 630, type: "image/png", alt: SITE_META[lang].ogTitle };
}
