// A guard on the HTTP security policy (public/_headers). Every directive
// below carries a promise the privacy page makes: weakening one must fail the
// tests, not slip through a review.

import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CONTACT_ENDPOINT } from "./brand";
import { parseCsp, rootHeaders } from "./http-headers";

const raw = readFileSync(join(import.meta.dir, "..", "public", "_headers"), "utf8");

const headers = rootHeaders(raw);
const csp = parseCsp(headers["content-security-policy"] ?? "");

describe("Content-Security-Policy (public/_headers)", () => {
  test("the only address outside the site is the contact form's relay", () => {
    expect(csp["connect-src"]).toEqual(["'self'", "https://contact.croom.to"]);
    expect(csp["default-src"]).toEqual(["'self'"]);
    // The form posts to that origin and to no other.
    expect(new URL(CONTACT_ENDPOINT).origin).toBe("https://contact.croom.to");
  });

  test("no external source for scripts, styles, fonts, pictures, frames or workers", () => {
    for (const [name, values] of Object.entries(csp)) {
      if (name === "connect-src") continue;
      for (const v of values) expect(v, name).not.toMatch(/^(https?:|\*|wss?:|blob:)/);
    }
  });

  test("no eval, in any form", () => {
    expect(csp["script-src"]).not.toContain("'unsafe-eval'");
    expect(csp["script-src"]).not.toContain("'wasm-unsafe-eval'");
  });

  test("script-src holds only the 'unsafe-inline' placeholder the build replaces", () => {
    // gen-headers.mjs replaces it with hashes: any other form would break that replacement.
    expect(headers["content-security-policy"]).toContain("script-src 'self' 'unsafe-inline';");
    expect(csp["script-src"]).toEqual(["'self'", "'unsafe-inline'"]);
  });

  test("plugins, <base>, form posts and framing are forbidden", () => {
    expect(csp["object-src"]).toEqual(["'none'"]);
    expect(csp["base-uri"]).toEqual(["'none'"]);
    expect(csp["form-action"]).toEqual(["'none'"]);
    expect(csp["frame-ancestors"]).toEqual(["'none'"]);
  });
});

describe("hardening headers", () => {
  test.each([
    ["x-content-type-options", "nosniff"],
    ["x-frame-options", "DENY"],
    ["referrer-policy", "no-referrer"],
    ["cross-origin-opener-policy", "same-origin"],
    ["cross-origin-resource-policy", "same-origin"],
    ["cross-origin-embedder-policy", "require-corp"],
  ])("%s: %s", (name, value) => {
    expect(headers[name]).toBe(value);
  });

  test("HSTS for a year or more", () => {
    const hsts = headers["strict-transport-security"] ?? "";
    expect(Number(hsts.match(/max-age=(\d+)/)?.[1])).toBeGreaterThanOrEqual(31_536_000);
  });

  test("camera, microphone, location, payment… switched off", () => {
    const pp = headers["permissions-policy"] ?? "";
    for (const f of ["camera", "microphone", "geolocation", "payment", "usb"]) {
      expect(pp).toContain(`${f}=()`);
    }
  });
});
