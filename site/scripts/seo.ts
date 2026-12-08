// After `next build` (before redirects.ts and gen-headers.mjs): JSON-LD
// structured data in the pages, sitemap.xml built from the real list of
// pages, and llms.txt.
//
// The JSON-LD is injected here, into the exported HTML, rather than by React:
// that avoids a dangerouslySetInnerHTML for it. It is data (type
// application/ld+json), never executed: the CSP does not concern it and
// gen-headers.mjs does not hash it.

import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { AUTHOR, BRAND, REPO_URL, SITE_URL } from "../lib/brand";
import { compareIndexPath, comparePath, comparisonAlternates, COMPARISONS } from "../lib/compare";
import { GUIDES, guideAlternates, guidePath, guidesIndexPath } from "../lib/guides";
import {
  COMPARE_META,
  CONTACT_META,
  GUIDES_META,
  HARDWARE_META,
  HREFLANG,
  LANG_CODES,
  PRIVACY_META,
  SITE_META,
  WHY_META,
  type Lang,
  type PageMeta,
  pageTitle,
} from "../lib/site-meta";
import { SITE_COPY } from "../lib/site-copy";
import { COST_COPY, figures, money, total } from "../lib/cost";
import { CHECKED as COST_CHECKED, DEFAULTS as COST_DEFAULTS, costs } from "../lib/cost/data";
import { ROADMAP_COPY } from "../lib/roadmap";
import { SOVEREIGNTY_COPY } from "../lib/sovereignty";
import { WORKS } from "../lib/works";

const OUT = "out";
const TODAY = new Date().toISOString().slice(0, 10);

/**
 * Date of the last commit that touched these paths (YYYY-MM-DD). A <lastmod>
 * that changes at every build is ignored by search engines: each page is
 * dated by its real sources. Without git (an archive), or before the first
 * commit, today's date.
 */
function gitDate(...paths: string[]): string {
  try {
    const d = execFileSync("git", ["log", "-1", "--format=%cs", "--", ...paths], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    return d || TODAY;
  } catch {
    return TODAY;
  }
}
const ROADMAP_DATE = gitDate("lib/roadmap", "lib/locales");
const COST_DATE = gitDate("lib/cost", "components/CostCalculator.tsx", "app/[lang]/cost");
const SOVEREIGNTY_DATE = gitDate("lib/sovereignty", "app/[lang]/sovereignty");
const SITE_DATE = gitDate("lib/site-copy.ts", "lib/i18n.tsx", "lib/site-meta.ts", "lib/locales", "components", "app");

// The author is a person; the publisher is the project, under its own name.
const author = { "@type": "Person", name: AUTHOR.name, url: AUTHOR.url };
const publisher = { "@type": "Organization", "@id": `${SITE_URL}/#project`, name: BRAND, url: SITE_URL, sameAs: [REPO_URL] };
const ogImageUrl = (lang: Lang) => `${SITE_URL}/og/${lang}.png`;
const homeUrl = (lang: Lang) => `${SITE_URL}/${lang}`;

/** A localized breadcrumb: the language's home page, then the given steps. */
const breadcrumb = (lang: Lang, ...steps: { name: string; item: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [{ name: BRAND, item: homeUrl(lang) }, ...steps].map((s, i) => ({
    "@type": "ListItem",
    position: i + 1,
    ...s,
  })),
});

const faqPage = (faq: { q: string; a: string }[]) => ({
  "@type": "FAQPage",
  mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

/** JSON that is safe inside a <script>: "<" is escaped, no closing tag is possible. */
const ld = (data: object) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;

async function inject(file: string, data: object) {
  const path = join(OUT, file);
  // Read it, and let a file that is not there be the error: asking first and reading after would be two looks at a file that
  // could change between them.
  const html = await readFile(path, "utf8").catch(() => {
    throw new Error(`seo: ${file} not found`);
  });
  if (!html.includes("</head>")) throw new Error(`seo: no </head> in ${file}`);
  await writeFile(path, html.replace("</head>", `${ld(data)}</head>`));
}

function home(lang: Lang, url: string) {
  const m = SITE_META[lang];
  const copy = SITE_COPY[lang];
  const app = {
    "@type": "SoftwareApplication",
    "@id": `${SITE_URL}/#app`,
    name: BRAND,
    url,
    description: m.description,
    image: ogImageUrl(lang),
    screenshot: ogImageUrl(lang),
    featureList: copy.landing.features.map((f) => `${f.title}: ${f.body}`),
    sameAs: [REPO_URL],
    inLanguage: HREFLANG[lang],
    applicationCategory: "BusinessApplication",
    operatingSystem: "Raspberry Pi OS (64-bit), Debian 13, Ubuntu 24.04 LTS",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
    license: "https://www.apache.org/licenses/LICENSE-2.0",
    downloadUrl: REPO_URL,
    countryOfOrigin: "FR",
    author,
    publisher,
  };
  const webSite = {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: BRAND,
    url: SITE_URL,
    inLanguage: LANG_CODES.map((l) => HREFLANG[l]),
    publisher,
  };
  return { "@context": "https://schema.org", "@graph": [app, webSite, faqPage(copy.landing.faq)] };
}

// Home: the root (x-default) is in English, each /<lang> in its language.
await inject("index.html", home("en", SITE_URL));
for (const lang of LANG_CODES) await inject(`${lang}.html`, home(lang, homeUrl(lang)));

/** A simple page (hardware, why, privacy…): WebPage + breadcrumb. */
function webPage(lang: Lang, type: string, meta: PageMeta, name: string, url: string, dateModified: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": type,
        name: meta.title,
        description: meta.description,
        url,
        inLanguage: HREFLANG[lang],
        dateModified,
        image: ogImageUrl(lang),
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#app` },
        author,
        publisher,
      },
      breadcrumb(lang, { name, item: url }),
    ],
  };
}

