// Entry point of `bun run test:e2e`: makes sure the static export exists,
// then runs the browser suite.
//
// Files named *.e2e.ts do not match the discovery patterns of `bun test` (on
// purpose: unit tests must neither open a browser nor need a build); they are
// therefore passed explicitly, as paths.

import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..");

if (!existsSync(join(ROOT, "out", "index.html"))) {
  console.log("[test:e2e] no out/ folder: running `bun run build`…");
  const build = Bun.spawnSync(["bun", "run", "build"], {
    cwd: ROOT,
    stdout: "inherit",
    stderr: "inherit",
  });
  if (build.exitCode !== 0) process.exit(build.exitCode ?? 1);
}

const files = readdirSync(join(ROOT, "e2e"))
  .filter((f) => f.endsWith(".e2e.ts"))
  .sort()
  // The ./ prefix is required: bun test then treats the argument as a path
  // (otherwise as a filter, which would ignore our *.e2e.ts files).
  .map((f) => `./e2e/${f}`);

// One process per file: each suite opens its own browser and takes port 4181.
let failed = 0;
for (const file of files) {
  const run = Bun.spawnSync(["bun", "test", "--timeout", "120000", file], {
    cwd: ROOT,
    stdout: "inherit",
    stderr: "inherit",
    env: process.env,
  });
  if (run.exitCode !== 0) failed++;
}
process.exit(failed ? 1 : 0);
