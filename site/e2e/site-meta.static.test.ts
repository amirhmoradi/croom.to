// Metadata of the static export (out/): localized titles and OG tags, complete
// hreflang links, the language's share image (public/og/<lang>.png), the
// sitemap, llms.txt, and the small pages that keep the previous site's
// addresses working. Source of truth: lib/site-meta.ts. The test goes wrong
// with it, not with copied strings.
//
// No browser here: the generated HTML files are simply read. Without a build
// (no out/ folder), the suite skips itself so that `bun test` stays green on
// a freshly cloned tree.

import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { ACKNOWLEDGEMENTS_URL, AUTHOR, REPO_URL } from "../lib/brand";
import { COMPARISONS, comparePath } from "../lib/compare";
import { GUIDES, guideAlternates, guidePath } from "../lib/guides";
import { COST_COPY } from "../lib/cost";
import { ROADMAP_COPY } from "../lib/roadmap";
import { SITE_COPY } from "../lib/site-copy";
import { SOVEREIGNTY_COPY, sovereigntyImage } from "../lib/sovereignty";
import {
  COMPARE_META,
  CONTACT_META,
  GUIDES_META,
  HARDWARE_META,
  HREFLANG,
  LANG_CODES,
  LANGUAGE_ALTERNATES,
  PRIVACY_META,
  RTL_LANGS,
  SITE_META,
  SITE_URL,
  WHY_META,
  pageAlternates,
  pageTitle,
  type Lang,
  type PageMeta,
} from "../lib/site-meta";
import { OLD_URLS, STUB_CSP } from "../scripts/redirects";

const OUT_DIR = join(import.meta.dir, "..", "out");
const built = existsSync(join(OUT_DIR, "index.html"));
if (!built) {
  console.warn(
    "[site-meta.static] no out/ folder: metadata tests skipped. Run `bun run build` (or `bun run test:e2e`) to exercise them."
  );
}

// The root detects the language in the browser, but its HTML carries the
// English metadata (app/layout.tsx: an international root).
const HOMES: { file: string; lang: Lang }[] = [
  { file: "index.html", lang: "en" },
  ...LANG_CODES.map((lang) => ({ file: `${lang}.html`, lang })),
];

const attr = (s: string) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'");
const read = (file: string) => (built ? readFileSync(join(OUT_DIR, file), "utf8") : "");

function titleOf(html: string) {
  return attr(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "");
}

const descriptionOf = (html: string) => attr(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "");

/** The content of a <meta property="og:..."> tag (outside the escaped RSC payload). */
function og(html: string, property: string) {
  const m = html.match(new RegExp(`<meta[^>]*property="${property}"[^>]*content="([^"]*)"`));
  return m ? attr(m[1]) : undefined;
}

/** The content of a <meta name="twitter:..."> tag. */
function twitter(html: string, name: string) {
  const m = html.match(new RegExp(`<meta[^>]*name="${name}"[^>]*content="([^"]*)"`));
  return m ? attr(m[1]) : undefined;
}

/** The href of <link rel="alternate" hreflang=…> (React writes "hrefLang"). */
function hreflang(html: string, code: string) {
  const m = html.match(new RegExp(`<link[^>]*rel="alternate"[^>]*hreflang="${code}"[^>]*href="([^"]*)"`, "i"));
  return m ? attr(m[1]) : undefined;
}

const canonicalOf = (html: string) => html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];

function ldTypes(html: string): string[] {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  return blocks.flatMap((b) => (b["@graph"] ?? [b]).map((n: { "@type": string }) => n["@type"]));
}

function expectLangTag(html: string, lang: Lang) {
  const tag = html.match(/<html[^>]*>/)?.[0] ?? "";
  expect(tag).toContain(`lang="${HREFLANG[lang]}"`);
  expect(tag.includes('dir="rtl"')).toBe(RTL_LANGS.includes(lang));
}

