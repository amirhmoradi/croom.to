import { describe, expect, test } from "bun:test";
import { LANG_CODES } from "@/lib/site-meta";
import { comparisonAlternates, COMPARISONS, relatedComparisons } from "./index";
import { COMPARE_MARKS } from "./marks";
import type { Comparison } from "./types";

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const texts = (c: Comparison) => [
  c.title,
  c.intro,
  c.verdict,
  ...c.table.flatMap((r) => [r.criterion, r.croom, r.other]),
  ...c.chooseOther,
  ...c.chooseCroom,
  ...c.faq.flatMap((f) => [f.q, f.a]),
];

describe('comparisons ("Croom or X?" pages)', () => {
  test("at least one comparison per language", () => {
    for (const lang of LANG_CODES) expect(COMPARISONS[lang].length, lang).toBeGreaterThanOrEqual(1);
  });

  for (const lang of LANG_CODES) {
    describe(lang, () => {
      const list = COMPARISONS[lang];

      test("unique ASCII slugs; one comparison per product", () => {
        const slugs = list.map((c) => c.slug);
        expect(new Set(slugs).size).toBe(slugs.length);
        for (const s of slugs) expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
        const products = list.map((c) => c.competitor);
        expect(new Set(products).size).toBe(products.length);
        for (const t of products) expect(t).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      });

      test("metadata within the limits of search engines", () => {
        for (const c of list) {
          expect(c.metaTitle.length, c.slug).toBeLessThanOrEqual(60);
          expect(c.description.length, c.slug).toBeLessThanOrEqual(160);
          expect(c.description.length, c.slug).toBeGreaterThanOrEqual(50);
        }
      });

      test("factual and fair: https sources, a date of checking, cases where the other product is better", () => {
        for (const c of list) {
          expect(c.checked, c.slug).toMatch(ISO);
          expect(c.updated, c.slug).toMatch(ISO);
          expect(c.competitorUrl, c.slug).toMatch(/^https:\/\//);
          expect(c.competitorName.trim().length, c.slug).toBeGreaterThan(0);
          expect(c.sources.length, c.slug).toBeGreaterThanOrEqual(2);
          for (const s of c.sources) {
            expect(s.url, c.slug).toMatch(/^https:\/\//);
            expect(s.label.trim().length, c.slug).toBeGreaterThan(0);
          }
          expect(new Set(c.sources.map((s) => s.url)).size, c.slug).toBe(c.sources.length);
          expect(c.chooseOther.length, c.slug).toBeGreaterThanOrEqual(1);
          expect(c.chooseCroom.length, c.slug).toBeGreaterThanOrEqual(1);
          expect(c.table.length, c.slug).toBeGreaterThanOrEqual(6);
          expect(new Set(c.table.map((r) => r.criterion)).size, c.slug).toBe(c.table.length);
          // An honest table gives the other product at least one advantage.
          expect(c.table.some((r) => r.edge === "other"), c.slug).toBe(true);
          expect(c.faq.length, c.slug).toBeGreaterThanOrEqual(3);
        }
      });

      test("plain text, nothing empty", () => {
        for (const c of list) {
          for (const t of texts(c)) {
            expect(t.trim().length, c.slug).toBeGreaterThan(0);
            expect(t, c.slug).not.toMatch(/<[a-z!/]|\]\(http|\*\*/i);
          }
        }
      });

      test("related comparisons: never the page itself", () => {
        for (const c of list) expect(relatedComparisons(lang, c).some((r) => r.slug === c.slug), c.slug).toBe(false);
      });
    });
  }

  // Croom's own limits are on every comparison, in the table and not only in the verdict, and no page quotes a price.
  test("English: every table says Croom's pages use plain HTTP and that it has no vendor support; no price anywhere", () => {
    for (const c of COMPARISONS.en) {
      const croom = c.table.map((r) => r.croom).join("\n");
      expect(croom, c.slug).toContain("plain HTTP");
      expect(croom, c.slug).toContain("no vendor support");
      expect(croom, c.slug).toContain("has not yet verified it on real hardware");
      for (const t of [c.description, ...texts(c)]) expect(t, c.slug).not.toMatch(/[$€£]\s?\d|\d\s?(dollars|euros|USD|EUR)/i);
    }
  });

  // Comparative advertising: one language must not say more, or less, than
  // another about a competitor. The text is localized, but the structure of
  // the facts is the same everywhere: the same rows, the same advantage row
  // by row, the same sources, the same date of checking.
  describe("the same table, advantages, sources and date as English", () => {
    const hosts = (c: Comparison) => [...new Set(c.sources.map((s) => new URL(s.url).host.replace(/^www\./, "")))].sort();
    for (const lang of LANG_CODES) {
      test(lang, () => {
        for (const c of COMPARISONS[lang]) {
          const ref = COMPARISONS.en.find((x) => x.competitor === c.competitor);
          const at = `${lang} ${c.competitor}`;
          expect(ref, at).toBeDefined();
          expect(c.table.length, at).toBe(ref!.table.length);
          expect(c.table.map((r) => r.edge ?? "none"), at).toEqual(ref!.table.map((r) => r.edge ?? "none"));
          expect(c.faq.length, at).toBe(ref!.faq.length);
          expect(c.chooseOther.length, at).toBe(ref!.chooseOther.length);
          expect(c.chooseCroom.length, at).toBe(ref!.chooseCroom.length);
          expect(hosts(c), at).toEqual(hosts(ref!));
          expect(c.checked, at).toBe(ref!.checked);
        }
      });
    }
  });

  // The marks sum up the cells they sit in: one line of marks per row, and never a mark that contradicts the row's advantage.
  describe("the marks of the tables", () => {
    test("every product has its marks, one line per row", () => {
      expect(Object.keys(COMPARE_MARKS).sort()).toEqual(COMPARISONS.en.map((c) => c.competitor).sort());
      for (const lang of LANG_CODES) {
        for (const c of COMPARISONS[lang]) expect(COMPARE_MARKS[c.competitor].length, `${lang} ${c.competitor}`).toBe(c.table.length);
      }
    });

    test("a row where Croom's mark is the weaker one never gives Croom the advantage, and a row Croom wins has no weaker mark", () => {
      const rank = { no: 0, partly: 1, yes: 2 };
      for (const c of COMPARISONS.en) {
        c.table.forEach((row, i) => {
          const marks = COMPARE_MARKS[c.competitor][i];
          if (!marks) return;
          if (rank[marks[0]] < rank[marks[1]]) expect(row.edge, `${c.competitor}: ${row.criterion}`).not.toBe("croom");
          if (rank[marks[0]] > rank[marks[1]]) expect(row.edge, `${c.competitor}: ${row.criterion}`).not.toBe("other");
        });
      }
    });

    // What the product does not do is marked as such, whatever the words beside it.
    test("English: Webex is marked No for Croom, Teams Partly (a service you set up, never tried for real), a Microsoft 365 calendar Partly", () => {
      for (const c of COMPARISONS.en) {
        c.table.forEach((row, i) => {
          const marks = COMPARE_MARKS[c.competitor][i];
          if (/Teams/.test(row.criterion) && /meetings$/.test(row.criterion)) {
            expect(marks?.[0], `${c.competitor}: ${row.criterion}`).toBe("partly");
            expect(row.croom, c.competitor).toContain("never in a real Teams meeting");
          } else if (/Webex/.test(row.criterion) && /meetings$/.test(row.criterion)) {
            expect(marks?.[0], `${c.competitor}: ${row.criterion}`).toBe("no");
          }
          if (row.criterion === "Calendar") {
            expect(marks?.[0], c.competitor).toBe("partly");
            // read and booked in, and still Partly: the Microsoft 365 path has never been run against a real tenant
            expect(row.croom, c.competitor).toContain("Google Calendar or a Microsoft 365 room mailbox, with booking from the room's screens");
            expect(row.croom, c.competitor).not.toContain("read only");
            expect(row.croom, c.competitor).toContain("stand-in");
          }
        });
      }
    });
  });

  test("hreflang: comparisons of one product point to each other", () => {
    for (const lang of LANG_CODES) {
      for (const c of COMPARISONS[lang]) {
        for (const [other, path] of Object.entries(comparisonAlternates(lang, c))) {
          if (other === lang) continue;
          const twin = COMPARISONS[other as typeof lang].find((x) => path.endsWith(`/${x.slug}`))!;
          expect(comparisonAlternates(other as typeof lang, twin)[lang]).toBe(`/${lang}/compare/${c.slug}`);
        }
      }
    }
  });
});
