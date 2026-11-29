// The sovereignty page (/<lang>/sovereignty): one file of words per language.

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