describe.skipIf(!built)("home pages of the static export", () => {
  for (const { file, lang } of HOMES) {
    const meta = SITE_META[lang];

    describe(file, () => {
      const html = read(file);

      test("localized title and OG tags", () => {
        expect(titleOf(html)).toBe(meta.title);
        expect(descriptionOf(html)).toBe(meta.description);
        expect(og(html, "og:title")).toBe(meta.ogTitle);
        expect(og(html, "og:description")).toBe(meta.description);
        expect(og(html, "og:locale")).toBe(meta.ogLocale);
      });

      test("<html lang> from the HTML itself (and dir for Arabic and Persian)", () => {
        expectLangTag(html, lang);
      });

      test("canonical, and hreflang links of every language and x-default", () => {
        expect(canonicalOf(html)).toBe(file === "index.html" ? SITE_URL : `${SITE_URL}/${lang}`);
        for (const [code, path] of Object.entries(LANGUAGE_ALTERNATES)) {
          const expected = path === "/" ? SITE_URL : `${SITE_URL}${path}`;
          expect(hreflang(html, code), code).toBe(expected);
        }
      });

      test("the language's share image, 1200×630, present in the export", () => {
        expect(og(html, "og:image")).toBe(`${SITE_URL}/og/${lang}.png`);
        expect(og(html, "og:image:width")).toBe("1200");
        expect(og(html, "og:image:height")).toBe("630");
        const png = readFileSync(join(OUT_DIR, "og", `${lang}.png`));
        // PNG header (IHDR): width and height on 4 bytes each, big-endian.
        expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
        expect(html).toContain('<meta name="twitter:card" content="summary_large_image"/>');
      });

      test("structured data: the software, the site and the FAQ", () => {
        for (const t of ["SoftwareApplication", "WebSite", "FAQPage"]) expect(ldTypes(html)).toContain(t);
      });
    });
  }

  test("the root sends a browser in another language to its page, by an inline script", () => {
    const html = read("index.html");
    const redirect = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find((m) => m[1].includes("location.replace"));
    expect(redirect).toBeDefined();
    expect(redirect![1]).toContain('location.replace("/"+l+location.search+location.hash)');
    // The language pages force their language: no redirect there.
    expect(read("fr.html")).not.toContain("location.replace(");
  });
});

// Every page that exists at /<lang><suffix>, with the metadata it must carry.
// A page shares the language's image (public/og/<lang>.png) unless it names its own.
type ShareImage = { url: string; alt: string };
const PAGES: { suffix: string; meta: (lang: Lang) => PageMeta; types: string[]; image?: (lang: Lang) => ShareImage }[] = [
  { suffix: "/guides", meta: (l) => GUIDES_META[l], types: ["CollectionPage", "BreadcrumbList"] },
  { suffix: "/compare", meta: (l) => COMPARE_META[l], types: ["CollectionPage", "BreadcrumbList"] },
  { suffix: "/hardware", meta: (l) => HARDWARE_META[l], types: ["WebPage", "BreadcrumbList"] },
  { suffix: "/why", meta: (l) => WHY_META[l], types: ["AboutPage", "BreadcrumbList"] },
  { suffix: "/privacy", meta: (l) => PRIVACY_META[l], types: ["WebPage", "BreadcrumbList"] },
  { suffix: "/contact", meta: (l) => CONTACT_META[l], types: ["ContactPage", "BreadcrumbList"] },
  {
    suffix: "/roadmap",
    meta: (l) => ({ title: pageTitle(ROADMAP_COPY[l].meta.title), description: ROADMAP_COPY[l].meta.description }),
    types: ["WebPage", "BreadcrumbList"],
  },
  // The two pages that answer questions people type carry their answers as structured data too.
  {
    suffix: "/cost",
    meta: (l) => ({ title: pageTitle(COST_COPY[l].meta.title), description: COST_COPY[l].meta.description }),
    types: ["WebPage", "BreadcrumbList", "FAQPage"],
  },
  // Posted on its own (LinkedIn, X), the sovereignty page shows a picture of its own words, not the home page's.
  { suffix: "/sovereignty", meta: (l) => SOVEREIGNTY_COPY[l].meta, types: ["WebPage", "BreadcrumbList", "FAQPage"], image: sovereigntyImage },
];

