// Share images (Open Graph / X), 1200×630, one per language:
// public/og/<lang>.png. Drawn by Chrome from an HTML card, with the site's
// fonts (Lexend, Cairo, Vazirmatn, Noto Sans JP/SC), the real screenshots of
// the product, and a right-to-left layout for Arabic and Persian.
// The sovereignty page has its own, public/og/sovereignty-<lang>.png: its
// title and four short points (lib/sovereignty, sharePoints), beside a drawing
// of a room's machines in a house of their own, a vendor's cloud struck out.
//
// A maintenance tool, NOT a build step (it needs a Chrome): the PNG files are
// committed. Run it again when the title or the promises change:
//
//   CHROMIUM_EXE="/path/to/chrome" bun run og              # every image
//   CHROMIUM_EXE="/path/to/chrome" bun run og sovereignty  # or only "home", or only "sovereignty"

import { mkdir } from "node:fs/promises";
import { join, normalize } from "node:path";
import { launchBrowser } from "../e2e/helpers/browser";
import { BRAND, STATUS } from "../lib/brand";
import { SITE_COPY } from "../lib/site-copy";
import { dirOf, HREFLANG, LANG_CODES, type Lang } from "../lib/site-meta";
import { SOVEREIGNTY_COPY } from "../lib/sovereignty";

const ROOT = join(import.meta.dir, "..");
const OUT = join(ROOT, "public", "og");
const W = 1200;
const H = 630;

// The same stacks as app/globals.css: Latin in Lexend, each script in its own font.
const LATIN = `"Lexend Variable", sans-serif`;
const STACK: Record<Lang, string> = {
  en: LATIN,
  fr: LATIN,
  de: LATIN,
  es: LATIN,
  pt: LATIN,
  nl: LATIN,
  id: LATIN,
  ar: `"Lexend Variable", "Cairo Variable", sans-serif`,
  fa: `"Lexend Variable", "Vazirmatn Variable", sans-serif`,
  ja: `"Lexend Variable", "Noto Sans JP Variable", sans-serif`,
  zh: `"Lexend Variable", "Noto Sans SC Variable", sans-serif`,
};

const FONT_FACES = `
@font-face { font-family: "Lexend Variable"; font-weight: 100 900;
  src: url(/node_modules/@fontsource-variable/lexend/files/lexend-latin-wght-normal.woff2) format("woff2-variations");
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2212; }
@font-face { font-family: "Lexend Variable"; font-weight: 100 900;
  src: url(/node_modules/@fontsource-variable/lexend/files/lexend-latin-ext-wght-normal.woff2) format("woff2-variations");
  unicode-range: U+0100-024F, U+1E00-1EFF, U+2C60-2C7F, U+A720-A7FF; }
@font-face { font-family: "Cairo Variable"; font-weight: 200 1000;
  src: url(/node_modules/@fontsource-variable/cairo/files/cairo-arabic-wght-normal.woff2) format("woff2-variations");
  unicode-range: U+0600-06FF, U+0750-077F, U+08A0-08FF, U+200C-200E, U+FB50-FDFF, U+FE70-FEFF; }
@font-face { font-family: "Vazirmatn Variable"; font-weight: 100 900;
  src: url(/node_modules/@fontsource-variable/vazirmatn/files/vazirmatn-arabic-wght-normal.woff2) format("woff2-variations");
  unicode-range: U+0600-06FF, U+0750-077F, U+08A0-08FF, U+200C-200E, U+FB50-FDFF, U+FE70-FEFF; }
`;

// The Croom mark, as in components/icons.tsx: the room in ink, the dot in "free" green.
const LOGO = `<svg viewBox="12 42 456 456" width="60" height="60" aria-hidden="true">
  <path fill="#001636" d="M460,185 L460,170 A120,120 0 0 0 340,50 L140,50 A120,120 0 0 0 20,170 L20,370 A120,120 0 0 0 140,490 L340,490 A120,120 0 0 0 460,370 L460,355 L372,355 L372,370 A32,32 0 0 1 340,402 L140,402 A32,32 0 0 1 108,370 L108,170 A32,32 0 0 1 140,138 L340,138 A32,32 0 0 1 372,170 L372,185 Z"/>
  <circle fill="${STATUS.free}" cx="416" cy="270" r="46"/>
</svg>`;

