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
  test("the same shape in every language: five things owned, five rows, six dependencies (AI services among them), six what-ifs, five questions", () => {
    for (const lang of LANG_CODES) {
      const c = SOVEREIGNTY_COPY[lang];
      expect([c.home.points.length, c.own.length, c.depend.length, c.others.length, c.whatIf.length, c.faq.length], lang).toEqual([3, 5, 5, 6, 6, 5]);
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

  // The page may not promise more than the product does: a Zoom or Google Meet call is not in-house, a call is in-house
  // only on a Jitsi Meet server the organization hosts, and that join was never tried in a real room. The page says all three.
  test("English: the limits are on the page", () => {
    const c = SOVEREIGNTY_COPY.en;
    expect(c.othersLead).toBe("To be honest, the room is yours, and a call is yours only on a Jitsi Meet server of your own. This is what a Croom room still needs from others.");
    const others = c.others.map((t) => t.body).join(" ");
    for (const words of ["A Zoom call runs on Zoom's servers, and a Google Meet call on Google's", "host that server yourself, and the call runs on your own machines",
      "tested against a stand-in and a self-hosted server in containers, not yet in a real room",
      "no company behind it and no support line", "Zoom reviews that app"]) expect(others).toContain(words);
    const inHouse = c.faq.find((f) => f.q === "Does Croom keep my meetings in-house?")!.a;
    expect(inHouse).toStartWith("Only when the meeting runs on a Jitsi Meet server that you host.");
    expect(inHouse).toContain("A Zoom call runs on Zoom's servers and a Google Meet call on Google's, whatever joins them");
    expect(inHouse).toContain("not yet in a real room");
    expect(c.whatIf[0].a).toContain("A Zoom or Google Meet call needs the internet");
    expect(c.faq.find((f) => f.q === "Does a Croom room work without the internet?")!.a).toContain(
      "A call on a Jitsi Meet server on your own network has not been tried without the internet"
    );
    // No language is left saying less: the lead, the meeting itself, the what-if on terms, three answers and the keys each name Jitsi Meet.
    for (const lang of LANG_CODES) expect(texts(lang).filter((t) => t.includes("Jitsi Meet")).length, lang).toBe(7);
    // The one licensed plan that is free is named where the fee is.
    expect(c.depend[4].licensed).toContain("Microsoft Teams Rooms Basic is the exception");
  });
});
