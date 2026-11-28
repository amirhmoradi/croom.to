import { describe, expect, test } from "bun:test";
import { INQUIRY_TYPES } from "./contact";
import { SITE_COPY } from "./site-copy";
import { LANG_CODES } from "./site-meta";
import { WORKS_STATUS } from "./works";

/** The structure of an object: keys and lengths of lists, without the values. */
function shape(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(shape);
  if (typeof v === "function") return "fn";
  if (v && typeof v === "object")
    return Object.fromEntries(Object.keys(v).sort().map((k) => [k, shape((v as Record<string, unknown>)[k])]));
  return typeof v;
}

/** Every text of a dictionary, functions left out. */
function texts(v: unknown): string[] {
  if (typeof v === "string") return [v];
  if (Array.isArray(v)) return v.flatMap(texts);
  if (v && typeof v === "object") return Object.values(v).flatMap(texts);
  return [];
}

describe("the site's words (parity between every language)", () => {
  // One test per language: a language that is behind does not hide the others.
  for (const l of LANG_CODES) {
    test(`${l}: the same structure as English, the source`, () => {
      expect(shape(SITE_COPY[l])).toEqual(shape(SITE_COPY.en));
    });
  }

  test("no empty text", () => {
    for (const l of LANG_CODES) for (const t of texts(SITE_COPY[l])) expect(t.trim().length, l).toBeGreaterThan(0);
  });

  test("texts with a blank to fill: what is given appears in the sentence", () => {
    for (const l of LANG_CODES) {
      const c = SITE_COPY[l];
      expect(c.ui.shareLang("Deutsch"), l).toContain("Deutsch");
      expect(c.guidesUi.updated("28 nov"), l).toContain("28 nov");
      expect(c.compareUi.edgeOther("Example Rooms"), l).toContain("Example Rooms");
      expect(c.compareUi.chooseOther("Example Rooms"), l).toContain("Example Rooms");
      expect(c.compareUi.checked("28 nov"), l).toContain("28 nov");
      for (const part of ["7", "4"]) expect(c.contact.check(7, 4), l).toContain(part);
    }
  });

  test("plain text: no tag, no markdown, no link", () => {
    for (const l of LANG_CODES) {
      for (const t of texts(SITE_COPY[l])) {
        expect(t, l).not.toMatch(/<[a-z!/]|\]\(|\*\*|https?:\/\//i);
      }
    }
  });
});

describe("home page", () => {
  test("the same number of blocks in every language: 4 pills, 4 promises, 3 steps, 8 features, 8 questions", () => {
    for (const l of LANG_CODES) {
      const c = SITE_COPY[l];
      expect(c.hero.pills, l).toHaveLength(4);
      expect(c.landing.trust, l).toHaveLength(4);
      expect(c.landing.how, l).toHaveLength(3);
      expect(c.landing.features, l).toHaveLength(8);
      expect(c.landing.faq, l).toHaveLength(8);
      expect(new Set(c.landing.faq.map((f) => f.q)).size, l).toBe(8);
    }
  });

  test("what works today: one row per state, and the three states have a name", () => {
    for (const l of LANG_CODES) {
      const w = SITE_COPY[l].landing.works;
      expect(w.rows, l).toHaveLength(WORKS_STATUS.length);
      for (const s of new Set(WORKS_STATUS)) expect(w.status[s].trim().length, l).toBeGreaterThan(0);
    }
  });

  // The candour the page promises: what does not work is said, by name.
  test("English: the limits are on the page (Teams, Webex, Microsoft 365, HTTPS, stand-in TVs)", () => {
    const rows = SITE_COPY.en.landing.works.rows;
    const notYet = rows.filter((_, i) => WORKS_STATUS[i] === "notYet").map((r) => r.name).join(" ");
    for (const word of ["Teams", "Webex", "Microsoft 365", "HTTPS"]) expect(notYet).toContain(word);
    expect(rows[4].note).toContain("stand-in TVs");
    expect(SITE_COPY.en.landing.works.closing).toContain("To be honest");
  });

  test("English: the given text, word for word", () => {
    const c = SITE_COPY.en;
    expect(c.hero.title).toBe("The meeting room that runs on a Raspberry Pi");
    expect(c.hero.pills).toEqual(["Free and open source", "No account", "Runs on your network", "Zoom and Google Meet"]);
    expect(c.hero.chips).toEqual({ free: "Free", soon: "Starting soon", busy: "In use" });
    expect(c.landing.trustTitle).toBe("Nothing sits between your room and its meetings");
    expect(c.landing.how.map((s) => s.title)).toEqual(["Book the room", "Press Join now", "Run the meeting from the table"]);
    expect(c.landing.faq[0]).toEqual({
      q: "Is Croom really free?",
      a: "Yes. The software is free and open source under the Apache 2.0 license. You pay for the hardware: a Raspberry Pi, a camera, and the screens you choose. There is no account, no subscription and no paid tier.",
    });
    expect(c.footer.name).toBe("Croom: a conference room you own");
  });
});

describe("the voice (English, the source)", () => {
  const all = texts(SITE_COPY.en);

  test("no em dash, no exclamation mark", () => {
    for (const t of all) expect(t).not.toMatch(/[—!]/);
  });

  test("no price is quoted: prices change", () => {
    for (const t of all) expect(t).not.toMatch(/[$€£]\s?\d|\d\s?(dollars|euros|USD|EUR)/i);
  });

  test("why Croom exists: 350 to 450 words", () => {
    const w = SITE_COPY.en.why;
    const words = [w.lead, ...w.sections.flatMap((s) => [s.title, ...s.paras])].join(" ").split(/\s+/).length;
    expect(words).toBeGreaterThanOrEqual(350);
    expect(words).toBeLessThanOrEqual(450);
  });
});

describe("pages", () => {
  test("hardware: seven parts in every language, and the minimum has four things", () => {
    for (const l of LANG_CODES) {
      expect(SITE_COPY[l].hardware.rows, l).toHaveLength(7);
      expect(SITE_COPY[l].hardware.minItems, l).toHaveLength(4);
    }
  });

  test("privacy: says what the site does not do and what a room talks to (English)", () => {
    const p = SITE_COPY.en.privacy;
    const all = texts(p).join(" ");
    for (const word of ["no cookies", "no analytics", "Zoom", "Google", "GitHub", "port 8080", "plain HTTP", "PIN"]) {
      expect(all).toContain(word);
    }
    expect(p.sections.length).toBeGreaterThanOrEqual(5);
  });

  test("contact: a label for each kind of message the relay accepts", () => {
    for (const l of LANG_CODES) {
      expect(Object.keys(SITE_COPY[l].contact.types).sort(), l).toEqual([...INQUIRY_TYPES].sort());
    }
  });
});