const CHECK = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#15803d" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function card(lang: Lang): string {
  const c = SITE_COPY[lang];
  const rtl = dirOf(lang) === "rtl";
  const cjk = lang === "ja" || lang === "zh";
  const chip = (status: keyof typeof STATUS, label: string) =>
    `<span class="chip" style="background:${STATUS[status]};color:${status === "busy" ? "#fff" : "#001636"}"><i style="background:${status === "busy" ? "#fff" : "#001636"}"></i>${esc(label)}</span>`;
  return `<!doctype html>
<html lang="${HREFLANG[lang]}" dir="${dirOf(lang)}">
<head>
<meta charset="utf-8">
${lang === "ja" ? '<link rel="stylesheet" href="/public/fonts/noto-sans-jp/index.css">' : ""}
${lang === "zh" ? '<link rel="stylesheet" href="/public/fonts/noto-sans-sc/index.css">' : ""}
<style>
${FONT_FACES}
* { box-sizing: border-box; margin: 0; }
html, body { width: ${W}px; height: ${H}px; }
body { font-family: ${STACK[lang]}; background: #eef1f6; color: #001636; overflow: hidden; position: relative; }
.wrap { position: absolute; inset: 0; display: flex; align-items: center; gap: 44px; padding: 52px 60px 62px; }
.text { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 24px; }
.brand { display: flex; align-items: center; gap: 16px; }
.brand b { font-size: 40px; font-weight: 700; letter-spacing: -0.02em; }
.brand span { display: block; font-size: 17px; color: #55617a; margin-top: 2px; }
h1 { font-size: ${rtl || cjk ? 48 : 52}px; line-height: ${rtl ? 1.35 : 1.1}; font-weight: 700; letter-spacing: ${rtl ? "normal" : "-0.02em"}; text-wrap: balance; ${lang === "ja" ? "word-break: auto-phrase;" : ""} ${lang === "zh" ? "word-break: keep-all;" : ""} }
.pills { display: flex; flex-wrap: wrap; gap: 10px; }
.pill { display: inline-flex; align-items: center; gap: 8px; background: #fff; border: 2px solid #d5dbe6; border-radius: 999px; padding: 7px 16px 7px 12px; font-size: 20px; font-weight: 500; }
.url { font-size: 24px; font-weight: 700; color: #0f7a52; letter-spacing: 0.01em; }
/* The product: the table screen, the door sign in front of it, the three status chips. Always left to right. */
.shot { flex: 0 0 470px; height: 440px; position: relative; direction: ltr; }
.tablet { position: absolute; top: 0; left: 0; width: 430px; border: 10px solid #1c2333; border-radius: 22px; background: #1c2333; box-shadow: 0 24px 60px rgba(0,22,54,.22), 0 2px 8px rgba(0,22,54,.1); overflow: hidden; }
.panel { position: absolute; top: 172px; right: 0; width: 268px; border: 8px solid #1c2333; border-radius: 16px; background: #1c2333; box-shadow: 0 20px 50px rgba(0,22,54,.3); overflow: hidden; }
.tablet img, .panel img { display: block; width: 100%; height: auto; border-radius: 8px; }
.panel u { display: block; height: 5px; width: 66%; margin: 6px auto 0; border-radius: 3px; background: ${STATUS.busy}; }
.chips { position: absolute; left: 0; bottom: 0; display: flex; gap: 10px; }
.chip { display: inline-flex; align-items: center; gap: 8px; border-radius: 999px; padding: 7px 16px; font-size: 18px; font-weight: 600; white-space: nowrap; direction: ${rtl ? "rtl" : "ltr"}; }
.chip i { width: 10px; height: 10px; border-radius: 50%; }
/* The door sign's three colors, along the bottom edge. */
.bar { position: absolute; left: 0; right: 0; bottom: 0; height: 10px; background: linear-gradient(90deg, ${STATUS.free} 0 33.33%, ${STATUS.soon} 33.33% 66.66%, ${STATUS.busy} 66.66% 100%); }
</style>
</head>
<body>
<div class="wrap">
  <div class="text">
    <div class="brand">${LOGO}<div><b><bdi>${BRAND}</bdi></b><span>${esc(c.nav.nameShort)}</span></div></div>
    <h1>${esc(c.hero.title)}</h1>
    <div class="pills">${c.hero.pills.map((p) => `<span class="pill">${CHECK}${esc(p)}</span>`).join("")}</div>
    <div class="url"><bdi dir="ltr">croom.to</bdi></div>
  </div>
  <div class="shot">
    <div class="tablet"><img src="/public/screens/table-screen.webp" alt=""></div>
    <div class="panel"><img src="/public/screens/door-sign.webp" alt=""><u></u></div>
    <div class="chips">${chip("free", c.hero.chips.free)}${chip("soon", c.hero.chips.soon)}${chip("busy", c.hero.chips.busy)}</div>
  </div>
</div>
<div class="bar"></div>
</body>
</html>`;
}

