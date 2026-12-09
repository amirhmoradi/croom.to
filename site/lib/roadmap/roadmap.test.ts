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

  test("next: eleven items, in their order; ideas: two; what a room does today: the home page's nine features", () => {
    expect(ROADMAP.filter((i) => i.status === "next").map((i) => i.id)).toEqual([
      "real-hardware",
      "zoom-outside-hosts",
      "ai-with-your-provider",
      "door-sign-https",
      "la-suite-meet",
      "nextcloud-talk",
      "element-call",
      "jitsi-own-transcripts",
      "signed-releases",
      "notes-to-your-tools",
      "report-a-problem",
    ]);
    expect(ROADMAP.filter((i) => i.status === "idea").map((i) => i.id)).toEqual([
      "settings-in-more-languages",
    ]);
    const shipped = ROADMAP.filter((i) => i.status === "shipped");
    expect(shipped.map((i) => i.id)).toEqual([...SHIPPED_IDS]);
    for (const lang of LANG_CODES) {
      expect(shipped.map((i) => i.text[lang]), lang).toEqual(SITE_COPY[lang].landing.features);
    }
  });

  test("English: what is built is not promised again, and what is only tested says so", () => {
    const en = Object.fromEntries(ROADMAP.map((i) => [i.id, i.text.en]));
    expect(en["real-hardware"].body).toContain("So are HTTPS on the room's pages, the room's screens in other languages, joining Microsoft Teams, Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk and Element Call, Meeting notes and where they are sent, calendars on your own server (CalDAV), the room's state for building systems (MQTT), reporting a problem, updates from a mirror and the dashboard's metrics and alerts.");
    expect(en["real-hardware"].body).toContain("CalDAV against Radicale and Nextcloud; MQTT against Mosquitto and Home Assistant; a mirror on Forgejo; the metrics and alerts with Prometheus, Grafana and ntfy; a report of a problem sent to GLPI and Zammad; Meeting notes sent to Nextcloud and to a webhook receiver;");
    // docs/reference.md: BigBlueButton, La Suite Meet, Nextcloud Talk and Element Call joined calls on real servers in containers.
    expect(en["real-hardware"].body).toContain("The room also joined real calls in containers, with a made-up camera and microphone: on BigBlueButton 4.0.2 with Greenlight 3.9, with a moderator in a second browser; on La Suite Meet 1.39, with a host in the call on the same machine; on Nextcloud Talk, with nobody else in the call; and on Element Call, as its own account and as a guest, alone.");
    expect(en["real-hardware"].body).not.toContain("has not joined a call there");
    expect(en["real-hardware"].body).toContain("Teams was tested against a stand-in only.");
    expect(en["real-hardware"].body).toContain("no room has been in a real Teams meeting or in a call where real people hear each other on any platform, and no room has taken notes with a real microphone");
    expect(en["real-hardware"].body).not.toContain("BigBlueButton was tested against a stand-in only");
    expect(en["ai-with-your-provider"].title).toBe("More AI help in the room, with the provider you choose");
    expect(en["ai-with-your-provider"].body).toContain("Meeting notes are built");
    expect(en["ai-with-your-provider"].body).toContain("kept in the room or also mailed to the meeting's organizer. Next: live captions and translation.");
    expect(en["ai-with-your-provider"].body).not.toContain("Next: notes sent by mail");
    expect(en["meeting-notes"].body).toContain("Tested against stand-ins only.");
    expect(en["door-sign-https"].body).toContain("The door sign app still talks to the room over plain HTTP.");
    // Webex is not planned (owner, 2026-12-08): the way in is a Service App only a paid Webex organization can make, and the project has none.
    expect(en["webex"]).toBeUndefined();
    expect(en["settings-in-more-languages"].body).toContain("are still in English");
    // What is only planned says so, and what exists today is not promised again.
    expect(en["notes-to-your-tools"].body).toContain("can be mailed to the meeting's organizer. Next: send them to");
    for (const id of ["la-suite-meet", "nextcloud-talk", "element-call", "jitsi-own-transcripts", "signed-releases", "notes-to-your-tools", "report-a-problem"])
      expect(en[id].body, id).not.toMatch(/\b(is|are|was|were) (built|designed|tested)\b|\bready to\b/i);
    // Built in the integrations wave: off the roadmap, and on the list of what is tested only.
    for (const id of ["caldav-calendars", "notes-on-your-network", "bigbluebutton", "building-systems", "fleet-alerts", "updates-from-your-mirror"])
      expect(en[id], id).toBeUndefined();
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
