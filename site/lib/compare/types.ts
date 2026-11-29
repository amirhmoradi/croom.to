// Comparison pages ("Croom or X?"): one data file per language, rendered
// statically by app/[lang]/compare/[slug]. Plain text only.
//
// Editorial rule (comparative advertising, directive 2006/114/EC): every
// claim about another product is objective, checkable and sourced (the
// `sources` field, the publisher's public pages), dated (`checked`), and the
// page says honestly when the other product is the better choice
// (`chooseOther`).
//
// A page is its verdict, its table and its two lists: there is no prose
// under the table that says the table again. The marks of the table's cells
// are in marks.ts, the same in every language.

export type CompareRow = { criterion: string; croom: string; other: string; edge?: "croom" | "other" };

export type Comparison = {
  slug: string; competitor: string; competitorName: string; competitorUrl: string;
  title: string; metaTitle: string; description: string; intro: string; verdict: string;
  table: CompareRow[];
  chooseOther: string[]; chooseCroom: string[];
  faq: { q: string; a: string }[];
  sources: { label: string; url: string }[];
  checked: string; updated: string;
};