// The sovereignty page's points, each with the page's own icon (components/icons.tsx): the code, the machines, the
// license that cannot be taken away, the call.
const POINT_ICONS = [
  `<path d="M8 6l-6 6 6 6M16 6l6 6-6 6"/>`,
  `<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2"/>`,
  `<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>`,
  `<path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>`,
];

// Wordless, so the same in every language: a house of the owner's, with the room inside (the TV and its camera, the
// room computer, the table screen, the door sign in its three colors), the key on its wall, and a vendor's cloud
// outside, struck out.
const HOME_DRAWING = `<svg viewBox="0 0 400 440" width="350" height="385" aria-hidden="true">
  <path d="M286,98 L364,98 A25,25 0 0 0 368,48 A31,31 0 1 0 310,42 A28,28 0 0 0 286,98 Z" fill="#fff" stroke="#9aa3b5" stroke-width="7" stroke-linejoin="round"/>
  <path d="M270,112 L392,8" stroke="#eef1f6" stroke-width="20" stroke-linecap="round"/>
  <path d="M270,112 L392,8" stroke="${STATUS.busy}" stroke-width="10" stroke-linecap="round"/>
  <path d="M36,206 L184,84 L332,206 L332,410 L36,410 Z" fill="#fff" stroke="#001636" stroke-width="14" stroke-linejoin="round"/>
  <rect x="92" y="204" width="184" height="112" rx="10" fill="#1c2333"/>
  <rect x="102" y="214" width="164" height="92" rx="4" fill="#eef1f6"/>
  <g transform="translate(160 236) scale(0.105)">
    <path fill="#001636" d="M460,185 L460,170 A120,120 0 0 0 340,50 L140,50 A120,120 0 0 0 20,170 L20,370 A120,120 0 0 0 140,490 L340,490 A120,120 0 0 0 460,370 L460,355 L372,355 L372,370 A32,32 0 0 1 340,402 L140,402 A32,32 0 0 1 108,370 L108,170 A32,32 0 0 1 140,138 L340,138 A32,32 0 0 1 372,170 L372,185 Z"/>
    <circle fill="${STATUS.free}" cx="416" cy="270" r="46"/>
  </g>
  <rect x="170" y="192" width="28" height="12" rx="4" fill="#1c2333"/>
  <rect x="176" y="316" width="16" height="16" fill="#1c2333"/>
  <rect x="150" y="330" width="68" height="8" rx="4" fill="#1c2333"/>
  <rect x="84" y="354" width="70" height="42" rx="6" fill="#15803d"/>
  <rect x="94" y="364" width="18" height="18" rx="2" fill="#0d5c2c"/>
  <g fill="#d9b44a"><rect x="122" y="362" width="24" height="5" rx="1"/><rect x="122" y="372" width="24" height="5" rx="1"/><rect x="122" y="382" width="24" height="5" rx="1"/></g>
  <path d="M154,375 C172,375 172,342 184,338" fill="none" stroke="#1c2333" stroke-width="4" stroke-linecap="round"/>
  <rect x="196" y="352" width="86" height="46" rx="8" fill="#1c2333"/>
  <rect x="202" y="358" width="74" height="34" rx="3" fill="#eef1f6"/>
  <rect x="210" y="366" width="34" height="6" rx="3" fill="#001636"/><rect x="210" y="378" width="54" height="5" rx="2.5" fill="#9aa3b5"/>
  <rect x="290" y="228" width="26" height="40" rx="5" fill="#1c2333"/>
  <rect x="294" y="232" width="18" height="24" rx="2" fill="${STATUS.free}"/>
  <rect x="294" y="259" width="18" height="5" rx="2" fill="${STATUS.soon}"/>
  <g transform="translate(64 226) rotate(-45)" fill="none" stroke="${STATUS.free}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="0" cy="0" r="11"/><path d="M11,0 H40 M30,0 V9 M38,0 V7"/>
  </g>
</svg>`;

