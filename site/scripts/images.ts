// Pictures committed in the repository, drawn by Chrome from the product's
// own files (one level up, in the Croom repository):
//
//   - public/screens/*.webp: the four real screenshots of the product
//     (deploy/zoom-marketplace/gallery-*.png, 1200×780), as WebP. The TV
//     screenshot loses its black bars (a 16:9 picture in a 1200×780 frame);
//   - app/favicon.ico, public/icon-192.png, icon-512.png, apple-touch-icon.png:
//     the app icon (src/croom/control/static/croom.svg).
//
// A maintenance tool, NOT a build step (it needs a Chrome): the files are
// committed. Run it again when a screenshot or the icon changes:
//
//   CHROMIUM_EXE="/path/to/chrome" bun run images

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { launchBrowser } from "../e2e/helpers/browser";

const ROOT = join(import.meta.dir, "..");
const REPO = join(ROOT, "..");
const GALLERY = join(REPO, "deploy", "zoom-marketplace");

/** Source file → published name, and the rows to keep (the whole picture when absent). */
const SCREENS: { from: string; to: string; crop?: { y: number; height: number } }[] = [
  { from: "gallery-2-room-page.png", to: "table-screen.webp" },
  { from: "gallery-3-in-meeting.png", to: "table-in-meeting.webp" },
  { from: "gallery-4-tv.png", to: "tv-screensaver.webp", crop: { y: 53, height: 675 } },
  { from: "gallery-5-door-sign.png", to: "door-sign.webp" },
];

const dataUrl = (bytes: Buffer, type: string) => `data:${type};base64,${bytes.toString("base64")}`;
const fromDataUrl = (url: string) => Buffer.from(url.slice(url.indexOf(",") + 1), "base64");

const browser = await launchBrowser();
try {
  const page = await browser.newPage();

  await mkdir(join(ROOT, "public", "screens"), { recursive: true });
  for (const { from, to, crop } of SCREENS) {
    const png = await readFile(join(GALLERY, from));
    const webp = await page.evaluate(
      async ({ src, crop }) => {
        const img = new Image();
        img.src = src;
        await img.decode();
        const y = crop?.y ?? 0;
        const height = crop?.height ?? img.naturalHeight;
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = height;
        canvas.getContext("2d")!.drawImage(img, 0, y, img.naturalWidth, height, 0, 0, img.naturalWidth, height);
        return { url: canvas.toDataURL("image/webp", 0.9), width: canvas.width, height: canvas.height };
      },
      { src: dataUrl(png, "image/png"), crop }
    );
    const bytes = fromDataUrl(webp.url);
    await writeFile(join(ROOT, "public", "screens", to), bytes);
    console.log(`images: public/screens/${to} (${webp.width}×${webp.height}, ${Math.round(bytes.length / 1024)} KB, from ${Math.round(png.length / 1024)} KB)`);
  }

  // The app icon. "Maskable" icons and the Apple icon fill the whole square
  // (the system cuts its own shape); the favicon keeps the rounded corners.
  const svg = await readFile(join(REPO, "src", "croom", "control", "static", "croom.svg"), "utf8");
  if (!svg.includes('rx="56"')) throw new Error("images: croom.svg has changed (no rx=\"56\"): check the icon script");
  const square = svg.replace('rx="56"', 'rx="0"');
  async function png(source: string, size: number): Promise<Buffer> {
    const url = await page.evaluate(
      async ({ src, size }) => {
        const img = new Image();
        img.src = src;
        await img.decode();
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = size;
        canvas.getContext("2d")!.drawImage(img, 0, 0, size, size);
        return canvas.toDataURL("image/png");
      },
      { src: dataUrl(Buffer.from(source), "image/svg+xml"), size }
    );
    return fromDataUrl(url);
  }
  await writeFile(join(ROOT, "public", "icon-192.png"), await png(square, 192));
  await writeFile(join(ROOT, "public", "icon-512.png"), await png(square, 512));
  await writeFile(join(ROOT, "public", "apple-touch-icon.png"), await png(square, 180));

  // favicon.ico: an ICO file may simply hold PNG pictures. Three sizes.
  const sizes = [16, 32, 48];
  const pngs = await Promise.all(sizes.map((s) => png(svg, s)));
  const header = Buffer.alloc(6 + 16 * sizes.length);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(sizes.length, 4);
  let offset = header.length;
  sizes.forEach((s, i) => {
    const at = 6 + 16 * i;
    header.writeUInt8(s, at); // width
    header.writeUInt8(s, at + 1); // height
    header.writeUInt8(0, at + 2); // palette
    header.writeUInt8(0, at + 3); // reserved
    header.writeUInt16LE(1, at + 4); // color planes
    header.writeUInt16LE(32, at + 6); // bits per pixel
    header.writeUInt32LE(pngs[i].length, at + 8);
    header.writeUInt32LE(offset, at + 12);
    offset += pngs[i].length;
  });
  await writeFile(join(ROOT, "app", "favicon.ico"), Buffer.concat([header, ...pngs]));
  console.log("images: app/favicon.ico (16, 32, 48), public/icon-192.png, icon-512.png, apple-touch-icon.png");
} finally {
  await browser.close();
}
