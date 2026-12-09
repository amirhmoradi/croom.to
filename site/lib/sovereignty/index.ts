// The sovereignty page (/<lang>/sovereignty): one file of words per language.

import { BRAND } from "@/lib/brand";
import type { Lang } from "@/lib/site-meta";
import { DEPEND_SOURCES } from "./data";
import type { DependRow, SovereigntyCopy } from "./types";
import ar from "./ar";
import de from "./de";
import en from "./en";
import es from "./es";
import fa from "./fa";
import fr from "./fr";
import id from "./id";
import ja from "./ja";
import nl from "./nl";
import pt from "./pt";
import zh from "./zh";

export type { SovereigntyCopy };

export const SOVEREIGNTY_COPY: Record<Lang, SovereigntyCopy> = { en, fr, de, es, pt, nl, ja, zh, ar, fa, id };

/** The table's rows with the vendors' pages each was read on. */
export const dependRows = (lang: Lang): DependRow[] =>
  SOVEREIGNTY_COPY[lang].depend.map((row, i) => ({ ...row, sources: DEPEND_SOURCES[i] ?? [] }));

/**
 * The page's own share image (Open Graph, and X through it): 1200×630, drawn by scripts/og.ts from `title` and
 * `sharePoints`, committed in public/og/. Its alt text says what the picture says, in the page's language.
 */
export function sovereigntyImage(lang: Lang) {
  const c = SOVEREIGNTY_COPY[lang];
  const words = [c.title, ...c.sharePoints];
  const alt =
    lang === "ja" || lang === "zh"
      ? `${BRAND}：${words.join("。")}。`
      : `${BRAND}${lang === "fr" ? " " : ""}: ${words.join(". ")}.`;
  return { url: `/og/sovereignty-${lang}.png`, width: 1200, height: 630, type: "image/png", alt };
}
