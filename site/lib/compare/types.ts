// Comparison pages ("Croom or X?"): one data file per language, rendered
// statically by app/[lang]/compare/[slug]. Plain text only.
//
// Editorial rule (comparative advertising, directive 2006/114/EC): every
// claim about another product is objective, checkable and sourced (the
// `sources` field, the publisher's public pages), dated (`checked`), and the
// page says honestly when the other product is the better choice
// (`chooseOther`).

import type { GuideBlock } from "@/lib/guides/types";

export type CompareRow = { criterion: string; croom: string; other: string; edge?: "croom" | "other" };

export type Comparison = {
  slug: string; competitor: string; competitorName: string; competitorUrl: string;
  title: string; metaTitle: string; description: string; intro: string; verdict: string;
  table: CompareRow[]; body: GuideBlock[];
  chooseOther: string[]; chooseCroom: string[];
  faq: { q: string; a: string }[];
  sources: { label: string; url: string }[];
  checked: string; updated: string;
};
