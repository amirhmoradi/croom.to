// A smoke test in a real browser, on the static export served with the
// headers of out/_headers (the strictest policy the site can be served
// with): the home page renders in English, French and Arabic with the right
// `lang` and `dir`, changing language works, no script is blocked and the
// console stays clean. Also: addresses without an extension resolve on both
// kinds of static host, and the previous site's addresses lead somewhere.
//
// A file named *.e2e.ts: run by `bun run test:e2e`.

import { afterAll, afterEach, beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import type { Browser, BrowserContext, Page } from "playwright-core";
import { launchBrowser } from "./helpers/browser";
import { E2E_ORIGIN, E2E_PORT, startServer, type E2eServer } from "./helpers/server";
import { LANGS } from "../components/LangToggle";
import { CONTACT_ENDPOINT } from "../lib/brand";
import { SITE_COPY } from "../lib/site-copy";
import { LANG_CODES, SITE_META } from "../lib/site-meta";
import { OLD_URLS } from "../scripts/redirects";

const OUT_DIR = join(import.meta.dir, "..", "out");
/** A language's own name, as the language menu writes it. */
const nameOf = (code: string) => LANGS.find((l) => l.code === code)!.name;

let server: E2eServer;
let folderServer: E2eServer;
let browser: Browser;
let context: BrowserContext | undefined;
let problems: string[] = [];

beforeAll(async () => {
  server = startServer(OUT_DIR);
  // The other kind of host: a folder wins over a file of the same name.
  folderServer = startServer(OUT_DIR, { port: E2E_PORT + 1, mode: "folder" });
  browser = await launchBrowser();
});
afterAll(async () => {
  await browser?.close();
  server?.stop();
  folderServer?.stop();
});
afterEach(async () => {
  await context?.close();
  context = undefined;
});

async function open(path: string, { width = 1440, height = 900, locale = "en-US", origin = E2E_ORIGIN } = {}): Promise<Page> {
  context = await browser.newContext({ viewport: { width, height }, locale });
  problems = [];
  const page = await context.newPage();
  page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
  page.on("pageerror", (e) => problems.push(String(e)));
  await page.goto(`${origin}${path}`, { waitUntil: "networkidle" });
  return page;
}

const htmlAttrs = (page: Page) =>
  page.evaluate(() => ({ lang: document.documentElement.lang, dir: document.documentElement.dir || "ltr" }));
const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const brokenImages = (page: Page) =>
  page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 30));
    }
    await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
    return [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src);
  });

describe("home page", () => {
  for (const [lang, dir, htmlLang] of [
    ["en", "ltr", "en"],
    ["fr", "ltr", "fr"],
    ["ar", "rtl", "ar"],
  ] as const) {
    test(
      `/${lang}: renders with lang="${htmlLang}" and dir="${dir}", pictures load, nothing overflows, the console is clean`,
      async () => {
        const page = await open(`/${lang}`);
        expect(await htmlAttrs(page)).toEqual({ lang: htmlLang, dir });
        expect(await page.title()).toBe(SITE_META[lang].title);
        expect(await page.locator("h1").innerText()).toBe(SITE_COPY[lang].hero.title);
        // The product's four screenshots are on the page (the door sign twice), and all of them load.
        expect(await page.locator('img[src^="/screens/"]').count()).toBe(5);
        expect(await brokenImages(page)).toEqual([]);
        expect(await overflow(page)).toBe(0);
        // The three status chips, the site's signature.
        const chips = page.getByRole("list", { name: SITE_COPY[lang].hero.chipsLabel }).getByRole("listitem");
        expect(await chips.allInnerTexts()).toEqual(Object.values(SITE_COPY[lang].hero.chips));
        expect(problems).toEqual([]);
      },
      60_000
    );
  }

  test(
    "a phone of 390 px: the eleven home pages fit, with no horizontal scroll",
    async () => {
      const page = await open("/en", { width: 390, height: 844 });
      for (const lang of LANG_CODES) {
        await page.goto(`${E2E_ORIGIN}/${lang}`, { waitUntil: "networkidle" });
        expect(await overflow(page), lang).toBe(0);
      }
      expect(problems).toEqual([]);
    },
    120_000
  );

  test(
    "the root is English for an English browser, and sends a French browser to /fr before anything is drawn",
    async () => {
      let page = await open("/");
      expect(new URL(page.url()).pathname).toBe("/");
      expect(await htmlAttrs(page)).toEqual({ lang: "en", dir: "ltr" });
      expect(problems).toEqual([]);
      await context!.close();

      page = await open("/?x=1#features", { locale: "fr-FR" });
      expect(page.url()).toBe(`${E2E_ORIGIN}/fr?x=1#features`);
      expect(await htmlAttrs(page)).toEqual({ lang: "fr", dir: "ltr" });
      // The inline redirect script ran: the policy allows it by its hash.
      expect(problems).toEqual([]);
    },
    60_000
  );
});