describe.skipIf(!built)("pages under each language", () => {
  for (const { suffix, meta, types, image } of PAGES) {
    describe(suffix, () => {
      for (const lang of LANG_CODES) {
        test(`/${lang}${suffix}: title, description, language, canonical, hreflang, share image, structured data`, () => {
          const file = `${lang}${suffix}.html`;
          expect(existsSync(join(OUT_DIR, file)), file).toBe(true);
          const html = read(file);
          const m = meta(lang);
          expect(titleOf(html)).toBe(m.title);
          expect(descriptionOf(html)).toBe(m.description);
          expect(og(html, "og:url")).toBe(`${SITE_URL}/${lang}${suffix}`);
          expect(og(html, "og:locale")).toBe(SITE_META[lang].ogLocale);
          const img = image?.(lang) ?? { url: `/og/${lang}.png`, alt: SITE_META[lang].ogTitle };
          expect(og(html, "og:image")).toBe(`${SITE_URL}${img.url}`);
          expect(og(html, "og:image:alt")).toBe(img.alt);
          expect(og(html, "og:image:width")).toBe("1200");
          expect(og(html, "og:image:height")).toBe("630");
          // X's card: the same picture and alt text (Next.js takes them from the Open Graph tags).
          expect(twitter(html, "twitter:card")).toBe("summary_large_image");
          expect(twitter(html, "twitter:image")).toBe(`${SITE_URL}${img.url}`);
          expect(twitter(html, "twitter:image:alt")).toBe(img.alt);
          const png = readFileSync(join(OUT_DIR, img.url));
          expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
          expectLangTag(html, lang);
          expect(canonicalOf(html)).toBe(`${SITE_URL}/${lang}${suffix}`);
          const alternates = pageAlternates(suffix);
          expect(Object.keys(alternates)).toHaveLength(LANG_CODES.length);
          for (const [code, p] of Object.entries(alternates)) expect(hreflang(html, code), code).toBe(`${SITE_URL}${p}`);
          // Only the home page exists without a language.
          expect(hreflang(html, "x-default")).toBeUndefined();
          for (const t of types) expect(ldTypes(html), t).toContain(t);
        });
      }
    });
  }

  test("every guide and every comparison is exported, in every language, with its language and its twins", () => {
    for (const lang of LANG_CODES) {
      for (const g of GUIDES[lang]) {
        const html = read(`${guidePath(lang, g.slug).slice(1)}.html`);
        expect(titleOf(html), g.slug).toBe(pageTitle(g.metaTitle));
        expectLangTag(html, lang);
        expect(canonicalOf(html)).toBe(`${SITE_URL}${guidePath(lang, g.slug)}`);
        for (const [code, p] of Object.entries(guideAlternates(lang, g))) expect(hreflang(html, code), `${g.slug} ${code}`).toBe(`${SITE_URL}${p}`);
        for (const t of ["TechArticle", "BreadcrumbList", "FAQPage"]) expect(ldTypes(html), g.slug).toContain(t);
      }
      for (const c of COMPARISONS[lang]) {
        const html = read(`${comparePath(lang, c.slug).slice(1)}.html`);
        expect(titleOf(html), c.slug).toBe(pageTitle(c.metaTitle));
        expectLangTag(html, lang);
        for (const t of ["Article", "BreadcrumbList", "FAQPage"]) expect(ldTypes(html), c.slug).toContain(t);
      }
    }
  });

  test("the 404 page claims to be no other page: no canonical, no hreflang", () => {
    const html = read("404.html");
    expect(html).not.toMatch(/<link rel="(canonical|alternate)"/);
  });
});

