// The website's words: navigation, home page, hardware, why, privacy, contact,
// the guide and comparison templates, the footer. Pure data (no "use client"):
// readable by server pages and by client components alike.
//
// English is the source language. The shape of the dictionary is inferred
// from it, and every other language must have exactly the same shape
// (lib/site-copy.test.ts). One folder per language: lib/locales/<lang>/.

import type { Lang } from "@/lib/site-meta";
import { SITE_AR } from "@/lib/locales/ar/site";
import { SITE_DE } from "@/lib/locales/de/site";
import { SITE_EN } from "@/lib/locales/en/site";
import { SITE_ES } from "@/lib/locales/es/site";
import { SITE_FA } from "@/lib/locales/fa/site";
import { SITE_FR } from "@/lib/locales/fr/site";
import { SITE_ID } from "@/lib/locales/id/site";
import { SITE_JA } from "@/lib/locales/ja/site";
import { SITE_NL } from "@/lib/locales/nl/site";
import { SITE_PT } from "@/lib/locales/pt/site";
import { SITE_ZH } from "@/lib/locales/zh/site";

export type SiteCopy = typeof SITE_EN;

export const SITE_COPY: Record<Lang, SiteCopy> = {
  en: SITE_EN,
  fr: SITE_FR,
  de: SITE_DE,
  es: SITE_ES,
  pt: SITE_PT,
  nl: SITE_NL,
  ja: SITE_JA,
  zh: SITE_ZH,
  ar: SITE_AR,
  fa: SITE_FA,
  id: SITE_ID,
};
