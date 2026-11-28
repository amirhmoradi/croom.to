// Reads a _headers file (Cloudflare Pages format) and a CSP. Shared by the
// security tests and the e2e server, which replays the production headers so
// the browser suite runs under the real CSP.

/** Headers of the "/*" block, names in lower case. */
export function rootHeaders(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  let inRoot = false;
  for (const line of text.split("\n")) {
    if (!line.trim() || line.trimStart().startsWith("#")) continue;
    if (!/^\s/.test(line)) {
      inRoot = line.trim() === "/*";
      continue;
    }
    const m = inRoot && line.match(/^\s+([^:]+):\s*(.*)$/);
    if (m) out[m[1].trim().toLowerCase()] = m[2].trim();
  }
  return out;
}

/** "default-src 'self'; img-src data:" → { "default-src": ["'self'"], "img-src": ["data:"] } */
export function parseCsp(policy: string): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const d of policy.split(";").map((s) => s.trim()).filter(Boolean)) {
    const [name, ...values] = d.split(/\s+/);
    out[name.toLowerCase()] = values;
  }
  return out;
}

/** Blocks of the _headers file: path pattern → headers (names in lower case). */
export function headerRules(text: string): { pattern: string; headers: [string, string][] }[] {
  const rules: { pattern: string; headers: [string, string][] }[] = [];
  for (const line of text.split("\n")) {
    if (!line.trim() || line.trimStart().startsWith("#")) continue;
    if (!/^\s/.test(line)) {
      rules.push({ pattern: line.trim(), headers: [] });
      continue;
    }
    // "! Name": removes a header set by another rule (Cloudflare syntax).
    const detach = line.match(/^\s+!\s*([^:\s]+)\s*$/);
    if (detach && rules.length) {
      rules.at(-1)!.headers.push([`!${detach[1].toLowerCase()}`, ""]);
      continue;
    }
    const m = line.match(/^\s+([^:]+):\s*(.*)$/);
    if (m && rules.length) rules.at(-1)!.headers.push([m[1].trim().toLowerCase(), m[2].trim()]);
  }
  return rules;
}

/**
 * A rule's pattern as a regular expression, as Cloudflare Pages reads it: "*"
 * matches any run of characters, ":name" (a colon, a letter, then letters,
 * digits or "_") matches one path segment and never a "/". So "/fr/:page"
 * applies to /fr/hardware, not to /fr or /fr/guides/x.
 */
export function rulePattern(pattern: string): RegExp {
  const source = pattern
    .split("*")
    .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/:[A-Za-z]\w*/g, "[^/]+"))
    .join(".*");
  return new RegExp(`^${source}$`);
}

/**
 * The headers Cloudflare Pages would apply to `path`: every matching rule
 * (exact path, "*" for any run, or ":name" for a single segment with no "/"),
 * a header set by two rules is joined with a comma, and "! Name" removes a
 * header set by an earlier rule.
 */
export function headersFor(text: string, path: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const { pattern, headers } of headerRules(text)) {
    if (!rulePattern(pattern).test(path)) continue;
    for (const [name, value] of headers) {
      if (name.startsWith("!")) delete out[name.slice(1)];
      else out[name] = name in out ? `${out[name]}, ${value}` : value;
    }
  }
  return out;
}