function sovereigntyCard(lang: Lang): string {
  const s = SOVEREIGNTY_COPY[lang];
  const rtl = dirOf(lang) === "rtl";
  const cjk = lang === "ja" || lang === "zh";
  // A point that takes two lines breaks after its first comma ("On your own machines, / no vendor cloud, no account").
  const point = (p: string) => {
    const m = p.match(/^(.+?[,،，、])\s*(.+)$/);
    return m ? `<span class="seg">${esc(m[1])}</span>${cjk ? "" : " "}<span class="seg">${esc(m[2])}</span>` : esc(p);
  };
  const icon = (i: number) =>
    `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#15803d" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${POINT_ICONS[i]}</svg>`;
  return `<!doctype html>
<html lang="${HREFLANG[lang]}" dir="${dirOf(lang)}">
<head>
<meta charset="utf-8">
${lang === "ja" ? '<link rel="stylesheet" href="/public/fonts/noto-sans-jp/index.css">' : ""}
${lang === "zh" ? '<link rel="stylesheet" href="/public/fonts/noto-sans-sc/index.css">' : ""}
<style>
${FONT_FACES}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: ${W}px; height: ${H}px; }
body { font-family: ${STACK[lang]}; background: #eef1f6; color: #001636; overflow: hidden; position: relative; }
.wrap { position: absolute; inset: 0; display: flex; align-items: center; gap: 28px; padding: 44px 52px 54px 60px; }
.text { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 22px; }
.brand { display: flex; align-items: center; gap: 14px; }
.brand b { font-size: 38px; font-weight: 700; letter-spacing: -0.02em; }
.tag { margin-inline-start: 8px; background: #15803d; color: #fff; border-radius: 999px; padding: 6px 18px; font-size: 22px; font-weight: 600; ${rtl ? "" : "letter-spacing: 0.01em;"} }
h1 { font-size: ${rtl || cjk ? 58 : 60}px; line-height: ${rtl ? 1.3 : 1.08}; font-weight: 700; letter-spacing: ${rtl ? "normal" : "-0.025em"}; text-wrap: balance; ${lang === "ja" ? "word-break: auto-phrase;" : ""} ${lang === "zh" ? "word-break: keep-all;" : ""} }
ul { list-style: none; display: flex; flex-direction: column; gap: 12px; }
li { display: flex; align-items: center; gap: 14px; font-size: ${rtl || cjk ? 30 : 28}px; line-height: ${rtl ? 1.35 : 1.2}; font-weight: ${rtl ? 600 : 500}; ${lang === "ja" ? "word-break: auto-phrase;" : ""} ${lang === "zh" ? "word-break: keep-all;" : ""} }
li > span:last-child, .seg { text-wrap: balance; }
.seg { display: inline-block; }
li span.i { flex: 0 0 46px; height: 46px; border-radius: 50%; background: #dcefe3; display: inline-flex; align-items: center; justify-content: center; }
.url { font-size: 24px; font-weight: 700; color: #0f7a52; letter-spacing: 0.01em; }
.art { flex: 0 0 350px; height: 385px; direction: ltr; }
.bar { position: absolute; left: 0; right: 0; bottom: 0; height: 10px; background: linear-gradient(90deg, ${STATUS.free} 0 33.33%, ${STATUS.soon} 33.33% 66.66%, ${STATUS.busy} 66.66% 100%); }
</style>
</head>
<body>
<div class="wrap">
  <div class="text">
    <div class="brand">${LOGO}<b><bdi>${BRAND}</bdi></b><span class="tag">${esc(s.nav)}</span></div>
    <h1>${esc(s.title)}</h1>
    <ul>${s.sharePoints.map((p, i) => `<li><span class="i">${icon(i)}</span><span>${point(p)}</span></li>`).join("")}</ul>
    <div class="url"><bdi dir="ltr">croom.to</bdi></div>
  </div>
  <div class="art">${HOME_DRAWING}</div>
</div>
<div class="bar"></div>
</body>
</html>`;
}

