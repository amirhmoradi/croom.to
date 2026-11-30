import { describe, expect, test } from "bun:test";
import { ROADMAP, ROADMAP_COPY, SHIPPED_IDS } from ".";
import { SITE_COPY } from "../site-copy";
import { LANG_CODES } from "../site-meta";
import { ROADMAP_IDS } from "./types";

describe("roadmap", () => {
  test("a text for each item in each language, in plain text", () => {
    for (const item of ROADMAP)
      for (const lang of LANG_CODES) {
        const t = item.text[lang];
        expect(t?.title.trim().length, `${item.id} ${lang}`).toBeGreaterThan(0);
        expect(t?.body.trim().length, `${item.id} ${lang}`).toBeGreaterThan(0);
        expect(`${t.title} ${t.body}`).not.toMatch(/[<>—]/);
      }
  });

  test("unique identifiers; every declared item is on the page", () => {
    expect(new Set(ROADMAP.map((i) => i.id)).size).toBe(ROADMAP.length);
    for (const id of ROADMAP_IDS) expect(ROADMAP.some((i) => i.id === id), id).toBe(true);
  });

  test("next: five items, in their order; ideas: two; what a room does today: the home page's eight features", () => {
    expect(ROADMAP.filter((i) => i.status === "next").map((i) => i.id)).toEqual([
      "https",
      "real-hardware",
      "zoom-outside-hosts",
      "self-hosted-meetings",
      "ai-with-your-provider",
    ]);
    expect(ROADMAP.filter((i) => i.status === "idea").map((i) => i.id)).toEqual([
      "teams-webex",
      "screens-in-more-languages",
    ]);
    const shipped = ROADMAP.filter((i) => i.status === "shipped");
    expect(shipped.map((i) => i.id)).toEqual([...SHIPPED_IDS]);
    for (const lang of LANG_CODES) {
      expect(shipped.map((i) => i.text[lang]), lang).toEqual(SITE_COPY[lang].landing.features);
    }
  });

  test("the page's metadata within limits (title 60 at most, description 50 to 160)", () => {
    for (const lang of LANG_CODES) {
      const m = ROADMAP_COPY[lang].meta;
      expect(m.title.length).toBeLessThanOrEqual(60);
      expect(m.description.length).toBeGreaterThanOrEqual(50);
      expect(m.description.length).toBeLessThanOrEqual(160);
    }
  });

  test("the same copy keys in every language", () => {
    for (const lang of LANG_CODES) {
      expect(Object.keys(ROADMAP_COPY[lang]).sort(), lang).toEqual(Object.keys(ROADMAP_COPY.en).sort());
    }
  });
});
