import { describe, expect, test } from "bun:test";
import { LANG_CODES } from "@/lib/site-meta";
import { GUIDES, guideAlternates, relatedGuides, setupGuidePath } from "./index";
import type { Guide, GuideTopic } from "./types";

const TOPICS: GuideTopic[] = [
  "pi-room", "google-calendar", "google-meet", "zoom", "door-sign", "tv-control", "dashboard", "laptop-mode",
  "pc-room", "microsoft-365-calendar", "quick-start", "settings-updates", "jitsi-meet",
];

/** Every text of a guide a reader sees, command blocks and pictures apart. */
const prose = (g: Guide) => [
  g.title,
  g.metaTitle,
  g.description,
  g.intro,
  ...g.body.flatMap((b) => (b.type === "code" || b.type === "visual" ? [] : "text" in b ? [b.text] : b.items)),
  ...g.faq.flatMap((f) => [f.q, f.a]),
];

describe("guides (content pages)", () => {
  test("English, the source: one guide per topic", () => {
    expect(GUIDES.en.map((g) => g.topic).sort()).toEqual([...TOPICS].sort());
  });

  // What the product gained, in the guides that a newcomer reads first (docs/quick-start.md and docs/reference.md).
  test("English: the room guide starts with the one-command quick start, and names a PC as verified in containers only", () => {
    const g = GUIDES.en.find((x) => x.topic === "pi-room")!;
    const all = [...prose(g), ...g.body.flatMap((b) => (b.type === "code" ? [b.text] : []))].join("\n");
    expect(all).toContain("installer/install.sh | sudo bash\nsudo reboot");
    expect(all).toContain("Debian 13 or Ubuntu 24.04 LTS");
    expect(all).toContain("verified in containers only");
    expect(all).toContain("has not yet tried the quick start on real hardware");
    expect(all).not.toContain("22.04");
    const quick = g.body.findIndex((b) => b.type === "h2" && b.text.startsWith("Quick start"));
    const fleet = g.body.findIndex((b) => b.type === "h2" && b.text.startsWith("Several rooms"));
    expect(quick).toBeGreaterThan(0);
    expect(fleet).toBeGreaterThan(quick);
  });

  test("English: the TV guide covers the six brands and says none was run against a real TV", () => {
    const g = GUIDES.en.find((x) => x.topic === "tv-control")!;
    const all = prose(g).join("\n");
    for (const brand of ["LG", "Samsung", "Sony", "Roku", "Fire TV", "Google TV"]) expect(all, brand).toContain(brand);
    expect(all).toContain("none of the six has been run against a real TV by this project");
    // The library a Google TV is spoken to through is installed with the room software: no language may still say it is not.
    expect(all).toContain("Google TV: nothing on the TV.");
    for (const l of LANG_CODES) {
      const line = prose(GUIDES[l].find((x) => x.topic === "tv-control")!).find((t) => /^Google TV\s?[:：]/.test(t))!;
      expect(line.length, l).toBeLessThan(70);
    }
    expect(g.body.some((b) => b.type === "visual" && b.name === "tv-brands")).toBe(true);
    // The guide's address is the one other sites link to: it stays.
    expect(g.slug).toBe("control-lg-samsung-tv-from-meeting-table");
  });

  // The four guides added after the first eight say what the reference says of each feature, with the same limits.
  test("English: a PC, a Microsoft 365 calendar, the quick start and Settings each say what is not yet verified", () => {
    const all = (topic: GuideTopic) => {
      const g = GUIDES.en.find((x) => x.topic === topic)!;
      return [...prose(g), ...g.body.flatMap((b) => (b.type === "code" ? [b.text] : []))].join("\n");
    };
    const pc = all("pc-room");
    expect(pc).toContain("Debian 13 (trixie) or Ubuntu 24.04 LTS (noble)");
    expect(pc).toContain("verified in containers only");
    expect(pc).toContain("Nothing was run on real PC hardware");
    expect(pc).toContain("No laptop switch");
    expect(pc).not.toContain("22.04");
    const m365 = all("microsoft-365-calendar");
    expect(m365).toContain("verified against a stand-in for Microsoft Graph only, never against a real tenant");
    expect(m365).toContain("Do not add the Microsoft Graph application permission Calendars.Read under API permissions");
    expect(m365).toContain('-Role "Application Calendars.Read" -CustomResourceScope');
    expect(m365).toContain("only a Teams link in a room that does not join Teams, is shown as a booking and is not offered to join");
    const quick = all("quick-start");
    expect(quick).toContain("installer/install.sh | sudo bash\nsudo reboot");
    expect(quick).toContain("has not yet tried the quick start on real hardware");
    expect(quick).toContain("over plain HTTP");
    const settings = all("settings-updates");
    expect(settings).toContain("not yet on a room's own devices");
    expect(settings).toContain("Android installs only a newer version");
    expect(settings).toContain("sudo rm /var/lib/croom/settings-pin.json");
  });

  // Jitsi Meet on a server the organization names (docs/reference.md, "Join Jitsi Meet on a server of your own"): the guide
  // says how far the join was verified before its first step, and where each kind of call runs.
  test("English: the Jitsi Meet guide says where a call runs, and that the join was not yet tried in a real room", () => {
    const g = GUIDES.en.find((x) => x.topic === "jitsi-meet")!;
    const all = prose(g).join("\n");
    expect(g.slug).toBe("meeting-room-join-jitsi-meet-own-server");
    expect(g.description).toContain("not yet in a real room");
    expect(g.intro).toContain("tested against a stand-in and a self-hosted server in containers, and not yet in a real room");
    const warning = g.body.findIndex((b) => b.type === "warning");
    expect(warning).toBeGreaterThan(0);
    expect(warning).toBeLessThan(g.body.findIndex((b) => b.type === "steps"));
    const where = g.body[warning];
    expect("text" in where && where.text).toContain("tested against a stand-in for a Jitsi Meet server");
    expect("text" in where && where.text).toContain("not yet tried in a real room with a camera, a microphone and a TV, and nothing checked the sound or the picture");
    expect(all).toContain("A Zoom call runs on Zoom's servers, and a Google Meet call on Google's, whatever joins them");
    expect(all).toContain("you can host the server yourself, and a call on it then runs on your own machines");
    expect(all).toContain("A link to a server that is not on the list is never opened");
    expect(all).toContain("Reactions, Captions, Hide self view, Pin, admitting people from a lobby at the table, recording, locking the meeting and ending it for everyone");
    expect(all).toContain("The camera's live picture on the table does not show during a Jitsi meeting, and Frame people and Auto framing have no picture to work from then");
    expect(all).toContain("The key goes to the server it names and to no other");
    // Jitsi's public service is not a server of the organization's own, and nothing was tried against it.
    expect(all).toContain("meet.jit.si is Jitsi's own public service");
    expect(all).toContain("Nothing was tried against it");
    expect(all).not.toMatch(/Jitsi Meet (works|is supported)|production/i);
  });

  for (const lang of LANG_CODES) {
    describe(lang, () => {
      const guides = GUIDES[lang];

      // A translation is the English guide, block for block: the same pictures and commands at the same places.
      test("the same blocks, in the same order, as English; commands and pictures are not translated", () => {
        for (const g of guides) {
          const ref = GUIDES.en.find((x) => x.topic === g.topic)!;
          expect(g.body.map((b) => b.type), g.slug).toEqual(ref.body.map((b) => b.type));
          expect(g.body.map((b) => ("items" in b ? b.items.length : 1)), g.slug).toEqual(ref.body.map((b) => ("items" in b ? b.items.length : 1)));
          expect(g.body.flatMap((b) => (b.type === "visual" ? [b.name] : [])), g.slug).toEqual(ref.body.flatMap((b) => (b.type === "visual" ? [b.name] : [])));
          expect(g.faq.length, g.slug).toBe(ref.faq.length);
          expect(g.updated, g.slug).toBe(ref.updated);
        }
      });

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