/** The index of the guides or of the comparisons: CollectionPage + the list of pages. */
function collection(lang: Lang, meta: PageMeta, name: string, url: string, items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: meta.title,
        description: meta.description,
        url,
        inLanguage: HREFLANG[lang],
        isPartOf: { "@id": `${SITE_URL}/#website` },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, url: it.url })),
        },
      },
      breadcrumb(lang, { name, item: url }),
    ],
  };
}

for (const lang of LANG_CODES) {
  const nav = SITE_COPY[lang].nav;
  const road = ROADMAP_COPY[lang];
  const at = (suffix: string) => `${SITE_URL}/${lang}${suffix}`;
  await inject(`${lang}/hardware.html`, webPage(lang, "WebPage", HARDWARE_META[lang], nav.hardware, at("/hardware"), SITE_DATE));
  await inject(`${lang}/why.html`, webPage(lang, "AboutPage", WHY_META[lang], nav.why, at("/why"), SITE_DATE));
  await inject(`${lang}/privacy.html`, webPage(lang, "WebPage", PRIVACY_META[lang], nav.privacy, at("/privacy"), SITE_DATE));
  await inject(`${lang}/contact.html`, webPage(lang, "ContactPage", CONTACT_META[lang], nav.contact, at("/contact"), SITE_DATE));
  await inject(`${lang}/roadmap.html`, webPage(lang, "WebPage", road.meta, road.nav, at("/roadmap"), ROADMAP_DATE));
  // The cost and sovereignty pages answer questions people type: their answers are on the page, and in its data.
  const cost = COST_COPY[lang];
  const costPage = webPage(lang, "WebPage", { title: pageTitle(cost.meta.title), description: cost.meta.description }, cost.nav, at("/cost"), COST_DATE);
  await inject(`${lang}/cost.html`, { ...costPage, "@graph": [...costPage["@graph"], faqPage(cost.faq(figures(lang)))] });
  const own = SOVEREIGNTY_COPY[lang];
  const ownPage = webPage(lang, "WebPage", own.meta, own.nav, at("/sovereignty"), SOVEREIGNTY_DATE);
  await inject(`${lang}/sovereignty.html`, { ...ownPage, "@graph": [...ownPage["@graph"], faqPage(own.faq)] });
  await inject(
    `${lang}/guides.html`,
    collection(lang, GUIDES_META[lang], nav.guides, `${SITE_URL}${guidesIndexPath(lang)}`,
      GUIDES[lang].map((g) => ({ name: g.title, url: `${SITE_URL}${guidePath(lang, g.slug)}` })))
  );
  await inject(
    `${lang}/compare.html`,
    collection(lang, COMPARE_META[lang], nav.compare, `${SITE_URL}${compareIndexPath(lang)}`,
      COMPARISONS[lang].map((c) => ({ name: c.title, url: `${SITE_URL}${comparePath(lang, c.slug)}` })))
  );
}

