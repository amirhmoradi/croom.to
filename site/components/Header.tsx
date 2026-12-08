"use client";

import Link from "next/link";
import { useLang, type Lang } from "@/lib/i18n";
import { BRAND, REPO_URL, STATUS } from "@/lib/brand";
import DeviceFrame from "@/components/DeviceFrame";
import SiteNav from "@/components/SiteNav";
import StatusChip from "@/components/StatusChip";
import { CheckIcon, ChevronIcon, GithubIcon, ShieldIcon } from "@/components/icons";

/**
 * The home page's header: the navigation, the promise, two buttons, and the
 * product itself: the table screen with the door sign in front of it, over
 * the three status chips (free, starting soon, in use).
 */
export default function Header({ setup }: { setup: Record<Lang, string> }) {
  const { lang, t } = useLang();
  const h = t.hero;
  return (
    <>
      <SiteNav current="home" />
      <div className="mx-auto w-full max-w-reading pb-6 pt-2 text-center sm:pb-10 sm:pt-6">
        {/* Under 1280 px, the bar has no room for the name's meaning. */}
        <p className="mb-2 text-xs text-ink-2 sm:text-sm xl:hidden">
          <bdi className="font-semibold text-ink">{BRAND}</bdi> · {t.nav.nameShort}
        </p>
        <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">{h.title}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-pretty text-base text-ink-2 sm:mt-4 sm:text-xl">{h.lead}</p>
        <ul className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {h.pills.map((p, i) => (
            <li
              key={p}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-sheet px-3 py-1 text-sm text-ink"
            >
              {i === 2 ? (
                <ShieldIcon className="h-3.5 w-3.5 shrink-0 text-green-700" />
              ) : (
                <CheckIcon className="h-3.5 w-3.5 shrink-0 text-green-700" />
              )}
              {p}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <Link
            href={setup[lang]}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-go px-6 py-3 font-semibold text-white transition-colors hover:bg-go-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-go focus-visible:ring-offset-2"
          >
            {h.ctaSetup}
            <ChevronIcon direction="right" className="h-4 w-4 shrink-0" />
          </Link>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-ink px-6 py-3 font-semibold text-ink transition-colors hover:bg-ink hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-link focus-visible:ring-offset-2"
          >
            <GithubIcon className="h-4 w-4 shrink-0" />
            {h.ctaCode}
          </a>
        </div>
      </div>

      {/* The product: real screenshots, in plain frames. */}
      <div className="motif-status mx-auto w-full max-w-wide rounded-3xl px-2 pb-6 pt-4 sm:px-8 sm:pb-10 sm:pt-8">
        {/* A picture: laid out the same way in every language, right-to-left ones included. */}
        <div dir="ltr" className="relative mx-auto w-full max-w-4xl pb-[9%]">
          <DeviceFrame kind="tablet" screen="table" alt={h.tableAlt} priority className="w-[84%]" />
          <DeviceFrame
            kind="panel"
            screen="sign"
            alt={h.signAlt}
            led={STATUS.busy}
            priority
            className="absolute bottom-0 right-0 w-[44%]"
          />
        </div>
        <ul aria-label={h.chipsLabel} className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:mt-8 sm:gap-3">
          <li>
            <StatusChip status="free" label={h.chips.free} />
          </li>
          <li>
            <StatusChip status="soon" label={h.chips.soon} />
          </li>
          <li>
            <StatusChip status="busy" label={h.chips.busy} />
          </li>
        </ul>
      </div>
    </>
  );
}