describe("changing language", () => {
  test(
    "on the home page: the menu switches to Arabic in place, the address becomes /ar and the page mirrors",
    async () => {
      const page = await open("/en");
      await page.getByRole("button", { name: SITE_COPY.en.ui.langMenu }).click();
      await page.getByRole("menuitemradio", { name: nameOf("ar") }).click();
      await page.waitForURL(`${E2E_ORIGIN}/ar`);
      expect(await htmlAttrs(page)).toEqual({ lang: "ar", dir: "rtl" });
      expect(await page.locator("h1").innerText()).toBe(SITE_COPY.ar.hero.title);
      // The choice is remembered: the root now opens in Arabic.
      await page.goto(`${E2E_ORIGIN}/`, { waitUntil: "networkidle" });
      expect(new URL(page.url()).pathname).toBe("/ar");
      expect(problems).toEqual([]);
    },
    60_000
  );

  test(
    "on a content page: the menu opens the same page in the other language",
    async () => {
      const page = await open("/en/hardware");
      await page.getByRole("button", { name: SITE_COPY.en.ui.langMenu }).click();
      await page.getByRole("menuitemradio", { name: nameOf("fr") }).click();
      await page.waitForURL(`${E2E_ORIGIN}/fr/hardware`);
      expect(await htmlAttrs(page)).toEqual({ lang: "fr", dir: "ltr" });
      expect(await page.locator("h1").innerText()).toBe(SITE_COPY.fr.hardware.title);
      expect(problems).toEqual([]);
    },
    60_000
  );
});

describe("navigation", () => {
  test(
    "desktop: the four pages to read are in the bar, with GitHub; the page shown is marked",
    async () => {
      const page = await open("/en");
      const nav = SITE_COPY.en.nav;
      const site = page.locator("header").getByRole("navigation", { name: nav.menu });
      expect(await site.getByRole("link").allInnerTexts()).toEqual([nav.guides, nav.compare, nav.hardware, nav.why]);
      expect(await page.locator("header").getByRole("link", { name: nav.githubLabel }).getAttribute("href")).toContain("github.com");
      await site.getByRole("link", { name: nav.hardware, exact: true }).click();
      await page.waitForURL(`${E2E_ORIGIN}/en/hardware`);
      expect(await site.getByRole("link", { name: nav.hardware, exact: true }).getAttribute("aria-current")).toBe("page");
      // "Set up a room" leads to the guide that sets up a room.
      await page.getByRole("link", { name: SITE_COPY.en.landing.cta }).click();
      await page.waitForURL(/\/en\/guides\/[a-z0-9-]+$/);
      expect(await page.locator("h1").count()).toBe(1);
      expect(problems).toEqual([]);
    },
    60_000
  );

  test(
    "phone: the pages to read are in the menu, which Escape closes",
    async () => {
      const page = await open("/en/why", { width: 390, height: 844 });
      const nav = SITE_COPY.en.nav;
      expect(await page.locator("#site-menu").count()).toBe(0);
      await page.getByRole("button", { name: nav.menu, exact: true }).click();
      const menu = page.locator("#site-menu");
      expect(await menu.getByRole("link").allInnerTexts()).toEqual([nav.guides, nav.compare, nav.hardware, nav.why]);
      await page.keyboard.press("Escape");
      await menu.waitFor({ state: "detached" });
      expect(await overflow(page)).toBe(0);
      expect(problems).toEqual([]);
    },
    60_000
  );
});