describe.skipIf(!built)("sitemap.xml, llms.txt, robots.txt and the host's files", () => {
  const xml = read("sitemap.xml");
  const entry = (path: string) => xml.split("<url>").find((u) => u.includes(`<loc>${SITE_URL}${path}</loc>`));

  test("the root, every home page, every page under a language, every guide and comparison", () => {
    const expected = [
      "/",
      ...LANG_CODES.map((l) => `/${l}`),
      ...PAGES.flatMap((p) => LANG_CODES.map((l) => `/${l}${p.suffix}`)),
      ...LANG_CODES.flatMap((l) => GUIDES[l].map((g) => guidePath(l, g.slug))),
      ...LANG_CODES.flatMap((l) => COMPARISONS[l].map((c) => comparePath(l, c.slug))),
    ];
    for (const path of expected) expect(entry(path), path).toBeDefined();
    expect(xml.split("<url>").length - 1).toBe(expected.length);
  });

  test("hreflang in the sitemap: the same links as in the pages", () => {
    for (const [code, p] of Object.entries(LANGUAGE_ALTERNATES)) {
      expect(entry("/fr")!, code).toContain(`hreflang="${code}" href="${SITE_URL}${p}"`);
    }
    for (const [code, p] of Object.entries(pageAlternates("/hardware"))) {
      expect(entry("/ar/hardware")!, code).toContain(`hreflang="${code}" href="${SITE_URL}${p}"`);
    }
  });

  test("the previous site's addresses are not in the sitemap", () => {
    for (const old of ["/features", "/pricing", "/why-croom", "/docs", "/viewer"]) expect(xml).not.toContain(`${SITE_URL}${old}<`);
    expect(xml).not.toContain(`<loc>${SITE_URL}/hardware</loc>`);
    expect(xml).not.toContain(`<loc>${SITE_URL}/contact</loc>`);
  });

  test("llms.txt: the description, what works and what does not, every English guide and comparison", () => {
    const llms = read("llms.txt");
    expect(llms.startsWith("# Croom\n")).toBe(true);
    expect(llms).toContain(SITE_META.en.description);
    expect(llms).toContain("## What works today, and what does not");
    expect(llms).toContain("- Microsoft Teams: Stand-in only.");
    expect(llms).toContain("- Webex: No.");
    expect(llms).toContain("- Microsoft 365: Stand-in only.");
    expect(llms).toContain("has not yet verified it on real hardware itself");
    for (const g of GUIDES.en) expect(llms, g.slug).toContain(`${SITE_URL}${guidePath("en", g.slug)}`);
    for (const c of COMPARISONS.en) expect(llms, c.slug).toContain(`${SITE_URL}${comparePath("en", c.slug)}`);
  });

  test("robots.txt points to the sitemap; GitHub Pages gets its domain and no Jekyll", () => {
    expect(read("robots.txt")).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
    expect(read("CNAME").trim()).toBe(new URL(SITE_URL).host);
    expect(existsSync(join(OUT_DIR, ".nojekyll"))).toBe(true);
  });
});

// The previous croom.to (a Jekyll site) had these addresses. Each still
// answers, with a page that sends the visitor to the new place.
describe.skipIf(!built)("addresses of the previous site", () => {
  test("seven old addresses", () => {
    expect(OLD_URLS.map((u) => u.file).sort()).toEqual([
      "contact/index.html",
      "docs/index.html",
      "features/index.html",
      "hardware/index.html",
      "pricing/index.html",
      "viewer.html",
      "why-croom/index.html",
    ]);
  });

  for (const { file, to } of OLD_URLS) {
    test(`${file} → ${to}: an immediate refresh, a canonical address and a plain link`, () => {
      const html = read(file);
      expect(html).toContain(`<meta http-equiv="refresh" content="0; url=${to}">`);
      expect(html).toContain(`<link rel="canonical" href="${SITE_URL}${to.split("#")[0]}">`);
      expect(html).toContain(`<a href="${to}">`);
      // Nothing runs and nothing loads on such a page.
      expect(html).toContain(`<meta http-equiv="Content-Security-Policy" content="${STUB_CSP}">`);
      expect(html).not.toMatch(/<script|<link rel="stylesheet"|<img/);
      // The page it points to exists.
      expect(existsSync(join(OUT_DIR, `${to.split("#")[0].slice(1)}.html`))).toBe(true);
    });
  }

  test("/hardware and /contact do not collide with a language: the only one-segment pages are the eleven languages", () => {
    for (const name of ["hardware", "contact", "features", "pricing", "why-croom", "docs"]) {
      expect(existsSync(join(OUT_DIR, `${name}.html`)), name).toBe(false);
    }
    expect(read("en.html")).toContain('id="features"');
  });
});