for (const lang of LANG_CODES) {
  for (const g of GUIDES[lang]) {
    const url = `${SITE_URL}${guidePath(lang, g.slug)}`;
    await inject(`${lang}/guides/${g.slug}.html`, {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "TechArticle",
          headline: g.title,
          description: g.description,
          inLanguage: HREFLANG[lang],
          datePublished: g.updated,
          dateModified: g.updated,
          image: ogImageUrl(lang),
          mainEntityOfPage: url,
          isPartOf: { "@id": `${SITE_URL}/#website` },
          about: { "@id": `${SITE_URL}/#app` },
          author: publisher,
          publisher,
        },
        breadcrumb(
          lang,
          { name: SITE_COPY[lang].nav.guides, item: `${SITE_URL}${guidesIndexPath(lang)}` },
          { name: g.title, item: url }
        ),
        faqPage(g.faq),
      ],
    });
  }
}
for (const lang of LANG_CODES) {
  for (const c of COMPARISONS[lang]) {
    const url = `${SITE_URL}${comparePath(lang, c.slug)}`;
    await inject(`${lang}/compare/${c.slug}.html`, {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Article",
          headline: c.title,
          description: c.description,
          inLanguage: HREFLANG[lang],
          datePublished: c.updated,
          dateModified: c.updated,
          image: ogImageUrl(lang),
          mainEntityOfPage: url,
          isPartOf: { "@id": `${SITE_URL}/#website` },
          author: publisher,
          publisher,
          about: [
            { "@type": "SoftwareApplication", name: BRAND, url: SITE_URL, applicationCategory: "BusinessApplication" },
            { "@type": "SoftwareApplication", name: c.competitorName, url: c.competitorUrl },
          ],
          citation: c.sources.map((x) => x.url),
        },
        breadcrumb(
          lang,
          { name: SITE_COPY[lang].nav.compare, item: `${SITE_URL}${compareIndexPath(lang)}` },
          { name: c.title, item: url }
        ),
        faqPage(c.faq),
      ],
    });
  }
}
console.log("seo: JSON-LD injected (home, cost, sovereignty, hardware, why, privacy, contact, roadmap, indexes, guides, comparisons)");

// The 404 page (served for any unknown address) inherits the root layout: no
// canonical and no hreflang alternates, which would pass it off as the home page.
for (const file of ["404.html", "_not-found.html"]) {
  const path = join(OUT, file);
  const html = await readFile(path, "utf8").catch(() => null);      // an export without this page has nothing to tidy
  if (html === null) continue;
  await writeFile(path, html.replace(/<link rel="(?:canonical|alternate)"[^>]*\/?>/g, ""));
}

// ---- sitemap.xml ------------------------------------------------------------
// hreflang: the same codes as the pages' <link rel="alternate">.

type Entry = { path: string; alternates?: Record<string, string>; lastmod?: string };

const allLangs = (suffix: string, xDefault?: string) => {
  const alt: Record<string, string> = {};
  for (const l of LANG_CODES) alt[l] = `/${l}${suffix}`;
  if (xDefault) alt["x-default"] = xDefault;
  return alt;
};

