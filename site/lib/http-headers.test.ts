// Reading _headers the way Cloudflare Pages does: the e2e server and the
// security tests rely on it. A mistake here would run the suite under a
// different policy from the one a host applies.

import { describe, expect, test } from "bun:test";
import { headersFor, rulePattern } from "./http-headers";

describe("_headers patterns", () => {
  test('"*": any run of characters, "/" included', () => {
    expect(rulePattern("/fr/guides/*").test("/fr/guides/x")).toBe(true);
    expect(rulePattern("/fr/guides/*").test("/fr/guides")).toBe(false);
    expect(rulePattern("/fr/*").test("/fr/guides/x")).toBe(true);
    expect(rulePattern("/fr/*").test("/fr/")).toBe(true);
    expect(rulePattern("/fr/*").test("/fr")).toBe(false);
  });

  test('":page": one segment only, never a "/"', () => {
    const re = rulePattern("/fr/:page");
    for (const path of ["/fr/hardware", "/fr/why", "/fr/guides", "/fr/contact"]) expect(re.test(path), path).toBe(true);
    for (const path of ["/fr", "/fr/", "/fr/guides/x", "/en/hardware", "/fr/compare/a/b"]) expect(re.test(path), path).toBe(false);
  });

  test('a full origin is not taken for a placeholder ("https:")', () => {
    expect(rulePattern("https://www.croom.to/*").test("https://www.croom.to/fr")).toBe(true);
    expect(rulePattern("https://www.croom.to/*").test("/fr")).toBe(false);
  });

  test('a page has one policy only: the ":page" rule and a section\'s rule do not overlap', () => {
    const text = [
      "/fr/:page",
      "  Content-Security-Policy: direct",
      "/fr/guides/*",
      "  Content-Security-Policy: guides",
      "/fr",
      "  Content-Security-Policy: home",
    ].join("\n");
    expect(headersFor(text, "/fr/hardware")["content-security-policy"]).toBe("direct");
    expect(headersFor(text, "/fr/guides")["content-security-policy"]).toBe("direct");
    expect(headersFor(text, "/fr/guides/x")["content-security-policy"]).toBe("guides");
    expect(headersFor(text, "/fr")["content-security-policy"]).toBe("home");
  });

  // The grouping scripts/gen-headers.mjs falls back to when a language's pages no longer fit one line:
  // by depth, each rule without and with the final slash every page also answers at.
  test("the rules by depth: every address under a language has one policy, with or without a final slash", () => {
    const text = [
      "/fr",
      "  Content-Security-Policy: home",
      "/fr/",
      "  Content-Security-Policy: home",
      "/fr/:page",
      "  Content-Security-Policy: direct",
      "/fr/:page/",
      "  Content-Security-Policy: direct",
      "/fr/:section/:slug",
      "  Content-Security-Policy: deep",
      "/fr/:section/:slug/",
      "  Content-Security-Policy: deep",
    ].join("\n");
    const policy = (path: string) => headersFor(text, path)["content-security-policy"];
    for (const path of ["/fr", "/fr/"]) expect(policy(path), path).toBe("home");
    for (const path of ["/fr/why", "/fr/why/", "/fr/guides", "/fr/guides/", "/fr/compare/"]) expect(policy(path), path).toBe("direct");
    for (const path of ["/fr/guides/x", "/fr/guides/x/", "/fr/compare/croom-vs-joan", "/fr/compare/croom-vs-joan/"]) expect(policy(path), path).toBe("deep");
    for (const path of ["/en/why", "/fr/guides/x/y", "/"]) expect(policy(path), path).toBeUndefined();
  });
});
