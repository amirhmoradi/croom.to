// Full-page screenshots of the export, to look at the site as a visitor sees
// it: desktop (1440 px wide) and phone (390 px wide). Reproducible: the
// static export, served with the headers of out/_headers.
//
//   bun run build && CHROMIUM_EXE="/path/to/chrome" bun run screenshot <folder> [path…]
//
// Without paths: the English home page, a French page and the Arabic home
// page (right to left).

import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { launchBrowser } from "../e2e/helpers/browser";
import { startServer } from "../e2e/helpers/server";

const [folder, ...paths] = process.argv.slice(2);
if (!folder) throw new Error("screenshot: give a folder to write into");
const PAGES = paths.length ? paths : ["/en", "/fr/hardware", "/ar"];
const SIZES = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

await mkdir(folder, { recursive: true });
const server = startServer(join(import.meta.dir, "..", "out"), { port: Number(process.env.PORT ?? 4182) });
const browser = await launchBrowser();
try {
  for (const size of SIZES) {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      deviceScaleFactor: size.name === "mobile" ? 2 : 1,
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    const problems: string[] = [];
    page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
    page.on("pageerror", (e) => problems.push(String(e)));
    for (const path of PAGES) {
      await page.goto(`${server.origin}${path}`, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      // Lazy pictures load as they come into view: walk down the page first.
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 60));
        }
        window.scrollTo(0, 0);
        await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
      });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      const broken = await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src));
      const file = `${path.replace(/^\//, "").replace(/\//g, "-") || "root"}-${size.name}.png`;
      await page.screenshot({ path: join(folder, file), fullPage: true });
      console.log(`screenshot: ${file} (overflow ${overflow}px, broken images ${broken.length}, console errors ${problems.length})`);
      for (const p of [...broken, ...problems.splice(0)]) console.log(`  ! ${p}`);
    }
    await context.close();
  }
} finally {
  await browser.close();
  server.stop();
}
