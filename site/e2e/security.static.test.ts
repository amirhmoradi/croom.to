// Security of the static export (out/): what really goes to production.
// Checks that gen-headers.mjs did replace 'unsafe-inline' with hashes, that
// EVERY inline script is covered (otherwise a failure in production) and no
// other, that the CSP <meta> protects the pages where _headers is not read
// (GitHub Pages, which serves croom.to), and that the only address outside
// the site is the contact form's relay.
//
// Without a build (no out/ folder), the suite skips itself, like
// site-meta.static.test.ts.

import { describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { headerRules, headersFor, parseCsp } from "../lib/http-headers";
import { OLD_URLS, STUB_CSP } from "../scripts/redirects";

const OUT_DIR = join(import.meta.dir, "..", "out");
const built = existsSync(join(OUT_DIR, "index.html"));
if (!built) console.warn("[security.static] no out/ folder: tests skipped. Run `bun run build`.");

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const sha = (s: string) => `'sha256-${createHash("sha256").update(s).digest("base64")}'`;

function inlineScriptHashes(html: string) {
  const out: string[] = [];
  for (const m of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/\ssrc\s*=/i.test(m[1]) || !m[2]) continue;
    const type = m[1].match(/\btype\s*=\s*"([^"]*)"/i)?.[1];
    if (type && type !== "module" && !/javascript/i.test(type)) continue;
    out.push(sha(m[2]));
  }
  return out;
}

/** The address an exported page is served at (the same rule as scripts/gen-headers.mjs). */
function routeOf(rel: string): string | null {
  if (rel === "404.html") return null;
  if (rel === "index.html") return "/";
  return "/" + rel.replace(/(\/index)?\.html$/, "");
}

const withoutFrameAncestors = (policy: string) =>
  policy
    .split(";")
    .map((d) => d.trim())
    .filter((d) => d && !d.startsWith("frame-ancestors"))
    .join("; ");

const CONNECT = ["'self'", "https://contact.croom.to"];
const STUBS = new Set(OLD_URLS.map((u) => u.file));

