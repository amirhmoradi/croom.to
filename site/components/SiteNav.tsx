"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLang, type Lang } from "@/lib/i18n";
import { BRAND, REPO_URL } from "@/lib/brand";
import { COST_COPY } from "@/lib/cost";
import { SOVEREIGNTY_COPY } from "@/lib/sovereignty";
import LangToggle from "@/components/LangToggle";
import ShareButton from "@/components/ShareButton";
import { CloseIcon, GithubIcon, Logo, MenuIcon } from "@/components/icons";

export type NavKey = "home" | "guides" | "compare" | "cost" | "hardware" | "why" | "sovereignty" | "privacy" | "roadmap" | "contact";

/**
 * The navigation shared by every page, on one line: the name, the pages to
 * read (guides, comparisons, cost, sovereignty, hardware, why), then GitHub,
 * share and the language. Under 1280 px, the pages to read move into a
 * drop-down menu. From 1280 px up it all fits one line in the eleven
 * languages (Dutch, the longest, leaves 85 px): a seventh page needs a
 * measure first (e2e/smoke.e2e.ts holds the line).
 *
 * Under the name, what it means in a few words from 1280 px up (below that,
 * the home page shows it above its title; the footer has it too).
 */
export default function SiteNav({
  current,
  links,
}: {
  current?: NavKey;
  /** The equivalent page in each language (content pages are fixed at build time). */
  links?: Partial<Record<Lang, string>>;
}) {
  const { lang, t } = useLang();
  const c = t.nav;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const pages: { key: NavKey; href: string; label: string }[] = [
    { key: "guides", href: `/${lang}/guides`, label: c.guides },
    { key: "compare", href: `/${lang}/compare`, label: c.compare },
    { key: "cost", href: `/${lang}/cost`, label: COST_COPY[lang].nav },
    { key: "sovereignty", href: `/${lang}/sovereignty`, label: SOVEREIGNTY_COPY[lang].nav },
    { key: "hardware", href: `/${lang}/hardware`, label: c.hardware },
    { key: "why", href: `/${lang}/why`, label: c.why },
  ];

  return (
    <header className="relative z-40 mx-auto w-full max-w-page">
      <div className="relative">
        <div className="flex items-center justify-between gap-3 py-3 sm:py-4">
          <Link
            href={`/${lang}`}
            aria-current={current === "home" ? "page" : undefined}
            className="flex min-w-0 items-center gap-2 rounded-lg sm:gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-link"
          >
            <Logo className="h-8 w-8 shrink-0" />
            <span className="flex min-w-0 flex-col">
              <bdi className="truncate text-xl font-bold leading-tight tracking-tight">{BRAND}</bdi>
              <span className="hidden whitespace-nowrap text-[11px] leading-tight text-ink-2 xl:block">{c.nameShort}</span>
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <nav aria-label={c.menu} className="me-2 hidden items-center gap-0.5 xl:flex">
              {pages.map((i) => (
                <Link
                  key={i.key}
                  href={i.href}
                  aria-current={current === i.key ? "page" : undefined}
                  className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-link ${
                    current === i.key ? "bg-link/10 text-link" : "text-ink-2 hover:bg-ink/5 hover:text-ink"
                  }`}
                >
                  {i.label}
                </Link>
              ))}
            </nav>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={c.githubLabel}
              className="flex h-9 items-center gap-1.5 rounded-full border border-go/50 bg-sheet px-2.5 text-sm font-semibold text-go transition-colors hover:bg-go hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-go sm:px-3.5"
            >
              <GithubIcon className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">{c.github}</span>
            </a>
            <ShareButton />
            <LangToggle links={links} />
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? c.close : c.menu}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-sheet text-ink transition-colors hover:border-ink-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-link xl:hidden"
            >
              {open ? <CloseIcon className="h-4 w-4" /> : <MenuIcon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {open && (
          <div
            id="site-menu"
            className="absolute inset-x-0 top-full z-10 rounded-2xl border border-line bg-sheet p-2 shadow-lg xl:hidden"
          >
            <nav aria-label={c.menu}>
              <ul className="flex flex-col">
                {pages.map((i) => (
                  <li key={i.key}>
                    <Link
                      href={i.href}
                      onClick={() => setOpen(false)}
                      aria-current={current === i.key ? "page" : undefined}
                      className={`block rounded-xl px-4 py-3 text-base font-medium ${
                        current === i.key ? "bg-link/10 text-link" : "text-ink active:bg-ink/5"
                      }`}
                    >
                      {i.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
