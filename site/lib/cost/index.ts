// The cost page (/<lang>/cost): one file of words per language, and the
// figures of lib/cost/data.ts written in each language's own way.

import { DATE_LOCALE } from "@/lib/page-metadata";
import type { Lang } from "@/lib/site-meta";
import {
  BAR_KIT, CROOM_PARTS, GOOGLE_KIT_FROM, TEAMS_BASIC_ROOMS, TEAMS_ROOMS_PRO_MONTH, TEAMS_ROOMS_PRO_YEAR, ZOOM_ROOMS_MONTH,
  ZOOM_ROOMS_MONTH_MONTHLY, ZOOM_ROOMS_YEAR, sum,
} from "./data";
import type { CostCopy, Figures } from "./types";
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

export type { CostCopy, Figures };

export const COST_COPY: Record<Lang, CostCopy> = { en, fr, de, es, pt, nl, ja, zh, ar, fa, id };

/**
 * US dollars in the page's language. Outside the United States a bare "$" does
 * not say which dollar, so every language but English writes the code (USD).
 * Whole amounts have no cents; a price with cents keeps both digits.
 */
export function money(usd: number, lang: Lang): string {
  const whole = Number.isInteger(usd);
  return new Intl.NumberFormat(DATE_LOCALE[lang], {
    style: "currency", currency: "USD", currencyDisplay: lang === "en" ? "narrowSymbol" : "code",
    minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: whole ? 0 : 2,
  }).format(usd);
}

/** A total: to the dollar, which is as exact as a sum of list prices deserves. */
export const total = (usd: number, lang: Lang) => money(Math.round(usd), lang);

/**
 * How much more `a` costs than `b`, as the page shows it: the difference of the two totals as they are written, to the dollar.
 * (The difference of the exact sums can round to a dollar more or less than the two figures a reader sees side by side.)
 */
export const gap = (a: number, b: number) => Math.round(a) - Math.round(b);

export const count = (n: number, lang: Lang) => new Intl.NumberFormat(DATE_LOCALE[lang]).format(n);

export const percent = (ratio: number, lang: Lang) =>
  new Intl.NumberFormat(DATE_LOCALE[lang], { style: "percent", maximumFractionDigits: 0 }).format(ratio);

export function figures(lang: Lang): Figures {
  const m = (usd: number) => money(usd, lang);
  return {
    zoomMonth: m(ZOOM_ROOMS_MONTH), zoomMonthMonthly: m(ZOOM_ROOMS_MONTH_MONTHLY), zoomYear: m(ZOOM_ROOMS_YEAR),
    teamsMonth: m(TEAMS_ROOMS_PRO_MONTH), teamsYear: m(TEAMS_ROOMS_PRO_YEAR), basicRooms: count(TEAMS_BASIC_ROOMS, lang),
    googleKit: m(GOOGLE_KIT_FROM), barKit: m(sum(BAR_KIT)), croomFull: m(sum(CROOM_PARTS.full)), croomSmall: m(sum(CROOM_PARTS.small)),
  };
}
