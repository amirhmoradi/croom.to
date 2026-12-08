// Last step of the build (after seo.ts and redirects.ts). From Cachety's
// gen-sw.mjs, without the service worker: this site has nothing to keep
// offline. Three jobs:
//
//   1. every page under /fr, /ja, /ar… carries its real language (and
//      dir="rtl") from the HTML itself;
//   2. the Content-Security-Policy allows only the inline scripts each page
//      really contains (sha256 hashes), in a <meta> tag and in _headers;
//   3. pages that have a folder of the same name are also written as
//      <name>/index.html, for hosts that look in the folder first.

import { copyFile, readdir, readFile, writeFile, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, relative } from "node:path";
import { createHash } from "node:crypto";

const OUT = "out";

async function walk(dir) {
  const out = [];
  // Sorted: the order a folder is listed in differs from one machine to the next, and the rules below must not.
  for (const name of (await readdir(dir)).sort()) {
    const p = join(dir, name);
    if ((await stat(p)).isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}

const files = await walk(OUT);

// A single source of truth for the languages and the pages they produce.
// Must follow LANG_CODES and HREFLANG (lib/site-meta.ts).
const LANGS = ["en", "fr", "de", "es", "pt", "nl", "ja", "zh", "ar", "fa", "id"];
const HTML_LANG = { zh: "zh-CN" };
const RTL = new Set(["ar", "fa"]);
const LANG_ALT = LANGS.join("|");

const relOf = (f) => relative(OUT, f).split("\\").join("/");

// The static export freezes <html lang="en"> (a single root layout, an
// international root); every page /fr, /ja, /ar… (and everything below:
// guides, hardware, privacy) must carry its real language from the HTML, not
// after hydration (screen readers, CJK glyphs, search engines). Arabic and
// Persian also take dir="rtl": the layout mirrors with no flash.
let retagged = 0;
for (const f of files.filter((f) => f.endsWith(".html"))) {
  const rel = relOf(f);
  const lang = LANGS.find((l) => rel === `${l}.html` || rel.startsWith(`${l}/`));
  if (!lang || lang === "en") continue;
  const html = await readFile(f, "utf8");
  if (!html.includes('<html lang="en"')) throw new Error(`${rel}: <html lang="en"> not found`);
  const dir = RTL.has(lang) ? ' dir="rtl"' : "";
  await writeFile(f, html.replace('<html lang="en"', `<html lang="${HTML_LANG[lang] ?? lang}"${dir}`));
  retagged++;
}
console.log(`lang: ${retagged} pages retagged (all but English)`);

// CSP: replaces script-src 'unsafe-inline' with the sha256 hashes of the
// inline scripts the export really emits (Next's bootstrap). Computed at
// every build: an inline script that is not listed would be blocked by the
// browser.
//
// One policy PER PAGE, allowing only that page's scripts: every page carries
// its own RSC payload, and a common policy listing every hash would exceed
// Cloudflare's limit of 2,000 characters per line of _headers (a rule that is
// ignored means no CSP at all). Cloudflare joins with a comma two rules that
// set the same header (two policies, both applied): so the CSP is removed
// from the "/*" block and set by exact rules, one per page, plus a strict one
// for the scripts.
//
// Limit of 100 rules: a language's pages are grouped. Preferably a single
// rule "/fr/*" holding the hashes of every page under /fr/ (plus the exact
// rule of the home page /fr). If that line is too long, the language falls
// back to a finer grouping, by depth: the pages directly under the language
// ("/fr/:page", a Cloudflare placeholder that matches one segment only, never
// a "/") and the guides and comparisons together ("/fr/:section/:slug"), or
// one rule per section ("/fr/guides/:slug") if that line is too long as well.
// Every page also answers with a final slash, and a placeholder stops at a
// "/": each of these rules is written twice, without and with the slash
// ("/fr/:page/"). No "*" here: "/fr/guides/*" would also match "/fr/guides/",
// which "/fr/:page/" covers, and two rules on one page make two joined
// policies. If a line is still too long: one exact rule per page. Each
// page's <meta> stays exact (its own hashes only): the browser applies both
// policies, so each page runs only its own scripts, whatever the grouping.
const SECTION = new RegExp(`^/(${LANG_ALT})/(guides|compare)/[^/]+$`);
const UNDER_LANG = new RegExp(`^/(${LANG_ALT})/.+$`);
/** A page directly under the language: /fr/hardware, /fr/guides (the index)… */
const DIRECT = new RegExp(`^/(${LANG_ALT})/[^/]+$`);
// Cloudflare also replaces a placeholder in the VALUE of the header with the
// segment it found: a policy must therefore never contain one of these texts.
const DIRECT_PLACEHOLDER = ":page";
const SECTION_PLACEHOLDER = ":section";
const SLUG_PLACEHOLDER = ":slug";
/** A margin under Cloudflare's limit of 2,000 characters per line. */
const LINE_BUDGET = 1950;
const htmlFiles = files.filter((f) => f.endsWith(".html"));

/** Hashes of a page's executable inline scripts. */
function inlineHashes(f, html) {
  const out = new Set();
  // A guard: every opened <script> must be seen by the regex, otherwise an
  // inline script with no hash would be blocked in production (a silent failure).
  const opened = (html.match(/<script\b/gi) ?? []).length;
  let seen = 0;
  for (const m of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script\b[^>]*>/gi)) {
    seen++;
    const attrs = m[1];
    if (/\ssrc\s*=/i.test(attrs)) continue; // an external script: covered by 'self'
    // Only executable scripts count (not application/json, ld+json…).
    const type = attrs.match(/\btype\s*=\s*"([^"]*)"/i)?.[1];
    if (type && type !== "module" && !/javascript/i.test(type)) continue;
    if (!m[2]) continue;
    out.add(`'sha256-${createHash("sha256").update(m[2]).digest("base64")}'`);
  }
  if (seen !== opened) {
    throw new Error(`${f}: ${opened} <script> opened but ${seen} matched: the CSP regex needs fixing`);
  }
  return [...out].sort();
}