// A small local server: the card loads its fonts and pictures from node_modules and public/.
const TYPES: Record<string, string> = { woff2: "font/woff2", css: "text/css", webp: "image/webp" };
const server = Bun.serve({
  port: 0,
  hostname: "127.0.0.1",
  async fetch(req) {
    const path = decodeURIComponent(new URL(req.url).pathname);
    const lang = path.match(/^\/card\/([a-z]{2})$/)?.[1];
    if (lang && (LANG_CODES as readonly string[]).includes(lang)) {
      return new Response(card(lang as Lang), { headers: { "Content-Type": "text/html; charset=utf-8" } });
    }
    const sov = path.match(/^\/sovereignty\/([a-z]{2})$/)?.[1];
    if (sov && (LANG_CODES as readonly string[]).includes(sov)) {
      return new Response(sovereigntyCard(sov as Lang), { headers: { "Content-Type": "text/html; charset=utf-8" } });
    }
    const file = normalize(join(ROOT, path));
    const ext = file.split(".").pop() ?? "";
    if (!file.startsWith(ROOT) || !(ext in TYPES)) return new Response("not found", { status: 404 });
    const f = Bun.file(file);
    if (!(await f.exists())) return new Response("not found", { status: 404 });
    return new Response(f, { headers: { "Content-Type": TYPES[ext] } });
  },
});

// Which images: "home", "sovereignty", or both when no word is given.
const only = process.argv.slice(2);
const wants = (name: string) => only.length === 0 || only.includes(name);

await mkdir(OUT, { recursive: true });
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  for (const lang of wants("home") ? LANG_CODES : []) {
    await page.goto(`http://127.0.0.1:${server.port}/card/${lang}`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    // A guard: a title that overflows would be cut on social networks.
    const overflow = await page.evaluate(() => {
      const t = document.querySelector(".text")!.getBoundingClientRect();
      const chips = document.querySelector(".chips")!.getBoundingClientRect();
      const shot = document.querySelector(".shot")!.getBoundingClientRect();
      return t.bottom > innerHeight - 20 || t.top < 20 || chips.right > shot.right + 1 || chips.left < shot.left - 1;
    });
    if (overflow) throw new Error(`og: the text does not fit in the picture (${lang})`);
    await page.screenshot({ path: join(OUT, `${lang}.png`) });
    console.log(`og: public/og/${lang}.png`);
  }
  for (const lang of wants("sovereignty") ? LANG_CODES : []) {
    await page.goto(`http://127.0.0.1:${server.port}/sovereignty/${lang}`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    // The same guard, and each point on at most two lines: a longer one would be too small to read on a preview.
    const problem = await page.evaluate(() => {
      const t = document.querySelector(".text")!.getBoundingClientRect();
      if (t.bottom > innerHeight - 24 || t.top < 20) return "the text does not fit in the picture";
      for (const li of document.querySelectorAll("li > span:last-child")) {
        const lh = parseFloat(getComputedStyle(li).lineHeight);
        if (li.getBoundingClientRect().height > lh * 2 + 2) return `a point takes more than two lines: ${li.textContent}`;
      }
      return "";
    });
    if (problem) throw new Error(`og: ${problem} (sovereignty, ${lang})`);
    await page.screenshot({ path: join(OUT, `sovereignty-${lang}.png`) });
    console.log(`og: public/og/sovereignty-${lang}.png`);
  }
} finally {
  await browser.close();
  server.stop(true);
}
