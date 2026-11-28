// Launches the browser for the e2e suite and the image scripts
// (playwright-core used as a library; the runner stays bun:test).
//
// The Chromium executable is resolved in this order:
//   1. CHROMIUM_EXE                — an explicit path (CI or a workstation);
//   2. /opt/pw-browsers/chromium   — the container's preinstalled Chromium;
//   3. playwright-core's registry (PLAYWRIGHT_BROWSERS_PATH), filled by
//      `bunx playwright-core install <browser>`.
// Firefox and WebKit always come from the registry (case 3).

import { existsSync } from "node:fs";
import { chromium, firefox, webkit, type Browser } from "playwright-core";

export type BrowserName = "chromium" | "firefox" | "webkit";

/**
 * The browser the suite targets: chromium by default. The variable is
 * E2E_BROWSER, not BROWSER: many desktops already set BROWSER to the program
 * that opens links.
 */
export function browserName(): BrowserName {
  const name = process.env.E2E_BROWSER ?? "chromium";
  if (name !== "chromium" && name !== "firefox" && name !== "webkit") {
    throw new Error(`Unknown E2E_BROWSER: ${name} (chromium | firefox | webkit)`);
  }
  return name;
}

export function chromiumExecutable(): string | undefined {
  if (process.env.CHROMIUM_EXE) return process.env.CHROMIUM_EXE;
  if (existsSync("/opt/pw-browsers/chromium")) return "/opt/pw-browsers/chromium";
  return undefined; // playwright-core's registry
}

export async function launchBrowser(): Promise<Browser> {
  const name = browserName();
  const type = { chromium, firefox, webkit }[name];
  return type.launch({
    executablePath: name === "chromium" ? chromiumExecutable() : undefined,
  });
}
