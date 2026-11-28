"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "@/lib/i18n";
import { SITE_META } from "@/lib/site-meta";
import { CheckIcon, ShareIcon } from "@/components/icons";

// Shares the home page in the language shown: the address /en, /fr, /ja…
// forces the language of the page and of the link's preview (OG image).
export default function ShareButton() {
  const { lang, t } = useLang();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const share = async () => {
    const meta = SITE_META[lang];
    const url = `${window.location.origin}${meta.path}`;
    // On a phone (coarse pointer), real native sharing: the system's share
    // sheet. On a desktop, the link is copied: predictable.
    const mobile = window.matchMedia("(pointer: coarse)").matches;
    if (mobile && navigator.share) {
      try {
        await navigator.share({ title: meta.ogTitle, text: meta.description, url });
        return;
      } catch (e) {
        if ((e as DOMException).name === "AbortError") return;
        // Sharing is unavailable in spite of the API: fall back to copying.
      }
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={share}
      aria-label={t.ui.share}
      title={t.ui.share}
      className="flex h-9 items-center gap-1.5 rounded-full border border-line bg-sheet px-2.5 text-sm text-ink-2 transition-colors hover:border-ink-2 hover:text-ink 2xl:px-3"
    >
      {copied ? (
        <CheckIcon className="h-3.5 w-3.5 shrink-0 text-green-700" />
      ) : (
        <ShareIcon className="h-3.5 w-3.5 shrink-0" />
      )}
      {/* The label is visible on very wide screens, and always while "copied" shows. */}
      <span className={`whitespace-nowrap ${copied ? "inline" : "hidden 2xl:inline"}`}>
        {copied ? t.ui.shareCopied : t.ui.share}
      </span>
    </button>
  );
}
