"use client";

import Link from "next/link";
import { useLang } from "@/lib/i18n";
import { COST_COPY } from "@/lib/cost";
import { ROADMAP_COPY } from "@/lib/roadmap";
import { SOVEREIGNTY_COPY } from "@/lib/sovereignty";
import { ACKNOWLEDGEMENTS_URL, BRAND, CREDITS, SITE_SOURCE_URL, UPSTREAM } from "@/lib/brand";
import AuthorLink from "@/components/AuthorLink";
import { Flag, Logo, ShieldIcon } from "@/components/icons";

/**
 * The footer: what the name means, who builds the project, the icons and the
 * typeface, one small link to the repository's acknowledgements (the site
 * itself names nobody else), a link to the source code (AGPL §13: every
 * visitor of the site must be able to get its code), the licenses, and the
 * secondary navigation.
 * Outgoing links send nothing (noreferrer), except the one to the author's
 * site (origin only, see AuthorLink).
 * `width` follows the page's container.
 */
export default function Footer({ width = "max-w-page" }: { width?: string }) {
  const { lang, t } = useLang();
  const f = t.footer;
  const link = "text-link underline underline-offset-2 hover:no-underline";
  const ext = { target: "_blank", rel: "noopener noreferrer", className: link } as const;
  return (
    <footer className={`mx-auto mt-20 w-full ${width} border-t border-line py-10 text-sm text-ink-2`}>
      <div className="grid gap-8 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div>
          <div className="flex items-center gap-2.5">
            <Logo className="h-7 w-7 shrink-0" />
            <bdi className="text-lg font-bold tracking-tight text-ink">{BRAND}</bdi>
          </div>
          <p className="mt-2 max-w-md text-pretty">{f.tagline}</p>
          <p className="mt-3 max-w-md border-s-2 border-line ps-3 text-pretty font-medium text-ink">{f.name}</p>
          <p className="mt-4 flex flex-wrap items-center gap-x-1.5 gap-y-1">
            <Flag className="h-3.5 w-5 shrink-0 rounded-[2px] border border-line" />
            <span>
              {f.builtBy} <AuthorLink className={link} />
            </span>
          </p>
          <p className="mt-2">
            {f.icons}:{" "}
            <a href={CREDITS.lucide.url} {...ext}>
              {CREDITS.lucide.name}
            </a>{" "}
            · {f.typeface}:{" "}
            <a href={CREDITS.lexend.url} {...ext}>
              {CREDITS.lexend.name}
            </a>{" "}
            ·{" "}
            <a href={ACKNOWLEDGEMENTS_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink">
              {f.acknowledgements}
            </a>
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:items-end">
          <nav aria-label={t.nav.menu} className="flex flex-wrap gap-x-4 gap-y-2 sm:justify-end">
            <Link href={`/${lang}/guides`} className="hover:text-ink">
              {t.nav.guides}
            </Link>
            <Link href={`/${lang}/compare`} className="hover:text-ink">
              {t.nav.compare}
            </Link>
            <Link href={`/${lang}/cost`} className="hover:text-ink">
              {COST_COPY[lang].nav}
            </Link>
            <Link href={`/${lang}/hardware`} className="hover:text-ink">
              {t.nav.hardware}
            </Link>
            <Link href={`/${lang}/why`} className="hover:text-ink">
              {t.nav.why}
            </Link>
            <Link href={`/${lang}/sovereignty`} className="hover:text-ink">
              {SOVEREIGNTY_COPY[lang].nav}
            </Link>
            <Link href={`/${lang}/roadmap`} className="hover:text-ink">
              {ROADMAP_COPY[lang].nav}
            </Link>
            <Link href={`/${lang}/privacy`} className="hover:text-ink">
              {t.nav.privacy}
            </Link>
            <Link href={`/${lang}/contact`} className="hover:text-ink">
              {t.nav.contact}
            </Link>
          </nav>
          <a
            href={SITE_SOURCE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 font-medium text-link underline underline-offset-2 hover:no-underline"
          >
            <ShieldIcon className="h-4 w-4 shrink-0 text-green-700" />
            {f.source}
          </a>
          <span className="sm:text-end">
            {f.licenseSite}{" "}
            <a href={UPSTREAM.url} {...ext}>
              {UPSTREAM.name}
            </a>{" "}
            · {f.licenseCroom}
          </span>
        </div>
      </div>
    </footer>
  );
}
