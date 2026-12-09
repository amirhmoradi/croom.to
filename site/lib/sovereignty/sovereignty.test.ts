import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SOVEREIGNTY_COPY, dependRows, sovereigntyImage } from ".";
import { CHECKED, DEPEND_SOURCES, SOURCES } from "./data";
import { LANG_CODES } from "../site-meta";

type L = (typeof LANG_CODES)[number];

/** "No telemetry of ours", as each language's privacy page says it: Microsoft's library on the Teams path sends its own. */
const OURS: Record<L, string> = {
  en: "no telemetry of ours", fr: "télémétrie de notre part", de: "Telemetrie von uns", es: "telemetría nuestra",
  pt: "telemetria nossa", nl: "telemetrie van ons", id: "telemetri yang dikirim kepada kami", ja: "私たちへのテレメトリー",
  zh: "发给我们的遥测", ar: "نجمعها نحن", fa: "تله‌متری‌ای از سوی ما",
};

const texts = (lang: L): string[] => {
  const c = SOVEREIGNTY_COPY[lang];
  return [
    c.nav, c.home.title, c.home.lead, ...c.home.points, c.home.limit, c.home.link, c.title, c.lead, c.ownTitle, ...c.own.flatMap((t) => [t.title, t.body]),
    c.dependTitle, c.dependLead, c.colCroom, c.colLicensed, ...c.depend.flatMap((r) => [r.criterion, r.croom, r.licensed]),
    c.othersTitle, c.othersLead, ...c.others.flatMap((t) => [t.title, t.body]), c.fitTitle, c.fitLead, ...c.fit.flatMap((t) => [t.title, t.body]), c.fitLimits, c.whatIfTitle, ...c.whatIf.flatMap((f) => [f.q, f.a]),
    c.privacyLink, c.costLink, ...c.faq.flatMap((f) => [f.q, f.a]), c.meta.title, c.meta.description, ...c.sharePoints,
  ];
};

