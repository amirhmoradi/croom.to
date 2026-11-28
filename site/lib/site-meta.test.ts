import { describe, expect, test } from "bun:test";
import {
  COMPARE_META,
  CONTACT_META,
  GUIDES_META,
  HARDWARE_META,
  HREFLANG,
  LANG_CODES,
  LANGUAGE_ALTERNATES,
  PRIVACY_META,
  RTL_LANGS,
  SITE_META,
  WHY_META,
  dirOf,
  isLang,
  pageAlternates,
  pageTitle,
} from "./site-meta";

describe("site-meta (shareable links by language)", () => {
  test("eleven languages, English first: it is the source and the x-default", () => {
    expect(LANG_CODES).toHaveLength(11);
    expect(LANG_CODES[0]).toBe("en");
    expect([...LANG_CODES].sort()).toEqual(["ar", "de", "en", "es", "fa", "fr", "id", "ja", "nl", "pt", "zh"]);
  });

  test("each language has its path /<code>, and it is in the hreflang links", () => {
    for (const code of LANG_CODES) {
      expect(SITE_META[code].path).toBe(`/${code}`);
      expect(LANGUAGE_ALTERNATES[code]).toBe(`/${code}`);
    }
    expect(LANGUAGE_ALTERNATES["x-default"]).toBe("/");
    expect(Object.keys(LANGUAGE_ALTERNATES)).toHaveLength(LANG_CODES.length + 1);
  });

  test("OG locales match the language", () => {
    expect(SITE_META.en.ogLocale).toBe("en_US");
    expect(SITE_META.fr.ogLocale).toBe("fr_FR");
    expect(SITE_META.ja.ogLocale).toBe("ja_JP");
    expect(SITE_META.zh.ogLocale).toBe("zh_CN");
    for (const code of LANG_CODES) expect(SITE_META[code].ogLocale.startsWith(`${code}_`), code).toBe(true);
    expect(new Set(LANG_CODES.map((c) => SITE_META[c].ogLocale)).size).toBe(LANG_CODES.length);
  });

  test("OG title and description are not empty, in every language", () => {
    for (const code of LANG_CODES) {
      expect(SITE_META[code].title.trim().length).toBeGreaterThan(0);
      expect(SITE_META[code].ogTitle.trim().length).toBeGreaterThan(0);
      expect(SITE_META[code].description.trim().length).toBeGreaterThan(0);
    }
  });

  test("English: the project's own title and description", () => {
    expect(SITE_META.en.title).toBe("Croom: the open-source meeting room on a Raspberry Pi");
    expect(SITE_META.en.description).toBe(
      "Croom turns a Raspberry Pi into a conference room system for Zoom and Google Meet, with a table touch screen, a door sign and a fleet dashboard. Free and open source."
    );
  });

  test("page titles and descriptions: not empty, lengths search engines can show", () => {
    const pages = { GUIDES_META, COMPARE_META, HARDWARE_META, WHY_META, PRIVACY_META, CONTACT_META };
    for (const [name, meta] of Object.entries(pages)) {
      for (const code of LANG_CODES) {
        const { title, description } = meta[code];
        expect(title.trim().length, `${name}.${code}`).toBeGreaterThan(0);
        expect(title.length, `${name}.${code}`).toBeLessThanOrEqual(60);
        expect(description.length, `${name}.${code}`).toBeGreaterThanOrEqual(40);
        expect(description.length, `${name}.${code}`).toBeLessThanOrEqual(160);
      }
    }
    // Within a language, no two pages share a title.
    for (const code of LANG_CODES) {
      const titles = [SITE_META[code].title, ...Object.values(pages).map((m) => m[code].title)];
      expect(new Set(titles).size, code).toBe(titles.length);
    }
  });

  test("a page under every language: /<code>/hardware, with no x-default unless asked", () => {
    const alt = pageAlternates("/hardware");
    for (const code of LANG_CODES) expect(alt[code]).toBe(`/${code}/hardware`);
    expect(Object.keys(alt)).toHaveLength(LANG_CODES.length);
    expect(pageAlternates("/x", true)["x-default"]).toBe("/x");
  });

  test("right to left: Arabic and Persian only; Chinese is zh-CN in <html lang>", () => {
    expect([...RTL_LANGS].sort()).toEqual(["ar", "fa"]);
    for (const code of LANG_CODES) expect(dirOf(code)).toBe(code === "ar" || code === "fa" ? "rtl" : "ltr");
    expect(HREFLANG.zh).toBe("zh-CN");
  });

  test("isLang recognizes the eleven codes only", () => {
    for (const code of LANG_CODES) expect(isLang(code)).toBe(true);
    // The old site's addresses are not languages: /hardware and /contact stay free for them.
    for (const other of ["hardware", "contact", "docs", "features", "pricing", "why-croom", "", "EN"]) {
      expect(isLang(other), other).toBe(false);
    }
  });

  test("the name is added to a title only when it fits and is not already there", () => {
    expect(pageTitle("Connect a room to Google Calendar")).toBe("Connect a room to Google Calendar | Croom");
    expect(pageTitle("Croom or Zoom Rooms?")).toBe("Croom or Zoom Rooms?");
    const long = "A title that is already close to sixty characters long, yes";
    expect(pageTitle(long)).toBe(long);
  });
});
