// Japanese and Chinese fonts (Noto Sans JP / SC, SIL OFL 1.1 license), copied
// into public/fonts/ instead of being imported by the global CSS: their
// ~100 KB of @font-face declarations (one per slice of characters) must not
// weigh on the pages of the other languages. LangProvider links the
// stylesheet in Japanese or Chinese only; the browser then downloads just the
// slices the page needs (unicode-range).

import { cp, mkdir, rm } from "node:fs/promises";
import { join } from "node:path";

const FONTS = ["noto-sans-jp", "noto-sans-sc"];
const OUT = join("public", "fonts");

await rm(OUT, { recursive: true, force: true });
for (const name of FONTS) {
  const from = join("node_modules", "@fontsource-variable", name);
  await mkdir(join(OUT, name), { recursive: true });
  await cp(join(from, "index.css"), join(OUT, name, "index.css"));
  await cp(join(from, "files"), join(OUT, name, "files"), { recursive: true });
  await cp(join(from, "LICENSE"), join(OUT, name, "LICENSE"));
}
console.log(`fonts: ${FONTS.join(", ")} → ${OUT}`);
