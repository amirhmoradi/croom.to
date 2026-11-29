import { describe, expect, test } from "bun:test";
import { SOVEREIGNTY_COPY, dependRows } from ".";
import { CHECKED, DEPEND_SOURCES, SOURCES } from "./data";
import { LANG_CODES } from "../site-meta";

type L = (typeof LANG_CODES)[number];

const texts = (lang: L): string[] => {
  const c = SOVEREIGNTY_COPY[lang];
  return [
    c.nav, c.home.title, ...c.home.points, c.home.link, c.title, c.lead, c.ownTitle, ...c.own.flatMap((t) => [t.title, t.body]),
    c.dependTitle, c.dependLead, c.colCroom, c.colLicensed, ...c.depend.flatMap((r) => [r.criterion, r.croom, r.licensed]),
    c.othersTitle, c.othersLead, ...c.others.flatMap((t) => [t.title, t.body]), c.whatIfTitle, ...c.whatIf.flatMap((f) => [f.q, f.a]),
    c.privacyLink, c.costLink, ...c.faq.flatMap((f) => [f.q, f.a]), c.meta.title, c.meta.description,
  ];
};

describe("sovereignty", () => {
  test("the same shape in every language: five things owned, five rows, five dependencies, six what-ifs, five questions", () => {
    for (const lang of LANG_CODES) {
      const c = SOVEREIGNTY_COPY[lang];
      expect([c.home.points.length, c.own.length, c.depend.length, c.others.length, c.whatIf.length, c.faq.length], lang).toEqual([3, 5, 5, 5, 6, 5]);
      expect(Object.keys(c).sort(), lang).toEqual(Object.keys(SOVEREIGNTY_COPY.en).sort());
    }
  });

  test("plain text, no price, no hype", () => {
    for (const lang of LANG_CODES)
      for (const t of texts(lang)) {
        expect(t.trim().length, lang).toBeGreaterThan(0);
        expect(t, lang).not.toMatch(/[<>—!]/);
        expect(t, lang).not.toMatch(/[$€£]\s?\d|\d\s?(dollars|euros|USD|EUR)/i);
      }
  });

  test("every row of the table names the vendor pages it was read on, and every page listed is used", () => {
    expect(DEPEND_SOURCES).toHaveLength(SOVEREIGNTY_COPY.en.depend.length);
    for (const lang of LANG_CODES) for (const row of dependRows(lang)) expect(row.sources.length, `${lang} ${row.criterion}`).toBeGreaterThan(0);
    expect([...new Set<string>(DEPEND_SOURCES.flat())].sort()).toEqual(Object.keys(SOURCES).sort());
    for (const s of Object.values(SOURCES)) expect(s.url).toMatch(/^https:\/\//);
    expect(CHECKED).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test("every language has its own words", () => {
    for (const lang of LANG_CODES) {
      if (lang === "en") continue;
      expect(SOVEREIGNTY_COPY[lang].lead, lang).not.toBe(SOVEREIGNTY_COPY.en.lead);
      expect(SOVEREIGNTY_COPY[lang].whatIf, lang).not.toEqual(SOVEREIGNTY_COPY.en.whatIf);
    }
  });

  test("the metadata within limits (title 60 at most, description 50 to 160)", () => {
    for (const lang of LANG_CODES) {
      const m = SOVEREIGNTY_COPY[lang].meta;
      expect(m.title.length, lang).toBeLessThanOrEqual(60);
      expect(m.description.length, lang).toBeGreaterThanOrEqual(50);
      expect(m.description.length, lang).toBeLessThanOrEqual(160);
    }
  });

  // The page may not promise more than the product does: the call is not in-house, and the page says so first.
  test("English: the limits are on the page", () => {
    const c = SOVEREIGNTY_COPY.en;
    expect(c.othersLead).toBe("To be honest, the room is yours, and the call is not. This is what a Croom room still needs from others.");
    const others = c.others.map((t) => t.body).join(" ");
    for (const words of ["A Zoom call runs on Zoom's servers, and a Google Meet call on Google's", "does not yet join a meeting service that you host yourself",
      "no company behind it and no support line", "Zoom reviews that app"]) expect(others).toContain(words);
    expect(c.faq.find((f) => f.q === "Does Croom keep my meetings in-house?")!.a).toStartWith("No.");
    expect(c.whatIf[0].a).toContain("A call needs the internet");
    // The one licensed plan that is free is named where the fee is.
    expect(c.depend[4].licensed).toContain("Microsoft Teams Rooms Basic is the exception");
  });
});
