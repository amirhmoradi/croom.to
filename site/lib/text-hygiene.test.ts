import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

// Bidirectional control characters (LRM, RLM, LRE…PDF, LRI…PDI): invisible,
// they change the display order and can hide text. Forbidden in published
// texts: the right order is obtained by the wording.
const BIDI = new RegExp("[\\u200E\\u200F\\u202A-\\u202E\\u2066-\\u2069]");
const ROOT = join(import.meta.dir, "..");

function files(dir: string, ext: RegExp): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? files(p, ext) : ext.test(name) ? [p] : [];
  });
}

describe("text hygiene", () => {
  test("no bidirectional control character in the README, the notice or the site's texts", () => {
    const targets = [
      join(ROOT, "README.md"),
      join(ROOT, "NOTICE"),
      ...files(join(ROOT, "lib"), /\.tsx?$/),
      ...files(join(ROOT, "components"), /\.tsx?$/),
      ...files(join(ROOT, "app"), /\.tsx?$/),
    ];
    const offenders = targets.filter((f) => BIDI.test(readFileSync(f, "utf8")));
    expect(offenders).toEqual([]);
  });

  // Code comments were carried over from Cachety, whose comments are French.
  // They are English here: a French comment left behind is caught by its accents.
  test("no French left in the code carried over from Cachety", () => {
    const targets = [
      ...files(join(ROOT, "components"), /\.tsx?$/),
      ...files(join(ROOT, "app"), /\.(tsx?|css)$/),
      ...files(join(ROOT, "scripts"), /\.(ts|mjs)$/),
      ...files(join(ROOT, "e2e"), /\.ts$/),
      ...files(join(ROOT, "lib"), /\.tsx?$/).filter((f) => !/[\\/](locales|guides|compare|roadmap|cost|sovereignty)[\\/](?!(index|types|data)\.ts$)/.test(f) && !f.endsWith(".test.ts")),
    ].filter((f) => !f.endsWith("LangToggle.tsx")); // native language names: Français, Português…
    const offenders = targets.filter((f) => /[àâçèêëîïôùûœ]|[A-Za-z]é[a-z]|\bé[a-z]/.test(readFileSync(f, "utf8")));
    expect(offenders.map((f) => f.slice(ROOT.length + 1))).toEqual([]);
  });

  // The locale files other than English start as copies of the English text.
  // Each says so on its first line until it is translated.
  test("a locale file is either translated or marked TODO(translate) on its first line", () => {
    const en = {
      site: readFileSync(join(ROOT, "lib", "locales", "en", "site.ts"), "utf8"),
    };
    const hero = en.site.match(/title: "(The meeting room[^"]+)"/)![1];
    for (const lang of readdirSync(join(ROOT, "lib", "locales")).filter((l) => l !== "en")) {
      const text = readFileSync(join(ROOT, "lib", "locales", lang, "site.ts"), "utf8");
      const marked = text.startsWith(`// TODO(translate): ${lang}`);
      const stillEnglish = text.includes(hero);
      expect(marked, `${lang}: marked=${marked}, still English=${stillEnglish}`).toBe(stillEnglish);
    }
  });
});
