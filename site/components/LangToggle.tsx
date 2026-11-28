"use client";

import { useEffect, useRef, useState } from "react";
import { useLang, type Lang } from "@/lib/i18n";
import { SITE_META } from "@/lib/site-meta";
import { CheckIcon, ChevronDownIcon, GlobeIcon, LinkIcon } from "@/components/icons";

// No flags: a language is not a country (Arabic, Spanish and Persian are
// spoken in many countries). Native name and short code only.
export const LANGS: { code: Lang; name: string; short: string }[] = [
  { code: "en", name: "English", short: "EN" },
  { code: "fr", name: "Français", short: "FR" },
  { code: "es", name: "Español", short: "ES" },
  { code: "pt", name: "Português", short: "PT" },
  { code: "de", name: "Deutsch", short: "DE" },
  { code: "nl", name: "Nederlands", short: "NL" },
  { code: "id", name: "Bahasa Indonesia", short: "ID" },
  { code: "ar", name: "العربية", short: "ع" },
  { code: "fa", name: "فارسی", short: "فا" },
  { code: "ja", name: "日本語", short: "日本語" },
  { code: "zh", name: "简体中文", short: "中文" },
];

/**
 * `links`: on a content page (a guide, privacy…), the text is fixed in its
 * language at build time; changing language must therefore open the
 * equivalent page rather than translate the interface around unchanged text.
 */
export default function LangToggle({ links }: { links?: Partial<Record<Lang, string>> }) {
  const { lang, setLang, t: copy } = useLang();
  const t = copy.ui;
  const [open, setOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState<Lang | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const current = LANGS.find((l) => l.code === lang) ?? LANGS[0];

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus(); // otherwise focus falls on <body>
        return;
      }
      // Arrows: move between the menu's items, like a real menu.
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      const items = [...(ref.current?.querySelectorAll<HTMLButtonElement>("[role^='menuitem']") ?? [])];
      if (!items.length) return;
      e.preventDefault();
      const i = items.indexOf(document.activeElement as HTMLButtonElement);
      const next = e.key === "ArrowDown" ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
      items[next].focus();
    };
    // Close when keyboard focus leaves the component (Tab past the menu).
    const onFocusOut = (e: FocusEvent) => {
      if (ref.current && e.relatedTarget && !ref.current.contains(e.relatedTarget as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    ref.current?.addEventListener("focusout", onFocusOut);
    const node = ref.current;
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
      node?.removeEventListener("focusout", onFocusOut);
    };
  }, [open]);

  useEffect(() => () => clearTimeout(copyTimer.current), []);

  // Copies the home page link that forces this language (the page and the
  // shared link's preview), without changing the language shown.
  const copyLink = async (code: Lang) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${SITE_META[code].path}`);
    } catch {
      return;
    }
    setCopiedCode(code);
    clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div ref={ref} className="relative">
      <button
        ref={triggerRef}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t.langMenu}
        className="flex h-9 items-center gap-1.5 rounded-full border border-line bg-sheet px-2.5 transition-colors hover:border-ink-2"
      >
        <GlobeIcon className="h-4 w-4 text-ink-2" />
        <span lang={current.code} className="text-sm font-semibold text-ink">
          {current.short}
        </span>
        <ChevronDownIcon className={`hidden h-3.5 w-3.5 text-ink-2 transition-transform sm:block ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ul
          role="menu"
          aria-label={t.langMenu}
          className="absolute end-0 z-50 mt-2 min-w-[220px] overflow-hidden rounded-xl border border-line bg-sheet py-1 shadow-lg"
        >
          {LANGS.map(({ code, name, short }) => {
            const active = lang === code;
            return (
              <li
                key={code}
                className={`flex items-center transition-colors ${
                  active ? "bg-link/5" : "hover:bg-ink/5"
                }`}
              >
                <button
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => {
                    const href = links?.[code];
                    if (href && code !== lang) {
                      window.location.assign(href);
                      return;
                    }
                    setLang(code);
                    setOpen(false);
                    triggerRef.current?.focus();
                  }}
                  className="flex min-w-0 flex-1 items-center gap-3 py-2 ps-3 pe-1 text-start"
                >
                  <span lang={code} className="flex-1 text-sm font-medium text-ink">
                    {name}
                  </span>
                  <span lang={code} className="text-xs text-ink-2">
                    {short}
                  </span>
                  <CheckIcon className={`h-4 w-4 text-link ${active ? "" : "invisible"}`} />
                </button>
                <button
                  role="menuitem"
                  onClick={() => copyLink(code)}
                  aria-label={t.shareLang(name)}
                  title={t.shareLang(name)}
                  className="me-2 shrink-0 rounded-md p-1.5 text-ink-2 transition-colors hover:bg-ink/10 hover:text-ink"
                >
                  {copiedCode === code ? (
                    <CheckIcon className="h-4 w-4 text-green-700" />
                  ) : (
                    <LinkIcon className="h-4 w-4" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