// GitHub Pages serves croom.to. Every page has a folder of the same name (it
// holds Next's data for navigation), and hosts differ on which wins: the page
// is therefore present as <name>.html and as <name>/index.html, identical.
describe.skipIf(!built)("addresses without an extension, on any static host", () => {
  test("every page exists both ways, with the same content", () => {
    const pages = [
      ...LANG_CODES.map((l) => l),
      ...PAGES.flatMap((p) => LANG_CODES.map((l) => `${l}${p.suffix}`)),
      ...LANG_CODES.flatMap((l) => GUIDES[l].map((g) => guidePath(l, g.slug).slice(1))),
      ...LANG_CODES.flatMap((l) => COMPARISONS[l].map((c) => comparePath(l, c.slug).slice(1))),
    ];
    for (const page of pages) {
      expect(existsSync(join(OUT_DIR, `${page}.html`)), page).toBe(true);
      expect(read(`${page}/index.html`), page).toBe(read(`${page}.html`));
    }
  });
});

// The site says who builds Croom and names nobody else. The people and projects it stands on are thanked in one file
// of the repository, ACKNOWLEDGEMENTS.md, and every page's footer has one small link to it.
describe.skipIf(!built)("who is named on the site", () => {
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((name) => {
      const path = join(dir, name);
      return statSync(path).isDirectory() ? walk(path) : /\.(html|txt|js|json|xml|webmanifest)$/.test(name) ? [path] : [];
    });
  const published = built ? walk(OUT_DIR) : [];

  test("no page, no script and no text file names a contributor or what Croom grew from", () => {
    expect(published.length).toBeGreaterThan(500);
    const named = /pimeet|pmansour|peter mansour|ben-abeo|macfadyen|tiphonet|raphitpt|matt hanley|inflection-space/i;
    expect(published.filter((f) => named.test(readFileSync(f, "utf8"))).map((f) => f.slice(OUT_DIR.length + 1))).toEqual([]);
  });

  test("the acknowledgements are a file in the repository, and the footer of every page links to it in its own language", () => {
    expect(ACKNOWLEDGEMENTS_URL).toBe(`${REPO_URL}/blob/main/ACKNOWLEDGEMENTS.md`);
    expect(existsSync(join(import.meta.dir, "..", "..", "ACKNOWLEDGEMENTS.md"))).toBe(true);
    for (const lang of LANG_CODES) {
      for (const file of [`${lang}.html`, `${lang}/why.html`, `${lang}/hardware.html`, `${lang}/guides.html`]) {
        const footer = read(file).match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? "";
        const link = footer.split("<a ").find((a) => a.includes(`href="${ACKNOWLEDGEMENTS_URL}"`)) ?? "";
        expect(attr(link.slice(link.indexOf(">") + 1, link.indexOf("</a>"))), file).toBe(SITE_COPY[lang].footer.acknowledgements);
        expect(link, file).toContain('rel="noopener noreferrer"');
      }
    }
  });

  test("the software's structured data has an author and is based on nothing named", () => {
    for (const { file } of HOMES) {
      const html = read(file);
      expect(html, file).not.toContain("isBasedOn");
      const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
      const app = blocks.flatMap((b) => b["@graph"] ?? [b]).find((n: { "@type": string }) => n["@type"] === "SoftwareApplication");
      expect(app.author, file).toEqual({ "@type": "Person", name: AUTHOR.name, url: AUTHOR.url });
    }
  });

  test("llms.txt says who builds Croom, and where, in one sentence", () => {
    const llms = read("llms.txt");
    expect(llms).toContain(`Built in France by ${AUTHOR.name} (${AUTHOR.url}).`);
    expect(llms).not.toMatch(/started (in France )?by/i);
  });
});
