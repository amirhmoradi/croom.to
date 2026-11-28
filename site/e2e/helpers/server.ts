// A minimal static server (Bun.serve) for the e2e suite and `bun run
// preview`: it serves the Next export (out/) the way a static host does.
//
// Two ways of resolving an address without an extension, because hosts differ:
//   - "file" (the default): /fr is fr.html, as Cloudflare Pages does and as
//     GitHub Pages does when it maps /fr to fr.html;
//   - "folder": a folder wins over a file of the same name. /fr answers with
//     a redirect to /fr/, which is fr/index.html.
// The export works with both (see the end of scripts/gen-headers.mjs).
//
// Port 4181 by default, reserved for this suite.

import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve, sep } from "node:path";
import { headersFor } from "../../lib/http-headers";

// Can be overridden (E2E_PORT): several suites may run side by side on one machine.
export const E2E_PORT = Number(process.env.E2E_PORT ?? 4181);
export const E2E_ORIGIN = `http://127.0.0.1:${E2E_PORT}`;

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

function contentType(path: string) {
  return MIME[extname(path)] ?? "application/octet-stream";
}

export type E2eServer = { stop: () => void; origin: string };

/**
 * The headers of out/_headers for a path, as Cloudflare Pages would apply
 * them (each page's own CSP included): the browser suite runs under the
 * strictest policy the site can be served with.
 */
function productionHeaders(outDir: string): (path: string) => Record<string, string> {
  const path = join(outDir, "_headers");
  const text = existsSync(path) ? readFileSync(path, "utf8") : "";
  return (p) => headersFor(text, p);
}

/** Resolves `rel` under `root`, or null if the path escapes it ("%2e%2e/"…). */
function inside(root: string, rel: string) {
  const base = resolve(root);
  const full = resolve(base, rel);
  return full === base || full.startsWith(base + sep) ? full : null;
}

const isFile = (p: string) => existsSync(p) && statSync(p).isFile();
const isDir = (p: string) => existsSync(p) && statSync(p).isDirectory();

export function startServer(
  outDir: string,
  { port = E2E_PORT, mode = "file", headers = true }: { port?: number; mode?: "file" | "folder"; headers?: boolean } = {}
): E2eServer {
  if (!existsSync(join(outDir, "index.html"))) {
    throw new Error(`No static export (${outDir}/index.html): run \`bun run build\` or \`bun run test:e2e\`.`);
  }

  const prod = headers ? productionHeaders(outDir) : () => ({});
  const notFound = () => {
    const page = join(outDir, "404.html");
    return new Response(isFile(page) ? Bun.file(page) : "Not found", {
      status: 404,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  };

  const server = Bun.serve({
    port,
    hostname: "127.0.0.1",
    async fetch(req) {
      const url = new URL(req.url);
      const pathname = decodeURIComponent(url.pathname);
      const slash = pathname.length > 1 && pathname.endsWith("/");
      const clean = pathname.replace(/\/+$/, "") || "/";
      const rel = clean.slice(1);
      const full = inside(outDir, rel);
      if (full === null) return new Response("Forbidden", { status: 403 });
      const serve = (file: string, as: string) =>
        new Response(Bun.file(file), { headers: { ...prod(as), "Content-Type": contentType(file) } });

      if (clean === "/") return serve(join(outDir, "index.html"), "/");
      // An exact file (a script, an image, /viewer.html).
      if (!slash && isFile(full)) return serve(full, clean);

      const index = join(full, "index.html");
      if (slash) return isFile(index) ? serve(index, pathname) : notFound();

      if (mode === "folder" && isDir(full)) {
        // A folder wins: /fr → /fr/ (and a 404 there if the folder has no index.html).
        return new Response(null, { status: 301, headers: { Location: `${pathname}/${url.search}` } });
      }
      if (isFile(`${full}.html`)) return serve(`${full}.html`, clean);
      if (isDir(full)) return new Response(null, { status: 301, headers: { Location: `${pathname}/${url.search}` } });
      return notFound();
    },
  });

  return { stop: () => server.stop(true), origin: `http://127.0.0.1:${port}` };
}