describe("sovereignty", () => {
  test("the same shape in every language: five things owned, five rows, six dependencies (AI services among them), four strengths for confidential work, six what-ifs, six questions", () => {
    for (const lang of LANG_CODES) {
      const c = SOVEREIGNTY_COPY[lang];
      expect([c.home.points.length, c.own.length, c.depend.length, c.others.length, c.fit.length, c.whatIf.length, c.faq.length, c.sharePoints.length], lang).toEqual([3, 5, 5, 6, 4, 6, 6, 4]);
      expect(Object.keys(c).sort(), lang).toEqual(Object.keys(SOVEREIGNTY_COPY.en).sort());
    }
  });

  // The home page's section names regulated sectors, so it says their limits beside them, as the page does: no
  // certification, no independent audit, not tried on real hardware, and a call on Zoom, Google Meet or Teams is not the
  // owner's. In the page's own words (fitLead, the answer on regulated sectors, word for word), never more.
  test("the home section: where Croom fits, with its limits and the call that is not the owner's, in every language", () => {
    const c = SOVEREIGNTY_COPY.en;
    expect(c.home.lead).toBe("Where Croom fits best: public administrations, healthcare, finance, law firms, research labs, and any organization that must keep things confidential.");
    expect(c.home.limit).toBe(
      "Croom keeps the room in your hands, and a call too when it runs on a server you host. It holds no certification, has had no independent security audit and has not been tried on real hardware, so review it as you would any software you run yourself. A call on Zoom, Google Meet or Teams still runs on those companies' servers."
    );
    const fitQ = c.faq.findIndex((f) => f.q === "Is Croom suited to regulated sectors and confidential work?");
    for (const lang of LANG_CODES) {
      const l = SOVEREIGNTY_COPY[lang];
      expect(l.home.lead, lang).toContain("Croom");
      // the answer on regulated sectors: its sentence on the limits, then its sentence on the call, word for word
      const fit = l.faq[fitQ].a.split(/(?<=[.。])\s*/);
      const call = fit.find((t) => t.includes("Teams"))!;
      const limits = fit[fit.indexOf(call) - 1];
      expect(call, lang).toContain("Google Meet");
      expect(limits, lang).toMatch(/certification|Zertifizierung|certificación|certificação|certificering|sertifikasi|認証|认证|شهادة|گواهی/);
      expect(l.home.limit, lang).toEndWith(call);
      expect(l.home.limit.indexOf(limits), lang).toBeGreaterThan(0);
      if (lang !== "en") expect([l.home.lead, l.home.limit], lang).not.toEqual([c.home.lead, c.home.limit]);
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

  // The share image (scripts/og.ts): the page's title and four short points, readable when LinkedIn shows the card at
  // about 550 px; LinkedIn cuts an og:title past about 70 characters.
  test("the share image: the page's title and four short points, a file of its own per language, an alt text that says them", () => {
    expect(SOVEREIGNTY_COPY.en.sharePoints).toEqual([
      "Open source, every line can be audited",
      "On your own machines, no vendor cloud, no account",
      "No license anyone can take away",
      "Calls can stay on a server you host",
    ]);
    for (const lang of LANG_CODES) {
      const c = SOVEREIGNTY_COPY[lang];
      const cjk = lang === "ja" || lang === "zh";
      expect(c.sharePoints, lang).toHaveLength(4);
      // at most eight words in the title, and points of two lines at most (scripts/og.ts checks the lines as it draws)
      expect(cjk ? [...c.title].length <= 16 : c.title.split(/\s+/).length <= 8, `${lang} ${c.title}`).toBe(true);
      for (const p of c.sharePoints) expect([...p].length, `${lang} ${p}`).toBeLessThanOrEqual(cjk ? 28 : 64);
      // A colon would need French spacing, and a period would read as two points.
      for (const p of c.sharePoints) expect(p, lang).not.toMatch(/[:;.。]/);
      if (lang !== "en") expect(c.sharePoints, lang).not.toEqual(SOVEREIGNTY_COPY.en.sharePoints);
      expect(c.meta.title.length, lang).toBeLessThanOrEqual(70);

      const img = sovereigntyImage(lang);
      expect(img).toMatchObject({ url: `/og/sovereignty-${lang}.png`, width: 1200, height: 630, type: "image/png" });
      expect(img.alt, lang).toStartWith("Croom");
      for (const t of [c.title, ...c.sharePoints]) expect(img.alt, lang).toContain(t);
      expect(img.alt, lang).not.toContain("Raspberry Pi");
      const png = readFileSync(join(import.meta.dir, "..", "..", "public", img.url));
      expect(png.subarray(1, 4).toString(), lang).toBe("PNG");
      expect([png.readUInt32BE(16), png.readUInt32BE(20)], lang).toEqual([1200, 630]);
      expect(png.length, lang).toBeLessThan(200 * 1024);
    }
    expect(sovereigntyImage("fr").alt).toStartWith("Croom : Une salle de réunion qui reste à vous. ");
    expect(sovereigntyImage("ja").alt).toStartWith("Croom：あなたのものであり続ける会議室。");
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
  // only on a Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk or Element Call server the organization hosts, and no such join was tried in a real room. The page says all three.
  test("English: the limits are on the page", () => {
    const c = SOVEREIGNTY_COPY.en;
    expect(c.othersLead).toBe("To be honest, the room is yours, and a call is yours only on a Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk or Element Call server of your own. This is what a Croom room still needs from others.");
    const others = c.others.map((t) => t.body).join(" ");
    for (const words of ["A Zoom call runs on Zoom's servers, and a Google Meet call on Google's", "host that server yourself, and the call runs on your own machines",
      "tested against a stand-in and a self-hosted server in containers, not yet in a real room",
      "no company behind it and no support line", "Zoom reviews that app"]) expect(others).toContain(words);
    const inHouse = c.faq.find((f) => f.q === "Does Croom keep my meetings in-house?")!.a;
    expect(inHouse).toStartWith("Only when the meeting runs on a Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk or Element Call server that you host.");
    expect(inHouse).toContain("The same goes for BigBlueButton on a server of yours, a join tested against a stand-in and in meetings on a real server in containers.");
    expect(inHouse).toContain("And for La Suite Meet and Nextcloud Talk on a server of yours, joins tested against a stand-in and in calls on a real server in containers.");
    expect(inHouse).toContain("And for Element Call on a server of yours, a join tested against a stand-in, and made once in containers, alone in the call.");
    expect(inHouse).toContain("A Zoom call runs on Zoom's servers and a Google Meet call on Google's, whatever joins them");
    expect(inHouse).toContain("not yet in a real room");
    expect(c.whatIf[0].a).toContain("A Zoom or Google Meet call needs the internet");
    expect(c.faq.find((f) => f.q === "Does a Croom room work without the internet?")!.a).toContain(
      "A call on a Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk or Element Call server on your own network has not been tried without the internet"
    );
    // No language is left saying less: the lead, the meeting itself, the what-if on terms, three answers, the keys and the call
    // kept on your machines for confidential work each name Jitsi Meet.
    for (const lang of LANG_CODES) expect(texts(lang).filter((t) => t.includes("Jitsi Meet")).length, lang).toBe(8);
    // BigBlueButton, in its own words, wherever a call on your own server is said to be yours: the lead, the meeting itself,
    // the call kept on your machines (without notes: they are Jitsi Meet's only) and three answers.
    for (const lang of LANG_CODES) expect(texts(lang).filter((t) => t.includes("BigBlueButton")).length, lang).toBe(6);
    // La Suite Meet, in the same six places, now that it is built (tested against a stand-in), and no longer on the roadmap.
    for (const lang of LANG_CODES) expect(texts(lang).filter((t) => t.includes("La Suite Meet")).length, lang).toBe(6);
    // Nextcloud Talk, in the same six places (tested against a stand-in, and in calls on a real server in containers),
    // with the STUN server of Nextcloud GmbH its page uses unless the organization's server names another.
    for (const lang of LANG_CODES) {
      expect(texts(lang).filter((t) => t.includes("Nextcloud Talk")).length, lang).toBe(6);
      expect(SOVEREIGNTY_COPY[lang].others.filter((t) => t.body.includes("Nextcloud Talk") && t.body.includes("Nextcloud GmbH")).length, lang).toBe(1);
      expect(SOVEREIGNTY_COPY[lang].fitLimits, lang).not.toContain("Nextcloud Talk");
    }
    expect(c.others.find((t) => t.title === "The meeting itself")!.body).toContain(
      "that join is tested against a stand-in, and in calls on a real server in containers with nobody else in them, never in a real room."
    );
    expect(c.others.find((t) => t.title === "The meeting itself")!.body).toContain(
      "It also joins BigBlueButton on servers you name, in the same way; that join is tested against a stand-in, and in meetings on a real server in containers, never in a real room."
    );
    expect(c.others.find((t) => t.title === "The meeting itself")!.body).toContain(
      "It also joins La Suite Meet on servers you name, in the same way; that join is tested against a stand-in, and in calls on a real server in containers, never in a real room."
    );
    // and in every language, both sentences say the calls on a real server in containers (T-017)
    const containers: Record<(typeof LANG_CODES)[number], string> = { en: "containers", fr: "conteneurs", de: "Containern", es: "contenedores", nl: "containers", pt: "contêineres", ja: "コンテナ", zh: "容器", ar: "حاويات", fa: "کانتینر", id: "kontainer" };
    for (const lang of LANG_CODES) {
      const l = SOVEREIGNTY_COPY[lang];
      // the meeting itself: from its La Suite Meet sentence up to its Nextcloud Talk one
      const meeting = l.others.find((t) => t.body.includes("La Suite Meet") && t.body.includes("Jitsi Meet"))!.body;
      const from = meeting.indexOf("La Suite Meet");
      expect(meeting.slice(from, meeting.indexOf("Nextcloud Talk", from)), lang).toContain(containers[lang]);
      // the in-house answer: a sentence that names La Suite Meet with the calls in containers, and not with the list of every server
      const sentences = l.faq.flatMap((f) => f.a.split(/(?<=[.。])\s*/));
      expect(sentences.filter((t) => t.includes("La Suite Meet") && t.includes(containers[lang]) && !t.includes("Jitsi Meet")).length, lang).toBe(1);
    }
    // Element Call, in the same six places and in the keys (its Matrix account's password), now that it is built: tested against a stand-in, and joined once
    // through Element Call's own page in a real Element Call, Synapse and LiveKit in containers, alone in the call (T-012); never in a call with anyone else.
    for (const lang of LANG_CODES) expect(texts(lang).filter((t) => t.includes("Element Call")).length, lang).toBe(7);
    expect(c.others.find((t) => t.title === "The meeting itself")!.body).toContain(
      "It also joins Element Call on servers you name, signed in as the room's own Matrix account, or as a guest its page registers there; that join is tested against a stand-in, and was made once in containers through Element Call's own page, alone in the call with a made-up camera and microphone, never in a call with anyone else."
    );
    // Confidential work: the strengths are said with what is not done yet, and nothing names a sector it may not.
    expect(c.fitLimits).toContain("Croom holds no certification, has had no independent security audit and has not been tried on real hardware");
    expect(c.fitLimits).toContain("over plain HTTP unless a screen trusts the room's own certificate authority");
    const fitFaq = c.faq.find((f) => f.q === "Is Croom suited to regulated sectors and confidential work?")!.a;
    expect(fitFaq).toContain("A call on Zoom, Google Meet or Teams still runs on those companies' servers");
    // docs/reference.md, "Software updates": the TV Pi and the table Pi go back by themselves, the door sign cannot. And the
    // Teams path's Microsoft library sends its own telemetry to Microsoft, so "no telemetry" is said of Croom's makers only.
    expect(c.fit[2].body).toContain("no telemetry of ours");
    expect(c.fit[3].body).toContain("The room computer and the table Pi go back by themselves");
    for (const lang of LANG_CODES) expect(SOVEREIGNTY_COPY[lang].fit[3].body, lang).toContain("Pi");
    // The same two precisions in the what-if on a failed update and in the answer on what a room sends its makers.
    const updateWhatIf = c.whatIf.find((f) => f.q === "An update goes wrong")!.a;
    expect(updateWhatIf).toContain("The room computer and the table Pi go back by themselves");
    expect(updateWhatIf).not.toContain("A room goes back");
    expect(c.faq[3].q).toBe("Does Croom send data to its makers?");
    expect(c.faq[3].a).toContain("no telemetry of ours");
    for (const lang of LANG_CODES) {
      const t = SOVEREIGNTY_COPY[lang];
      expect(t.whatIf[3].a, lang).toContain("Pi");
      expect(t.fit[2].body, lang).toContain(OURS[lang]);
      expect(t.faq[3].a, lang).toContain(OURS[lang]);
    }
    for (const lang of LANG_CODES) for (const t of texts(lang)) expect(t, lang).not.toMatch(/militar|defen[cs]e|armed forces|weapon/i);
    // A calendar on your own server (CalDAV) is built: named where the calendar and the keys are, with what it was tried against,
    // and no longer on the roadmap, in every language.
    expect(c.others.find((t) => t.title === "The calendar")!.body).toContain(
      "a calendar on a server of your own that speaks CalDAV, such as Nextcloud: then the calendar stays on your machines too. That is tested against a stand-in and against Radicale and Nextcloud in containers, not yet in a real room."
    );
    expect(c.own.find((t) => t.title === "The keys")!.body).toContain("the password of your own calendar server");
    expect(c.own.find((t) => t.title === "The keys")!.body).toContain("the MQTT broker's password, the password of the room's Matrix account for Element Call, ");
    expect(c.fitLimits).not.toContain("calendar");
    for (const lang of LANG_CODES) {
      const l = SOVEREIGNTY_COPY[lang];
      expect(l.others.filter((t) => t.body.includes("CalDAV") && t.body.includes("Radicale") && t.body.includes("Nextcloud")).length, lang).toBe(1);
      // BigBlueButton, La Suite Meet and Element Call are built (tested against a stand-in): said beside Jitsi Meet, in the meeting itself, and
      // not in what is not done yet, which ends with updates (from GitHub, or a mirror tested against Forgejo)
      for (const name of ["BigBlueButton", "La Suite Meet", "Element Call"]) {
        expect(l.fitLimits, `${lang} ${name}`).not.toContain(name);
        expect(l.others.filter((t) => t.body.includes(name) && t.body.includes("Jitsi Meet")).length, `${lang} ${name}`).toBe(1);
      }
      expect(l.fitLimits.indexOf("GitHub"), lang).toBeGreaterThan(-1);
      expect(l.fitLimits.indexOf("Forgejo"), lang).toBeGreaterThan(l.fitLimits.indexOf("GitHub"));
    }
    // The one licensed plan that is free is named where the fee is.
    expect(c.depend[4].licensed).toContain("Microsoft Teams Rooms Basic is the exception");
  });
});
