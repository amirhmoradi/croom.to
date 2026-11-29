// Access to the guides by language, and hreflang links between local twins.

import type { Lang } from "@/lib/site-meta";
import { LANG_CODES } from "@/lib/site-meta";
import type { Guide } from "./types";
import { GUIDES_EN } from "./en";
import { GUIDES_FR } from "./fr";
import { GUIDES_DE } from "./de";
import { GUIDES_ES } from "./es";
import { GUIDES_PT } from "./pt";
import { GUIDES_NL } from "./nl";
import { GUIDES_JA } from "./ja";
import { GUIDES_ZH } from "./zh";
import { GUIDES_AR } from "./ar";
import { GUIDES_FA } from "./fa";
import { GUIDES_ID } from "./id";

export type { Guide, GuideBlock, GuideSet, GuideTopic, GuideVisual } from "./types";

/**
 * English is the source; every language has its own file, a translation of
 * lib/guides/en.ts with the same entries in the same order.
 */
export const GUIDES: Record<Lang, Guide[]> = {
  en: GUIDES_EN,
  fr: GUIDES_FR,
  de: GUIDES_DE,
  es: GUIDES_ES,
  pt: GUIDES_PT,
  nl: GUIDES_NL,
  ja: GUIDES_JA,
  zh: GUIDES_ZH,
  ar: GUIDES_AR,
  fa: GUIDES_FA,
  id: GUIDES_ID,
};

export const guidePath = (lang: Lang, slug: string) => `/${lang}/guides/${slug}`;
export const guidesIndexPath = (lang: Lang) => `/${lang}/guides`;

export function findGuide(lang: Lang, slug: string): Guide | undefined {
  return GUIDES[lang].find((g) => g.slug === slug);
}

/** The guide that sets up a room: the target of the "Set up a room" buttons. */
export function setupGuidePath(lang: Lang): string {
  const guide = GUIDES[lang].find((g) => g.topic === "pi-room");
  return guide ? guidePath(lang, guide.slug) : guidesIndexPath(lang);
}

/** hreflang: the guide on the same topic in every other language, if there is one. */
export function guideAlternates(lang: Lang, guide: Guide): Record<string, string> {
  const out: Record<string, string> = { [lang]: guidePath(lang, guide.slug) };
  for (const other of LANG_CODES) {
    if (other === lang) continue;
    const twin = GUIDES[other].find((g) => g.topic === guide.topic);
    if (twin) out[other] = guidePath(other, twin.slug);
  }
  return out;
}

/** Other guides in the same language, for internal links. */
export function relatedGuides(lang: Lang, guide: Guide, count = 3): Guide[] {
  const list = GUIDES[lang].filter((g) => g.slug !== guide.slug);
  // A stable rotation starting at the current guide: each page points to
  // different neighbors, and every guide receives links.
  const start = GUIDES[lang].findIndex((g) => g.slug === guide.slug);
  return [...list.slice(start), ...list.slice(0, start)].slice(0, count);
}