/** The address a HTML file is served at (/fr.html → /fr, index.html → /, a/index.html → /a), or null for 404.html. */
function routeOf(f) {
  const rel = relOf(f);
  if (rel === "404.html") return null; // served for any unknown address: <meta> only
  if (rel === "index.html") return "/";
  return "/" + rel.replace(/(\/index)?\.html$/, "");
}

/**
 * A page that only sends an old address to its new place (scripts/redirects.ts):
 * no script at all, and its own, stricter policy already in a <meta> tag.
 */
const STUB_META = /<meta http-equiv="Content-Security-Policy" content="(default-src 'none'[^"]*)">/;
const isStub = (html) => /<meta http-equiv="refresh"/.test(html) && !/<script\b/i.test(html) && STUB_META.test(html);

const headersPath = join(OUT, "_headers");
const template = await readFile(headersPath, "utf8");
const CSP_LINE = /^\s*Content-Security-Policy:\s*(.+)$/m;
const templatePolicy = template.match(CSP_LINE)?.[1];
if (!templatePolicy?.includes("script-src 'self' 'unsafe-inline'")) {
  throw new Error("_headers: no Content-Security-Policy with script-src 'self' 'unsafe-inline'");
}
const policyWith = (hashes) =>
  templatePolicy.replace("script-src 'self' 'unsafe-inline'", ["script-src 'self'", ...hashes].join(" "));
const metaOf = (policy) =>
  policy
    .split(";")
    .map((d) => d.trim())
    .filter((d) => d && !d.startsWith("frame-ancestors"))
    .join("; ");

// Scripts and modules: no inline exception at all.
const rules = ["/_next/*"].map((path) => [path, policyWith([])]);

