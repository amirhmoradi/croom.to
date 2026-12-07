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

  test("next: eleven items, in their order; ideas: eight; what a room does today: the home page's nine features", () => {
    expect(ROADMAP.filter((i) => i.status === "next").map((i) => i.id)).toEqual([
      "real-hardware",
      "zoom-outside-hosts",
      "ai-with-your-provider",
      "door-sign-https",
      "caldav-calendars",
      "notes-on-your-network",
      "bigbluebutton",
      "la-suite-meet",
      "building-systems",
      "fleet-alerts",
      "updates-from-your-mirror",
    ]);
    expect(ROADMAP.filter((i) => i.status === "idea").map((i) => i.id)).toEqual([
      "webex",
      "settings-in-more-languages",
      "nextcloud-talk",
      "element-call",
      "jitsi-own-transcripts",
      "signed-releases",
      "notes-to-your-tools",
      "report-a-problem",
    ]);
    const shipped = ROADMAP.filter((i) => i.status === "shipped");
    expect(shipped.map((i) => i.id)).toEqual([...SHIPPED_IDS]);
    for (const lang of LANG_CODES) {
      expect(shipped.map((i) => i.text[lang]), lang).toEqual(SITE_COPY[lang].landing.features);
    }
  });

  test("English: what is built is not promised again, and what is only tested says so", () => {
    const en = Object.fromEntries(ROADMAP.map((i) => [i.id, i.text.en]));
    expect(en["real-hardware"].body).toContain("So are HTTPS on the room's pages, the room's screens in other languages, joining Microsoft Teams and Meeting notes.");
    expect(en["real-hardware"].body).toContain("no room has been in a real Teams meeting, and no room has taken notes with a real microphone");
    expect(en["ai-with-your-provider"].title).toBe("More AI help in the room, with the provider you choose");
    expect(en["ai-with-your-provider"].body).toContain("Meeting notes are built");
    expect(en["ai-with-your-provider"].body).toContain("kept in the room or also mailed to the meeting's organizer. Next: live captions and translation.");
    expect(en["ai-with-your-provider"].body).not.toContain("Next: notes sent by mail");
    expect(en["meeting-notes"].body).toContain("Tested against stand-ins only.");
    expect(en["door-sign-https"].body).toContain("The door sign app still talks to the room over plain HTTP.");
    expect(en["webex"].body).not.toContain("Teams");
    expect(en["settings-in-more-languages"].body).toContain("are still in English");
    // What is only planned says so, and what exists today is not promised again.
    expect(en["caldav-calendars"].body).toStartWith("A room reads Google Calendar or Microsoft 365 today. Next:");
    expect(en["notes-on-your-network"].body).toStartWith("Meeting notes can already use a speech service and a language model on your own machines. Next:");
    expect(en["updates-from-your-mirror"].body).toContain("only when someone presses Update, and fetches it from GitHub");
    expect(en["building-systems"].body).toContain("never a picture or a sound");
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
