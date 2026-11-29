// Publishes the built site (out/) into the repository's docs/ folder, which
// is what GitHub Pages serves for croom.to.
//
// docs/ also holds the project's own documentation (the reference, the guides,
// the design specs). This script only ever touches the files it put there
// itself: it keeps their list in docs/.site-files, removes exactly those
// before copying the new export, and refuses to overwrite a file it does not
// own.
//
//   bun run build && bun run publish:docs     from site/
//   bun scripts/publish.ts --check            exit 1 if docs/ is not what out/ would publish

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, rmdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const SITE = resolve(import.meta.dir, "..");
const OUT = join(SITE, "out");
const DOCS = resolve(SITE, "..", "docs");
const MANIFEST = join(DOCS, ".site-files");

function filesUnder(root: string): string[] {
  const found: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else found.push(relative(root, path).split("\\").join("/"));
    }
  };
  walk(root);
  return found.sort();
}

// A file's bytes, or null when it is not there. Reading is the question: asking first whether the file exists and reading
// after would be two looks at a file that could change between them.
function bytes(path: string): Buffer | null {
  try {
    return readFileSync(path);
  } catch {
    return null;
  }
}

function same(a: string, b: string): boolean {
  const [one, other] = [bytes(a), bytes(b)];
  return one !== null && other !== null && one.equals(other);
}

if (!existsSync(join(OUT, "index.html"))) {
  console.error("There is no export to publish: run `bun run build` first.");
  process.exit(1);
}

const next = filesUnder(OUT);
// (read, not asked about first: the list is written again at the end)
const previous = (bytes(MANIFEST)?.toString("utf8") ?? "").split("\n").filter(Boolean);
const owned = new Set(previous);

// A file already in docs/ that this script did not put there is the project's
// own: publishing must never replace it.
const collisions = next.filter((file) => !owned.has(file) && bytes(join(DOCS, file)) !== null && !same(join(OUT, file), join(DOCS, file)));
if (collisions.length) {
  console.error(`These files exist in docs/ and are not the site's: ${collisions.slice(0, 10).join(", ")}${collisions.length > 10 ? ", …" : ""}`);
  console.error("Rename the page or move the file; nothing was changed.");
  process.exit(1);
}

if (process.argv.includes("--check")) {
  const stale = previous.filter((file) => !next.includes(file));
  const changed = next.filter((file) => !same(join(OUT, file), join(DOCS, file)));
  if (stale.length || changed.length) {
    console.error(`docs/ is not up to date with the export: ${changed.length} file(s) differ, ${stale.length} are left over. Run \`bun run publish:docs\`.`);
    process.exit(1);
  }
  console.log(`docs/ matches the export (${next.length} files).`);
  process.exit(0);
}

// Out with what the last publication put there and this one does not…
const keep = new Set(next);
for (const file of previous) {
  if (keep.has(file)) continue;
  const path = join(DOCS, file);
  rmSync(path, { force: true });
  // …and with the folders that leaves empty, up to docs/ itself.
  for (let dir = dirname(path); dir.startsWith(DOCS) && dir !== DOCS; dir = dirname(dir)) {
    try {
      rmdirSync(dir);
    } catch {
      break; // not empty: something of the project's lives there
    }
  }
}

// …and in with the new one.
let written = 0;
for (const file of next) {
  const from = join(OUT, file);
  const to = join(DOCS, file);
  if (same(from, to)) continue;
  mkdirSync(dirname(to), { recursive: true });
  cpSync(from, to);
  written++;
}
writeFileSync(MANIFEST, next.join("\n") + "\n");

console.log(`Published ${next.length} files to docs/ (${written} new or changed, ${previous.filter((f) => !keep.has(f)).length} removed).`);