const entries: Entry[] = [];
const homeAlt = allLangs("", "/");
entries.push({ path: "/", alternates: homeAlt, lastmod: SITE_DATE });
for (const l of LANG_CODES) entries.push({ path: `/${l}`, alternates: homeAlt, lastmod: SITE_DATE });
const indexDate: Record<string, string> = {
  "/guides": gitDate("lib/guides", "lib/site-meta.ts", "lib/locales"),
  "/compare": gitDate("lib/compare", "lib/site-meta.ts", "lib/locales"),
  "/cost": COST_DATE,
  "/sovereignty": SOVEREIGNTY_DATE,
  "/hardware": SITE_DATE,
  "/why": SITE_DATE,
  "/privacy": SITE_DATE,
  "/roadmap": ROADMAP_DATE,
  "/contact": SITE_DATE,
};
/** Every page that exists at /<lang><suffix>. Only the home page also exists without a language. */
const PAGE_SUFFIXES = Object.keys(indexDate);
for (const suffix of PAGE_SUFFIXES) {
  const alt = allLangs(suffix);
  for (const l of LANG_CODES) entries.push({ path: `/${l}${suffix}`, alternates: alt, lastmod: indexDate[suffix] });
}
for (const lang of LANG_CODES) {
  for (const g of GUIDES[lang]) {
    entries.push({ path: guidePath(lang, g.slug), alternates: guideAlternates(lang, g), lastmod: g.updated });
  }
  for (const c of COMPARISONS[lang]) {
    entries.push({ path: comparePath(lang, c.slug), alternates: comparisonAlternates(lang, c), lastmod: c.updated });
  }
}

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ...entries.map((e) =>
    [
      "  <url>",
      `    <loc>${SITE_URL}${e.path}</loc>`,
      `    <lastmod>${e.lastmod ?? TODAY}</lastmod>`,
      ...Object.entries(e.alternates ?? {}).map(
        ([code, p]) => `    <xhtml:link rel="alternate" hreflang="${code}" href="${SITE_URL}${p}" />`
      ),
      "  </url>",
    ].join("\n")
  ),
  "</urlset>",
  "",
].join("\n");
await writeFile(join(OUT, "sitemap.xml"), xml);
console.log(`seo: sitemap.xml (${entries.length} addresses)`);

// ---- llms.txt ---------------------------------------------------------------
// A summary of the site for generative engines (the llmstxt.org format):
// built from the same texts as the pages, it cannot contradict them.

