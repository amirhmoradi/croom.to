import { describe, expect, test } from "bun:test";
import { detectLang, htmlLang } from "./i18n";
import { langRedirectScript } from "./lang-redirect";
import { LANG_CODES } from "./site-meta";

describe("choosing the language", () => {
  test("a saved preference wins, if it is one of the eleven languages", () => {
    expect(detectLang("ja", "fr-FR")).toBe("ja");
    expect(detectLang("en", "fr-FR")).toBe("en");
    // A tampered value ("xx") falls back to the browser's language.
    expect(detectLang("xx", "fr-FR")).toBe("fr");
    expect(detectLang("hardware", "de")).toBe("de");
  });

  test("otherwise the browser's language, and English for the rest", () => {
    const cases: Record<string, string> = {
      "fr-CA": "fr", "de-AT": "de", "es-MX": "es", "pt-BR": "pt", "nl-BE": "nl", "ja-JP": "ja",
      "zh-TW": "zh", "ar-EG": "ar", "fa-IR": "fa", "id-ID": "id", "in-ID": "id", "en-GB": "en", "it-IT": "en", "": "en",
    };
    for (const [nav, lang] of Object.entries(cases)) expect(detectLang(null, nav), nav).toBe(lang as never);
  });

  test("every language can be detected", () => {
    for (const code of LANG_CODES) expect(detectLang(null, `${code}-XX`)).toBe(code);
  });

  test("<html lang>: zh-CN for Chinese, the code itself otherwise", () => {
    expect(htmlLang("zh")).toBe("zh-CN");
    expect(htmlLang("fr")).toBe("fr");
  });
});

describe("the root's redirect script (inline, allowed by its hash)", () => {
  const script = langRedirectScript();

  test("knows the eleven languages and never redirects English", () => {
    expect(script).toContain(JSON.stringify(LANG_CODES));
    expect(script).toContain('if(l!=="en")location.replace("/"+l+location.search+location.hash)');
  });

  test("a page under the language keeps its path", () => {
    expect(langRedirectScript("/guides")).toContain('location.replace("/"+l+"/guides"+location.search+location.hash)');
  });

  // The script runs in a function of its own: evaluated here with stand-ins for the browser.
  test("sends a French browser to /fr, keeps an English one, and obeys the saved choice", () => {
    const run = (saved: string | null, language: string) => {
      let to: string | null = null;
      const location = { search: "?a=1", hash: "#features", replace: (u: string) => (to = u) };
      const localStorage = { getItem: () => saved };
      new Function("location", "localStorage", "navigator", script)(location, localStorage, { language });
      return to as string | null;
    };
    expect(run(null, "fr-FR")).toBe("/fr?a=1#features");
    expect(run(null, "en-US")).toBeNull();
    expect(run("en", "fr-FR")).toBeNull();
    expect(run("ar", "en-US")).toBe("/ar?a=1#features");
    expect(run("xx", "in-ID")).toBe("/id?a=1#features");
  });
});
