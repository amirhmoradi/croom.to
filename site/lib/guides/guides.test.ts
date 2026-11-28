import { describe, expect, test } from "bun:test";
import { LANG_CODES } from "@/lib/site-meta";
import { GUIDES, guideAlternates, relatedGuides, setupGuidePath } from "./index";
import type { Guide, GuideTopic } from "./types";

const TOPICS: GuideTopic[] = [
  "pi-room", "google-calendar", "google-meet", "zoom", "door-sign", "tv-control", "dashboard", "laptop-mode",
];

/** Every text of a guide a reader sees, command blocks apart. */
const prose = (g: Guide) => [
  g.title,
  g.metaTitle,
  g.description,
  g.intro,
  ...g.body.flatMap((b) => (b.type === "code" ? [] : "text" in b ? [b.text] : b.items)),
  ...g.faq.flatMap((f) => [f.q, f.a]),
];

describe("guides (content pages)", () => {
  test("English, the source: one guide per topic", () => {
    expect(GUIDES.en.map((g) => g.topic).sort()).toEqual([...TOPICS].sort());
  });

  for (const lang of LANG_CODES) {
    describe(lang, () => {
      const guides = GUIDES[lang];

      test("ASCII slugs, unique; one guide per topic", () => {
        expect(guides.length).toBeGreaterThanOrEqual(1);
        const slugs = guides.map((g) => g.slug);
        expect(new Set(slugs).size).toBe(slugs.length);
        for (const s of slugs) expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
        const topics = guides.map((g) => g.topic);
        expect(new Set(topics).size).toBe(topics.length);
        for (const t of topics) expect(TOPICS, t).toContain(t);
      });

      test("metadata within the limits of search engines", () => {
        for (const g of guides) {
          expect(g.metaTitle.length, g.slug).toBeLessThanOrEqual(60);
          expect(g.description.length, g.slug).toBeLessThanOrEqual(155);
          expect(g.description.length, g.slug).toBeGreaterThanOrEqual(50);
          expect(g.title.trim().length, g.slug).toBeGreaterThan(0);
          expect(g.intro.trim().length, g.slug).toBeGreaterThan(0);
          expect(g.updated, g.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        }
      });

      test("substantial content: steps to follow and a FAQ", () => {
        for (const g of guides) {
          expect(g.body.length, g.slug).toBeGreaterThanOrEqual(6);
          expect(g.body.some((b) => b.type === "steps"), g.slug).toBe(true);
          expect(g.body.some((b) => b.type === "h2"), g.slug).toBe(true);
          expect(g.faq.length, g.slug).toBeGreaterThanOrEqual(3);
          for (const b of g.body) {
            if ("text" in b) expect(b.text.trim().length, g.slug).toBeGreaterThan(0);
            if ("items" in b) expect(b.items.length, g.slug).toBeGreaterThan(0);
          }
        }
      });

      test("no link, tag or markdown in the text (rendered as plain text); commands live in code blocks", () => {
        for (const g of guides) {
          for (const t of prose(g)) {
            expect(t, g.slug).not.toMatch(/<[a-z/][^>]*>/i);
            expect(t, g.slug).not.toMatch(/\]\(|\*\*/);
            // A local address to type (http://<device>:8080/) is text, not a link to follow.
            expect(t.replace(/https?:\/\/(<[^>]+>|[a-z0-9.-]+\.local|localhost|\d+\.\d+\.\d+\.\d+)[^\s]*/gi, ""), g.slug).not.toMatch(/https?:\/\//);
          }
        }
      });

      test("hreflang: every alternate points to a guide that exists", () => {
        for (const g of guides) {
          for (const [code, path] of Object.entries(guideAlternates(lang, g))) {
            const slug = path.split("/").pop();
            expect(GUIDES[code as keyof typeof GUIDES].some((x) => x.slug === slug)).toBe(true);
          }
        }
      });

      test('"Set up a room" leads to the guide on the topic "pi-room"', () => {
        const g = guides.find((x) => x.topic === "pi-room");
        expect(g).toBeDefined();
        expect(setupGuidePath(lang)).toBe(`/${lang}/guides/${g!.slug}`);
      });

      test("related guides: never the guide itself, never twice the same", () => {
        for (const g of guides) {
          const related = relatedGuides(lang, g);
          expect(related.some((r) => r.slug === g.slug), g.slug).toBe(false);
          expect(new Set(related.map((r) => r.slug)).size, g.slug).toBe(related.length);
        }
      });
    });
  }
});
