// After `next build`, before gen-headers.mjs: the addresses of the previous
// croom.to (a Jekyll site) keep working. A static host cannot answer with a
// real redirect, so each old address gets a small page that sends the browser
// on at once (meta refresh), tells search engines where the page now lives
// (canonical), and shows a plain link for anything that follows neither.
//
// /hardware and /contact are also the names of pages under a language
// (/en/hardware). They cannot collide with those: the only one-segment pages
// the export emits are the eleven languages (app/[lang], dynamicParams =
// false). To stay safe if that ever changes, a stub is written only where the
// export has no page: the build fails rather than overwrite one.

import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { BRAND, SITE_URL } from "../lib/brand";
import { SITE_COPY } from "../lib/site-copy";

const OUT = "out";

/** Old address (as a file of the export) → new address. */
export const OLD_URLS: { file: string; to: string }[] = [
  { file: "features/index.html", to: "/en#features" },
  { file: "why-croom/index.html", to: "/en/why" },
  { file: "pricing/index.html", to: "/en/hardware" },
  { file: "hardware/index.html", to: "/en/hardware" },
  { file: "contact/index.html", to: "/en/contact" },
  { file: "docs/index.html", to: "/en/guides" },
  { file: "viewer.html", to: "/en/guides" },
];

/** No script, no style, nothing to load: the strictest policy there is. */
export const STUB_CSP = "default-src 'none'; base-uri 'none'; form-action 'none'";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function stub(to: string): string {
  const canonical = `${SITE_URL}${to.split("#")[0]}`;
  const moved = SITE_COPY.en.ui.moved;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${STUB_CSP}">
<meta http-equiv="refresh" content="0; url=${esc(to)}">
<link rel="canonical" href="${esc(canonical)}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(`${BRAND}: ${moved}`)}</title>
</head>
<body>
<p>${esc(moved)} <a href="${esc(to)}">${esc(`${SITE_URL}${to}`)}</a></p>
</body>
</html>
`;
}

if (import.meta.main) {
  for (const { file, to } of OLD_URLS) {
    const path = join(OUT, file);
    // "hardware/index.html" would also shadow a page exported as "hardware.html".
    const twin = file.endsWith("/index.html") ? join(OUT, `${dirname(file)}.html`) : null;
    const replaces = new Error(`redirects: ${file} would replace a page of the export`);
    if (twin && existsSync(twin)) throw replaces;
    const target = join(OUT, `${to.split("#")[0].slice(1)}.html`);
    if (!existsSync(target)) throw new Error(`redirects: ${to} does not exist in the export (${target})`);
    await mkdir(dirname(path), { recursive: true });
    // "wx": the stub is written only where no file is. A page of the export at that address stops the build, and nothing
    // can appear there between a look and the write, because the write is the look.
    await writeFile(path, stub(to), { flag: "wx" }).catch((error: NodeJS.ErrnoException) => {
      throw error.code === "EEXIST" ? replaces : error;
    });
  }
  console.log(`redirects: ${OLD_URLS.length} old addresses → ${[...new Set(OLD_URLS.map((u) => u.to))].join(", ")}`);
}