describe("every kind of page renders, in a left-to-right and a right-to-left language", () => {
  test(
    "guides, a guide, comparisons, a comparison, hardware, why, privacy, roadmap, contact: one h1, no overflow, a clean console",
    async () => {
      const page = await open("/en/guides", { width: 390, height: 844 });
      for (const lang of ["en", "fa"] as const) {
        const guide = await page.evaluate(async (l) => {
          const html = await (await fetch(`/${l}/guides`)).text();
          return html.match(new RegExp(`href="(/${l}/guides/[a-z0-9-]+)"`))?.[1];
        }, lang);
        const comparison = await page.evaluate(async (l) => {
          const html = await (await fetch(`/${l}/compare`)).text();
          return html.match(new RegExp(`href="(/${l}/compare/[a-z0-9-]+)"`))?.[1];
        }, lang);
        expect(guide, lang).toBeDefined();
        expect(comparison, lang).toBeDefined();
        for (const path of [`/${lang}/guides`, guide!, `/${lang}/compare`, comparison!, `/${lang}/hardware`, `/${lang}/why`, `/${lang}/privacy`, `/${lang}/roadmap`, `/${lang}/contact`]) {
          await page.goto(`${E2E_ORIGIN}${path}`, { waitUntil: "networkidle" });
          expect(await page.locator("h1").count(), path).toBe(1);
          expect(await overflow(page), path).toBe(0);
          expect((await htmlAttrs(page)).dir, path).toBe(lang === "fa" ? "rtl" : "ltr");
        }
      }
      expect(problems).toEqual([]);
    },
    120_000
  );

  test(
    "an unknown address shows the 404 page",
    async () => {
      const page = await open("/en/no-such-page");
      expect(await page.locator("h1").innerText()).toBe("404");
      expect(await page.getByRole("link", { name: SITE_COPY.en.notFound.back }).getAttribute("href")).toBe("/en");
    },
    60_000
  );
});

describe("contact form", () => {
  async function fill(page: Page, answer: (sum: number) => number) {
    const c = SITE_COPY.en.contact;
    await page.getByLabel(c.name).fill("Alex Example");
    await page.getByLabel(c.email).fill("alex@example.com");
    await page.getByLabel(c.type).selectOption("enterprise");
    // An organization is asked for an enterprise inquiry.
    await page.getByLabel(c.organization).fill("Example Ltd");
    await page.getByLabel(c.subject).fill("A room");
    await page.getByLabel(c.message).fill("Hello.");
    const label = await page.locator('label[for="contact-check"]').innerText();
    const [a, b] = label.match(/\d+/g)!.map(Number);
    await page.locator("#contact-check").fill(String(answer(a + b)));
  }

  test(
    "a wrong sum sends nothing; the right one posts JSON to the relay, with what was typed and nothing about the browser",
    async () => {
      const page = await open("/en/contact");
      const c = SITE_COPY.en.contact;
      const posted: { url: string; body: Record<string, unknown>; type: string | undefined }[] = [];
      await page.route("https://contact.croom.to/**", async (route) => {
        const req = route.request();
        if (req.method() === "OPTIONS") {
          await route.fulfill({ status: 204, headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Allow-Methods": "POST, OPTIONS" } });
          return;
        }
        posted.push({ url: req.url(), body: JSON.parse(req.postData() ?? "{}"), type: req.headers()["content-type"] });
        await route.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: '{"success":true}' });
      });

      await fill(page, (sum) => sum + 1);
      await page.getByRole("button", { name: c.submit }).click();
      await page.getByText(c.errorCheck).waitFor();
      expect(posted).toHaveLength(0);

      // The other fields are kept; a new sum is asked.
      const label = await page.locator('label[for="contact-check"]').innerText();
      const [a, b] = label.match(/\d+/g)!.map(Number);
      await page.locator("#contact-check").fill(String(a + b));
      await page.getByRole("button", { name: c.submit }).click();
      await page.getByText(c.successTitle).waitFor();

      expect(posted).toHaveLength(1);
      expect(posted[0].url).toBe(CONTACT_ENDPOINT);
      expect(posted[0].type).toContain("application/json");
      const { timestamp, ...body } = posted[0].body;
      expect(body).toEqual({
        name: "Alex Example",
        email: "alex@example.com",
        inquiryType: "enterprise",
        organization: "Example Ltd",
        subject: "A room",
        message: "Hello.",
      });
      expect(String(timestamp)).toMatch(/^\d{4}-\d{2}-\d{2}T/);
      // The policy allowed the request: nothing was blocked.
      expect(problems).toEqual([]);
    },
    60_000
  );

  test(
    "the fields carry the relay's limits, and ?type= preselects the kind of message",
    async () => {
      const page = await open("/en/contact?type=technical");
      expect(await page.locator("#contact-type").inputValue()).toBe("technical");
      expect(await page.locator("#contact-name").getAttribute("maxlength")).toBe("100");
      expect(await page.locator("#contact-email").getAttribute("maxlength")).toBe("100");
      expect(await page.locator("#contact-subject").getAttribute("maxlength")).toBe("200");
      expect(await page.locator("#contact-message").getAttribute("maxlength")).toBe("5000");
      // No organization is asked for a technical question.
      expect(await page.locator("#contact-organization").count()).toBe(0);
    },
    60_000
  );

  test(
    "the policy blocks any other outside address",
    async () => {
      const page = await open("/en/contact");
      const blocked = await page.evaluate(() => fetch("https://example.com/").then(() => false, () => true));
      expect(blocked).toBe(true);
    },
    60_000
  );
});