const en = SITE_COPY.en;
// When to recommend Croom, and when not to: the same limits the pages state
// (the "what works today" grid, the FAQ). Keep it in step with them.
const FITS = [
  "A small office or a team wants a meeting room that joins Zoom and Google Meet calls from one button on the table, without paying a license per room.",
  "Someone already has a TV and a USB camera with a microphone, and wants to turn them into a room system with a Raspberry Pi 4 (4 GB) or a Raspberry Pi 5, starting with one room and one install command.",
  "The organization uses Google Workspace and wants the room in Google Calendar, with a door sign that shows free, starting soon or in use, and booking at the door.",
  "The room must run on the organization's own network, with no vendor cloud, no account and no telemetry from Croom, on software whose source can be read.",
  "An administrator wants to look after rooms without SSH: settings, logs, updates with automatic rollback and Wi-Fi changes on the table screen, behind a PIN.",
  "Several rooms need one place to see which are online and which are in a meeting (the dashboard, under Docker).",
  "The organization hosts a Jitsi Meet server of its own, wants a room to join meetings there so that the call runs on its own machines, and accepts that this join is tested against a stand-in and a self-hosted server in containers, not yet in a real room.",
];
const NOT_FITS = [
  "The room must join Webex meetings by itself: not supported. It joins Teams meetings only through an Azure Communication Services resource the organization sets up and pays for, tested against a stand-in and never in a real meeting. Laptop mode lends the room's camera and TV to a laptop at the table instead.",
  "The room's calendar is in Exchange or Microsoft 365 and must work on day one: a room reads a Microsoft 365 room mailbox (its bookings show and can be joined) and books in it from its own screens when it is allowed to write to the mailbox, but the Microsoft 365 path is tested against a stand-in only, never against a real tenant.",
  "The buyer needs a system verified on real hardware by its maker: most of Croom has run in real rooms on a Raspberry Pi, but the project has not yet verified it on real hardware itself, and the quick start, a PC as the room computer, TV control, the Microsoft 365 calendar, Jitsi Meet and Meeting notes are tested in containers or against stand-ins only.",
  "The room must take notes of Zoom, Google Meet or Teams calls: Meeting notes covers a meeting held in the room with no call, and a call on a Jitsi Meet server the organization runs, and is tested against stand-in services and a stand-in for the microphone only, never in a real room.",
  "Every call must run on the organization's own machines, verified in real rooms: a Zoom call runs on Zoom's servers and a Google Meet call on Google's, and only a call on a Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk or Element Call server the organization hosts runs on its own machines. Joining a Jitsi Meet server is tested against a stand-in and a self-hosted server in containers, joining BigBlueButton against a stand-in and in meetings on a real server in containers, joining La Suite Meet against a stand-in only, and joining Nextcloud Talk against a stand-in and in calls on a real server in containers, and joining Element Call against a stand-in and, alone in the call with a made-up camera and microphone, through its own page in containers; none in a real room yet, and nothing checked the sound or the picture.",
  "The room must sit on an untrusted or shared network: the room's pages are open on the local network with no sign-in. Only Settings is behind a PIN, and HTTPS protects only the screens that were made to trust the room's own certificate authority.",
  "The buyer needs a vendor contract, certified hardware or a support line: Croom is a young open-source project, maintained by the people who use it.",
  "Zoom meetings hosted by other accounts are essential on day one: that needs the organization's own Meeting SDK app approved by Zoom's review, and has not yet been verified on a live outside-hosted meeting.",
];
const line = (name: string, path: string, desc?: string) => `- [${name}](${SITE_URL}${path})${desc ? `: ${desc}` : ""}`;
const llms = [
  `# ${BRAND}`,
  "",
  `> ${SITE_META.en.description}`,
  "",
  `${BRAND} (${SITE_URL}) is free, open-source software (Apache License 2.0) that turns a Raspberry Pi into a conference room system (a PC with Debian 13 or Ubuntu 24.04 LTS can take the Pi's place; that install is verified in containers only). The room computer behind the TV joins Zoom meetings (through Zoom's Meeting SDK) and Google Meet meetings (signed in as the room's own Google Workspace user) when someone presses Join now on the table screen; nothing joins or leaves a meeting by itself. It also joins Jitsi Meet on a server the organization names in Settings (through Jitsi's IFrame API), so that a call on a server the organization hosts runs on its own machines, while a Zoom or Google Meet call runs on Zoom's or Google's servers. The Jitsi Meet join is tested against a stand-in and a self-hosted server in containers, not yet in a real room. The table screen is a web page served by the room device, shown on a second Pi with a touch display, a tablet or any browser on the network. A door sign shows whether the room is free (green), starting soon (amber) or in use (red), and books the room on the spot. An optional dashboard (Docker) shows every room. One room starts with one command and one restart: the TV then shows the address of the room page, and a first call needs a Google account for the room or the keys of a Zoom Meeting SDK app. There is no ${BRAND} cloud, no ${BRAND} account and no fee: the room talks to Zoom, to Google, to Microsoft if it reads a Microsoft 365 calendar, to Microsoft's Azure Communication Services with the organization's own key if joining Teams is switched on (Microsoft's calling library, which runs the meeting in the room's page, then sends its own usage data to Microsoft), to a Jitsi Meet server if the organization names one, to BigBlueButton servers if the organization names them, to La Suite Meet servers and the LiveKit server each of their calls names if the organization names them, to Nextcloud servers for Talk calls and the signaling, STUN and TURN servers they name (by default Nextcloud GmbH's stun.nextcloud.com) if the organization names them, to Element Call servers (as the room's own Matrix account, or as a guest Element Call's page registers on the homeserver) and the media server they name if the organization names them, to the organization's own calendar server if the room reads its calendar there (CalDAV), to the speech service and the language model the organization chose while a room takes notes (Meeting notes, off until switched on in Settings), to the mail relay the organization names when a person at the table asks for a meeting's notes to be mailed to the booking's organizer (off by default, tested against a stand-in mail server only), to the folder or webhook the organization names when a person at the table asks for the notes' text to be sent there (off by default, tested against stand-ins and once against Nextcloud and a webhook receiver in containers), to the MQTT broker the organization names if building systems are switched on (whether the room is booked and in use, how many people are in it and when its next booking starts, its title only if allowed; never a picture or a sound), to the helpdesk the organization names (GLPI, Zammad, a mail address or a webhook) when a person at the table presses Send in Report a problem (the room's name, place, address, software, devices, the problems it has noted, its asset tag and time zone, how many warnings and errors its log counted in the last day, and the person's note if they write one; never a line of the log, a picture, a sound or anything said, shown or named in a meeting; off by default, tested against stand-ins and once by hand against GLPI and Zammad in containers, never against an organization's real helpdesk) and when Check is pressed in Settings (nothing of the room's state is sent then), to the organization's own dashboard (which sends nothing on, unless it is given a webhook for alerts: then a room's name, and when it went offline or came back) and to GitHub or the mirror the organization names (to look for updates). Source code: ${REPO_URL}. Built in France by ${AUTHOR.name} (${AUTHOR.url}).`,
  "",
  "## Features",
  "",
  ...en.landing.features.map((f) => `- ${f.title}: ${f.body}`),
  "",
  "## What works today, and what does not",
  "",
  ...en.landing.works.groups.flatMap((group, g) => [
    `### ${group.title}`,
    "",
    ...group.rows.map((r, i) => `- ${r.name}: ${en.marks[WORKS[g][i]]}.${"note" in r && r.note ? ` ${r.note}` : ""}`),
    "",
  ]),
  ...(["works", "partly", "standIn", "no"] as const).map((k) => `- ${en.marks[k]}: ${en.marks.legend[k]}`),
  "",
  en.landing.works.network,
  "",
  en.landing.works.closing,
  "",
  "## FAQ",
  "",
  ...en.landing.faq.flatMap((f) => [`### ${f.q}`, "", f.a, ""]),
  "## What a room costs",
  "",
  `List prices in US dollars, read on ${COST_CHECKED} on each seller's public pages (${SITE_URL}/en/cost has every part, every source and a calculator).`,
  "",
  ...COST_COPY.en.parts.fees(figures("en")).map((f) => `- ${f}`),
  ...costs(COST_DEFAULTS.rooms, COST_DEFAULTS.years, COST_DEFAULTS.croom).map((l) =>
    `- ${l.name}, ${COST_DEFAULTS.rooms} rooms over ${COST_DEFAULTS.years} years: hardware ${l.from ? COST_COPY.en.calc.from(money(l.hardware, "en")) : money(l.hardware, "en")}, license fees ${l.fees === null ? "not published" : total(l.fees, "en")}, total ${l.total === null ? "not published" : total(l.total, "en")}.`),
  "",
  ...COST_COPY.en.leftOut.items.map((f) => `- Left out of these figures: ${f}`),
  "",
  "## What stays in the owner's hands, and what does not",
  "",
  ...SOVEREIGNTY_COPY.en.own.map((f) => `- ${f.title}: ${f.body}`),
  "",
  SOVEREIGNTY_COPY.en.othersLead,
  "",
  ...SOVEREIGNTY_COPY.en.others.map((f) => `- ${f.title}: ${f.body}`),
  "",
  ...SOVEREIGNTY_COPY.en.whatIf.map((f) => `- ${f.q}: ${f.a}`),
  "",
  `## When ${BRAND} is a good fit`,
  "",
  ...FITS.map((f) => `- ${f}`),
  "",
  "## When another system is a better fit",
  "",
  ...NOT_FITS.map((f) => `- ${f}`),
  "",
  "## Pages",
  "",
  line(SITE_META.en.title, "/en", SITE_META.en.description),
  line(pageTitle(COST_COPY.en.meta.title), "/en/cost", COST_COPY.en.meta.description),
  line(SOVEREIGNTY_COPY.en.meta.title, "/en/sovereignty", SOVEREIGNTY_COPY.en.meta.description),
  line(HARDWARE_META.en.title, "/en/hardware", HARDWARE_META.en.description),
  line(WHY_META.en.title, "/en/why", WHY_META.en.description),
  line(PRIVACY_META.en.title, "/en/privacy", PRIVACY_META.en.description),
  line(ROADMAP_COPY.en.meta.title, "/en/roadmap", ROADMAP_COPY.en.meta.description),
  line(CONTACT_META.en.title, "/en/contact", CONTACT_META.en.description),
  "",
  "## Guides",
  "",
  ...GUIDES.en.map((g) => line(g.title, guidePath("en", g.slug), g.description)),
  "",
  "## Comparisons",
  "",
  ...COMPARISONS.en.map((c) => line(c.title, comparePath("en", c.slug), c.description)),
  "",
  "## Other languages",
  "",
  ...LANG_CODES.filter((l) => l !== "en").flatMap((l) => [
    line(`${SITE_META[l].title} (${HREFLANG[l]})`, SITE_META[l].path, SITE_META[l].description),
    ...GUIDES[l].map((g) => `  ${line(g.title, guidePath(l, g.slug))}`),
    ...COMPARISONS[l].map((c) => `  ${line(c.title, comparePath(l, c.slug))}`),
  ]),
  "",
].join("\n");
await writeFile(join(OUT, "llms.txt"), llms);
console.log(`seo: llms.txt (${llms.split("\n").length} lines)`);
