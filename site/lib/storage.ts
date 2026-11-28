// A safe localStorage: it throws when storage is blocked (Safari with "block
// all cookies", a sandboxed iframe, a full quota). A lost preference must
// never break the page.

export function readPref(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writePref(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The preference is not remembered: no consequence.
  }
}