describe.skipIf(!built)("security of the static export", () => {
  const files = built ? walk(OUT_DIR) : [];
  const rel = (f: string) => relative(OUT_DIR, f).split("\\").join("/");
  const htmlFiles = files.filter((f) => f.endsWith(".html"));
  /** Real pages: everything but the small pages of the previous site's addresses. */
  const pages = htmlFiles.filter((f) => !STUBS.has(rel(f)));
  const headersText = built ? readFileSync(join(OUT_DIR, "_headers"), "utf8") : "";
  const cspLines = [...headersText.matchAll(/^\s*Content-Security-Policy:\s*(.+)$/gm)].map((m) => m[1]);

  test("out/_headers: no 'unsafe-inline' left in script-src, only hashes", () => {
    expect(cspLines.length).toBeGreaterThan(0);
    for (const policy of cspLines) {
      const scriptSrc = parseCsp(policy)["script-src"] ?? [];
      expect(scriptSrc).not.toContain("'unsafe-inline'");
      expect(scriptSrc).not.toContain("'unsafe-eval'");
      for (const v of scriptSrc.filter((v) => v !== "'self'")) {
        expect(v).toMatch(/^'sha256-[A-Za-z0-9+/]+=*'$/);
      }
    }
  });

  test("Cloudflare Pages limits: 100 rules, 2,000 characters per line", () => {
    expect(headerRules(headersText).length).toBeLessThanOrEqual(100);
    for (const line of headersText.split("\n")) expect(line.length).toBeLessThanOrEqual(2000);
  });

  test("only a copy on another host name is kept out of search engines, never croom.to", () => {
    const noindex = headerRules(headersText)
      .filter((r) => r.headers.some(([n, v]) => n === "x-robots-tag" && v.includes("noindex")))
      .map((r) => r.pattern);
    expect(noindex).toEqual(["https://www.croom.to/*"]);
  });

  test('the "/*" block sets no CSP (it would be joined to each page\'s own)', () => {
    const root = headerRules(headersText).find((r) => r.pattern === "/*");
    expect(root?.headers.some(([n]) => n === "content-security-policy")).toBe(false);
  });

  test("scripts: a strict CSP, with no hash at all", () => {
    const csp = headersFor(headersText, "/_next/static/chunks/x.js")["content-security-policy"] ?? "";
    expect(parseCsp(csp)["script-src"]).toEqual(["'self'"]);
    expect(parseCsp(csp)["connect-src"]).toEqual(CONNECT);
  });

  // Pages under /<language>/ are grouped (the limit of 100 rules), preferably
  // one rule per language ("/fr/*"), otherwise per section and per page. A
  // page's rule therefore allows its scripts, and only scripts of pages in
  // its language. Each page's <meta> stays exact (the next test).
  const UNDER_LANG = /^\/([a-z]{2})(\/.*)?$/;

  test("each page: one CSP only; its scripts, and only scripts of its language", () => {
    const langHashes = new Map<string, Set<string>>();
    const emittedOf = new Map<string, string[]>();
    for (const f of pages) {
      const route = routeOf(rel(f));
      if (!route) continue;
      const emitted = [...new Set(inlineScriptHashes(readFileSync(f, "utf8")))].sort();
      emittedOf.set(route, emitted);
      const m = route.match(UNDER_LANG);
      if (m) langHashes.set(m[1], new Set([...(langHashes.get(m[1]) ?? []), ...emitted]));
    }
    expect(emittedOf.size).toBeGreaterThan(100);
    for (const [route, emitted] of emittedOf) {
      const m = route.match(UNDER_LANG);
      // Each page answers at its address and, on some hosts, with a final slash.
      for (const served of m ? [route, `${route}/`] : [route]) {
        const csp = headersFor(headersText, served)["content-security-policy"] ?? "";
        expect(csp, served).not.toBe("");
        expect(csp, served).not.toContain(", "); // a single rule: no joined policies
        expect(parseCsp(csp)["connect-src"], served).toEqual(CONNECT);
        expect(parseCsp(csp)["frame-ancestors"], served).toEqual(["'none'"]);
        const allowed = (parseCsp(csp)["script-src"] ?? []).filter((v) => v.startsWith("'sha256-")).sort();
        for (const h of emitted) expect(allowed, served).toContain(h);
        if (!m) {
          expect(allowed, served).toEqual(emitted);
          continue;
        }
        const own = langHashes.get(m[1])!;
        for (const h of allowed) expect(own.has(h), `${served} ${h}`).toBe(true);
      }
    }
  });

  test("each page carries the CSP <meta> (without frame-ancestors), before any script: the lock on GitHub Pages", () => {
    for (const f of pages) {
      const name = rel(f);
      const html = readFileSync(f, "utf8");
      const metas = [...html.matchAll(/<meta http-equiv="Content-Security-Policy" content="([^"]*)"\/>/g)];
      expect(metas, name).toHaveLength(1);
      const meta = metas[0];
      const metaCsp = parseCsp(meta[1]);
      expect(metaCsp["default-src"], name).toEqual(["'self'"]);
      expect(metaCsp["connect-src"], name).toEqual(CONNECT);
      expect(metaCsp["form-action"], name).toEqual(["'none'"]);
      expect(metaCsp["object-src"], name).toEqual(["'none'"]);
      expect(metaCsp["base-uri"], name).toEqual(["'none'"]);
      expect(metaCsp["frame-ancestors"], name).toBeUndefined();
      const scriptSrc = metaCsp["script-src"] ?? [];
      expect(scriptSrc, name).not.toContain("'unsafe-inline'");
      expect(scriptSrc, name).not.toContain("'unsafe-eval'");
      const allowed = scriptSrc.filter((v) => v.startsWith("'sha256-")).sort();
      const emitted = [...new Set(inlineScriptHashes(html))].sort();
      expect(emitted.length, name).toBeGreaterThan(0);
      expect(allowed, name).toEqual(emitted);
      const route = routeOf(name);
      // Outside grouped pages (the root), the <meta> is the exact copy of the header.
      if (route && !UNDER_LANG.test(route)) {
        const header = headersFor(headersText, route)["content-security-policy"] ?? "";
        expect(meta[1], name).toBe(withoutFrameAncestors(header));
      }
      expect(meta.index!, name).toBeLessThan(html.search(/<script\b/i));
      // External scripts: from the site itself only.
      for (const m of html.matchAll(/<script\b[^>]*\bsrc="([^"]*)"/gi)) expect(m[1], name).toMatch(/^\/(?!\/)/);
    }
  });

  test("the previous site's addresses: nothing runs, nothing loads", () => {
    for (const { file } of OLD_URLS) {
      const html = readFileSync(join(OUT_DIR, file), "utf8");
      expect(html, file).toContain(`content="${STUB_CSP}"`);
      const served = file.endsWith("/index.html") ? `/${file.slice(0, -"index.html".length)}` : `/${file.replace(/\.html$/, "")}`;
      const csp = parseCsp(headersFor(headersText, served)["content-security-policy"] ?? "");
      expect(csp["default-src"], served).toEqual(["'none'"]);
      expect(csp["frame-ancestors"], served).toEqual(["'none'"]);
    }
  });

  test("no page can be framed, and none is kept out of search engines by a header", () => {
    for (const path of ["/", "/en", "/fr/hardware", "/en/guides/x", "/ar/contact"]) {
      const h = headersFor(headersText, path);
      expect(parseCsp(h["content-security-policy"])["frame-ancestors"], path).toEqual(["'none'"]);
      expect(h["x-frame-options"], path).toBe("DENY");
      expect(h["x-robots-tag"], path).toBeUndefined();
    }
  });

  test("no external resource is referenced by the pages", () => {
    for (const f of htmlFiles) {
      const html = readFileSync(f, "utf8");
      for (const m of html.matchAll(/<(?:script|link|img|iframe|source|video|audio)\b[^>]*\b(?:src|href)="(https?:)?\/\/[^"]*"/gi)) {
        // Only metadata <link> tags (canonical, hreflang, author) aim at
        // another address: the browser never downloads them.
        expect(m[0], rel(f)).toMatch(/^<link[^>]*rel="(canonical|alternate|author)"/);
      }
    }
  });

  test("the contact relay is the only outside address the scripts know, apart from links to click", () => {
    const hosts = new Set<string>();
    for (const f of files.filter((f) => f.endsWith(".js"))) {
      for (const m of readFileSync(f, "utf8").matchAll(/fetch\(\s*["'`](https?:\/\/[^"'`]+)/g)) hosts.add(new URL(m[1]).host);
    }
    for (const h of hosts) expect(h).toBe("contact.croom.to");
  });

  test("no source map is published (source code and internal paths)", () => {
    expect(files.filter((f) => f.endsWith(".map"))).toEqual([]);
  });

  test("no service worker: the site keeps nothing in the browser but the chosen language", () => {
    expect(existsSync(join(OUT_DIR, "sw.js"))).toBe(false);
    for (const f of files.filter((f) => f.endsWith(".js"))) {
      expect(readFileSync(f, "utf8"), rel(f)).not.toContain("serviceWorker.register");
    }
  });
});