// The same policy as a <meta> in every page: _headers is read by Cloudflare
// Pages only. GitHub Pages, which serves croom.to, and any self-hosting
// (`bun run preview`, Nginx, a local folder…) keep the network lock this way.
// frame-ancestors is removed: it is ignored (with a warning) in a <meta> tag.
const CHARSET = '<meta charSet="utf-8"/>';
let total = 0;
let stubs = 0;
/** Pages under /<language>/: served path and hashes, by language. */
const byLang = new Map();
/** Hashes of each language's home page (/fr), which also answers at /fr/ (see the end of this file). */
const homes = new Map();
const HOME = new RegExp(`^/(${LANG_ALT})$`);
// Next 16.5 splits a page's data into many back-to-back inline scripts
// (`self.__next_f.push(…)`, up to 30 a page), each one a hash: the language's
// line would no longer fit, nor would one exact rule per page fit Cloudflare's
// 100 rules. Scripts with nothing between them run one after the other at the
// same place: one script holding them all, in the same order, does the same.
const FLIGHT_RUN = /(?:<script>self\.__next_f\.push\((?:(?!<\/script)[\s\S])*<\/script\s*>){2,}/gi;
const joinFlight = (html) =>
  html.replace(FLIGHT_RUN, (run) => `<script>${[...run.matchAll(/<script>((?:(?!<\/script)[\s\S])*)<\/script\s*>/gi)].map((m) => m[1]).join(";")}</script>`);

for (const f of htmlFiles) {
  const html = joinFlight(await readFile(f, "utf8"));
  const route = routeOf(f);
  if (isStub(html)) {
    // "features/index.html" is served at /features/ (with the slash).
    const served = relOf(f).endsWith("/index.html") ? `${route}/` : route;
    rules.push([served, `${html.match(STUB_META)[1]}; frame-ancestors 'none'`]);
    stubs++;
    continue;
  }
  const hashes = inlineHashes(f, html);
  if (hashes.length === 0) throw new Error(`${f}: no hashed inline script, unexpected Next output`);
  total += hashes.length;
  const policy = policyWith(hashes);
  const lang = route?.match(UNDER_LANG)?.[1];
  if (lang) byLang.set(lang, [...(byLang.get(lang) ?? []), { route, hashes }]);
  else if (route) rules.push([route, policy]);
  const home = route?.match(HOME)?.[1];
  if (home) homes.set(home, hashes);
  if (!html.includes(CHARSET)) throw new Error(`${f}: ${CHARSET} not found, CSP <meta> not injected`);
  // Right after the charset: before any <script>, or it would escape the policy.
  await writeFile(
    f,
    html.replace(CHARSET, `${CHARSET}<meta http-equiv="Content-Security-Policy" content="${metaOf(policy)}"/>`)
  );
}

const union = (pages) => [...new Set(pages.flatMap((p) => p.hashes))].sort();
const fits = (path, hashes) => `  Content-Security-Policy: ${policyWith(hashes)}`.length <= LINE_BUDGET && path.length < 100;
const fineGrained = [];
for (const [lang, pages] of [...byLang].sort()) {
  // "/fr/*" also matches "/fr/", where the home page answers too: its hashes are part of the rule.
  const home = { route: `/${lang}/`, hashes: homes.get(lang) ?? [] };
  const all = union([...pages, home]);
  if (fits(`/${lang}/*`, all)) {
    rules.push([`/${lang}/*`, policyWith(all)]);
    continue;
  }
  // Too many hashes for one line: a rule "/fr/:page" for the pages directly
  // under the language (hardware, why, the guides index…) and a rule
  // "/fr/:section/:slug" for the guides and the comparisons. A placeholder
  // matches ONE segment only: /fr/hardware is under the first and not the
  // second, /fr/guides/x the reverse, so no page gets two rules (two rules on
  // one page would make two joined policies).
  fineGrained.push(lang);
  /** A rule and its twin for the address with a final slash, where every page answers too. */
  const both = (path, hashes) => {
    rules.push([path, policyWith(hashes)]);
    rules.push([`${path}/`, policyWith(hashes)]);
  };
  const sections = new Map();
  const direct = [];
  for (const page of pages) {
    const m = page.route.match(SECTION);
    if (m) sections.set(m[2], [...(sections.get(m[2]) ?? []), page]);
    else direct.push(page);
  }
  rules.push([home.route, policyWith(home.hashes)]);
  const directRule = `/${lang}/${DIRECT_PLACEHOLDER}`;
  // A page deeper than a section's would be under no placeholder rule of its depth: then every page gets its own rule.
  const byDepth = direct.every((p) => DIRECT.test(p.route));
  if (byDepth && direct.length > 1 && fits(directRule, union(direct))) {
    both(directRule, union(direct));
  } else {
    // Last resort: one exact rule per page.
    for (const page of direct) both(page.route, page.hashes);
  }
  const deep = [...sections.values()].flat();
  const deepRule = `/${lang}/${SECTION_PLACEHOLDER}/${SLUG_PLACEHOLDER}`;
  if (byDepth && deep.length > 1 && fits(deepRule, union(deep))) {
    both(deepRule, union(deep));
  } else {
    for (const [name, list] of [...sections].sort()) {
      const sectionRule = `/${lang}/${name}/${SLUG_PLACEHOLDER}`;
      if (list.length > 1 && fits(sectionRule, union(list))) both(sectionRule, union(list));
      else for (const page of list) both(page.route, page.hashes);
    }
  }
}
if (fineGrained.length) console.log(`_headers: finer grouping for ${fineGrained.join(", ")} (the line per language was too long)`);
for (const [path, policy] of rules) {
  for (const placeholder of [DIRECT_PLACEHOLDER, SECTION_PLACEHOLDER, SLUG_PLACEHOLDER]) {
    if (policy.includes(placeholder)) throw new Error(`_headers: the policy of ${path} contains "${placeholder}", which Cloudflare would replace`);
  }
}

const generated = rules
  .map(([path, policy]) => [`${path}`, `  Content-Security-Policy: ${policy}`].join("\n"))
  .join("\n");
const output =
  template.replace(/^\s*Content-Security-Policy:.*\n/m, "") +
  "\n# --- Generated by scripts/gen-headers.mjs: one CSP per language (the hashes of its pages' inline scripts); if the line would be too long, one for the pages directly under the language (\"/fr/:page\") and one for its guides and comparisons (\"/fr/:section/:slug\"), each without and with a final slash.\n" +
  generated +
  "\n";

// Cloudflare Pages limits: 100 rules, 2,000 characters per line. Beyond
// that, the rule would be ignored without a sound: fail the build instead.
const ruleCount = output.split("\n").filter((l) => l && !/^\s/.test(l) && !l.startsWith("#")).length;
if (ruleCount > 100) throw new Error(`_headers: ${ruleCount} rules (100 at most on Cloudflare Pages)`);
const longest = Math.max(...output.split("\n").map((l) => l.length));
if (longest > 2000) throw new Error(`_headers: a line of ${longest} characters (2,000 at most on Cloudflare Pages)`);
await writeFile(headersPath, output);
console.log(
  `_headers: ${rules.length} CSP by path (${total} sha256 hashes, ${stubs} old addresses), ${ruleCount} rules, longest line ${longest} characters`
);
console.log(`CSP <meta> injected into ${htmlFiles.length - stubs} HTML pages`);

// A page that has a folder of the same name (fr.html beside fr/, fr/guides.html
// beside fr/guides/) is also written as <name>/index.html. A host that maps
// /fr to fr.html serves the first; a host that looks in the folder first
// (and answers /fr with a redirect to /fr/) finds the second. Both carry the
// same canonical address, without the slash.
let twins = 0;
for (const f of htmlFiles) {
  const dir = f.replace(/\.html$/, "");
  if (f.endsWith("/index.html") || !existsSync(dir) || !(await stat(dir)).isDirectory()) continue;
  const index = join(dir, "index.html");
  if (existsSync(index)) throw new Error(`${relOf(index)} already exists: it would be replaced by a copy of ${relOf(f)}`);
  await copyFile(f, index);
  twins++;
}
console.log(`folders: ${twins} pages also written as <name>/index.html`);
