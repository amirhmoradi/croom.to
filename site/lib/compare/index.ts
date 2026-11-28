// Access to the comparisons by language, and hreflang links between twins.

import type { Lang } from "@/lib/site-meta";
import { LANG_CODES } from "@/lib/site-meta";
import type { Comparison } from "./types";
import { COMPARISONS_EN } from "./en";
import { COMPARISONS_FR } from "./fr";
import { COMPARISONS_DE } from "./de";
import { COMPARISONS_ES } from "./es";
import { COMPARISONS_PT } from "./pt";
import { COMPARISONS_NL } from "./nl";
import { COMPARISONS_JA } from "./ja";
import { COMPARISONS_ZH } from "./zh";
import { COMPARISONS_AR } from "./ar";
import { COMPARISONS_FA } from "./fa";
import { COMPARISONS_ID } from "./id";

export type { Comparison, CompareRow } from "./types";

/**
 * English is the source; every language has its own file, a translation of
 * lib/compare/en.ts with the same entries in the same order.
 */
export const COMPARISONS: Record<Lang, Comparison[]> = {
  en: COMPARISONS_EN,
  fr: COMPARISONS_FR,
  de: COMPARISONS_DE,
  es: COMPARISONS_ES,
  pt: COMPARISONS_PT,
  nl: COMPARISONS_NL,
  ja: COMPARISONS_JA,
  zh: COMPARISONS_ZH,
  ar: COMPARISONS_AR,
  fa: COMPARISONS_FA,
  id: COMPARISONS_ID,
};

export const comparePath = (lang: Lang, slug: string) => `/${lang}/compare/${slug}`;
export const compareIndexPath = (lang: Lang) => `/${lang}/compare`;

export function findComparison(lang: Lang, slug: string): Comparison | undefined {
  return COMPARISONS[lang].find((c) => c.slug === slug);
}

/** hreflang: the comparison with the same product in every other language, if there is one. */
export function comparisonAlternates(lang: Lang, c: Comparison): Record<string, string> {
  const out: Record<string, string> = { [lang]: comparePath(lang, c.slug) };
  for (const other of LANG_CODES) {
    if (other === lang) continue;
    const twin = COMPARISONS[other].find((x) => x.competitor === c.competitor);
    if (twin) out[other] = comparePath(other, twin.slug);
  }
  return out;
}

/** Other comparisons in the same language, for internal links. */
export function relatedComparisons(lang: Lang, c: Comparison, count = 3): Comparison[] {
  const all = COMPARISONS[lang];
  const start = all.findIndex((x) => x.slug === c.slug);
  return [...all.slice(start + 1), ...all.slice(0, start)].slice(0, count);
}