describe("addresses, on both kinds of static host", () => {
  const paths = ["/fr", "/fr/guides", "/ar/hardware", "/en/compare"];

  test(
    "a host that maps /fr to fr.html serves every page at its address",
    async () => {
      const page = await open("/en");
      for (const path of paths) {
        const res = await page.goto(`${E2E_ORIGIN}${path}`, { waitUntil: "networkidle" });
        expect(res!.status(), path).toBe(200);
        expect(new URL(page.url()).pathname, path).toBe(path);
        expect(await page.locator("h1").count(), path).toBe(1);
      }
      expect(problems).toEqual([]);
    },
    60_000
  );

  test(
    "a host where the folder wins serves the same pages, behind a final slash",
    async () => {
      const page = await open("/en", { origin: folderServer.origin });
      for (const path of paths) {
        const res = await page.goto(`${folderServer.origin}${path}`, { waitUntil: "networkidle" });
        expect(res!.status(), path).toBe(200);
        expect(new URL(page.url()).pathname, path).toBe(`${path}/`);
        expect(await page.locator("h1").count(), path).toBe(1);
        expect(await page.locator('link[rel="canonical"]').getAttribute("href"), path).toBe(`https://croom.to${path}`);
      }
      // Moving on from there with the site's own links still works.
      await page.goto(`${folderServer.origin}/en/`, { waitUntil: "networkidle" });
      await page.locator("header").getByRole("link", { name: SITE_COPY.en.nav.why, exact: true }).click();
      await page.waitForURL(/\/en\/why\/?$/);
      expect(await page.locator("h1").innerText()).toBe(SITE_COPY.en.why.title);
      expect(problems).toEqual([]);
    },
    60_000
  );

  test(
    "the previous site's addresses lead to their new place, on both hosts",
    async () => {
      const page = await open("/en");
      for (const origin of [E2E_ORIGIN, folderServer.origin]) {
        for (const { file, to } of OLD_URLS) {
          const old = file.endsWith("/index.html") ? `/${file.slice(0, -"index.html".length)}` : `/${file}`;
          await page.goto(`${origin}${old}`);
          await page.waitForURL((u) => u.pathname.replace(/\/$/, "") === to.split("#")[0], { timeout: 15_000 });
          expect(await page.locator("h1").count(), `${origin}${old}`).toBe(1);
        }
        // Without the final slash too (/hardware, /contact), as people type them.
        await page.goto(`${origin}/hardware`);
        await page.waitForURL((u) => u.pathname.replace(/\/$/, "") === "/en/hardware", { timeout: 15_000 });
      }
    },
    120_000
  );
});
