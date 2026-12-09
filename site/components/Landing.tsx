"use client";

import Link from "next/link";
import { useLang, type Lang } from "@/lib/i18n";
import { SITE_COPY } from "@/lib/site-copy";
import { REPO_URL } from "@/lib/brand";
import AuthorLink from "@/components/AuthorLink";
import CompatGrid from "@/components/CompatGrid";
import OwnIt from "@/components/OwnIt";
import QuickStart from "@/components/QuickStart";
import RoomDiagram from "@/components/RoomDiagram";
import Savings from "@/components/Savings";
import {
  CalendarCheckIcon,
  CameraIcon,
  ChevronIcon,
  CloudOffIcon,
  CodeIcon,
  FileIcon,
  Flag,
  KeyIcon,
  LaptopIcon,
  ShieldIcon,
  SlidersIcon,
  TvIcon,
  UndoIcon,
  UserIcon,
  UserOffIcon,
  VideoIcon,
} from "@/components/icons";

export type GuideTeaser = { slug: string; title: string };

const TRUST_ICONS = [CloudOffIcon, UserOffIcon, CodeIcon, KeyIcon];

/** One per feature, in the order of landing.features: Zoom, Meet, booking, the TV, the camera, settings, updates, Laptop mode, meeting notes. */
const FEATURE_ICONS = [VideoIcon, UserIcon, CalendarCheckIcon, TvIcon, CameraIcon, SlidersIcon, UndoIcon, LaptopIcon, FileIcon];

/**
 * Under the hero: how to start (one room, three steps), what stays the
 * owner's (a section of its own, high up), what a room is made of (a picture),
 * why nothing sits between the room and its meetings, what the rooms save (a
 * card), what it does, what works today and what does not (a grid of marks), frequent
 * questions, the guides, who builds it. Pictures first, few words:
 * one idea per block.
 */
export default function Landing({
  teasers,
  setup,
}: {
  teasers: Record<Lang, GuideTeaser[]>;
  setup: Record<Lang, string>;
}) {
  const { lang, t } = useLang();
  const l = t.landing;
  const link = "font-medium text-link underline underline-offset-2 hover:no-underline";
  const h2 = "text-center text-balance text-2xl font-bold tracking-tight sm:text-3xl";

  return (
    <div className="mx-auto mt-16 flex w-full max-w-page flex-col gap-16 sm:mt-24 sm:gap-24">
      <QuickStart copy={t} more={setup[lang]} />

      <OwnIt lang={lang} />

      <section aria-labelledby="parts">
        <h2 id="parts" className={h2}>
          {l.roomTitle}
        </h2>
        <div className="mt-8">
          <RoomDiagram copy={t} />
        </div>
      </section>

      <section aria-labelledby="trust" className="rounded-3xl bg-ink px-6 py-10 text-white sm:px-12 sm:py-14">
        <h2 id="trust" className={h2}>
          {l.trustTitle}
        </h2>
        <ul className="mx-auto mt-8 grid max-w-wide gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {l.trust.map((item, i) => {
            const Icon = TRUST_ICONS[i] ?? ShieldIcon;
            return (
              <li key={item.title} className="flex gap-4 sm:block">
                <Icon className="h-7 w-7 shrink-0 text-green-400" />
                <div>
                  <h3 className="font-semibold sm:mt-3">{item.title}</h3>
                  <p className="mt-1 text-sm text-white/75 text-pretty">{item.body}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <Savings lang={lang} />

      <section aria-labelledby="features">
        <h2 id="features" className={h2}>
          {l.featuresTitle}
        </h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {l.features.map((f, i) => {
            const Icon = FEATURE_ICONS[i] ?? VideoIcon;
            return (
              <li key={f.title} className="flex gap-4 rounded-2xl border border-line bg-sheet p-5 sm:block">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-go/10 text-go">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-semibold sm:mt-3">{f.title}</h3>
                  <p className="mt-1 text-sm text-ink-2 text-pretty">{f.body}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="works" className="mx-auto w-full max-w-wide">
        <h2 id="works" className={h2}>
          {l.worksTitle}
        </h2>
        <div className="mt-8">
          <CompatGrid copy={t} />
        </div>
      </section>

      <section aria-labelledby="faq" className="mx-auto w-full max-w-reading">
        <h2 id="faq" className={h2}>
          {l.faqTitle}
        </h2>
        <div className="mt-8 flex flex-col gap-3">
          {l.faq.map((item) => (
            <details key={item.q} className="group rounded-2xl border border-line bg-sheet px-5 py-4 open:pb-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
                {item.q}
                <ChevronIcon direction="right" className="h-4 w-4 shrink-0 text-ink-2 transition-transform group-open:rotate-90 rtl:group-open:-rotate-90" />
              </summary>
              <p className="mt-3 text-ink-2 text-pretty">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <GuideTeasers lang={lang} guides={teasers[lang]} />

      <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
        <section aria-labelledby="origin" className="flex gap-5 rounded-3xl border border-line bg-sheet p-6 sm:p-8">
          <Flag className="mt-1 h-9 w-14 shrink-0 rounded-md border border-line" />
          <div>
            <h2 id="origin" className="text-xl font-bold tracking-tight">
              {l.originTitle}
            </h2>
            <p className="mt-2 text-ink-2 text-pretty">{l.originBody}</p>
            <p className="mt-3 text-ink">
              {l.originBy} <AuthorLink className={link} />
              {" · "}
              <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className={link}>
                {t.nav.github}
              </a>
            </p>
          </div>
        </section>

        <section aria-labelledby="support" className="rounded-3xl border border-line bg-sheet p-6 sm:p-8">
          <h2 id="support" className="text-xl font-bold tracking-tight">
            {l.supportTitle}
          </h2>
          <p className="mt-2 text-ink-2 text-pretty">{l.supportBody}</p>
          <div className="mt-4 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <a
              href={`${REPO_URL}/issues`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-go px-5 py-2.5 font-semibold text-go transition-colors hover:bg-go hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-go focus-visible:ring-offset-2"
            >
              {l.supportIssue}
            </a>
            <a
              href={`${REPO_URL}/blob/main/CONTRIBUTING.md`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-line px-5 py-2.5 font-semibold text-ink transition-colors hover:border-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-link focus-visible:ring-offset-2"
            >
              {l.supportContributing}
            </a>
          </div>
        </section>
      </div>

      <div className="flex justify-center">
        <Link
          href={setup[lang]}
          className="inline-flex items-center gap-2 rounded-xl bg-go px-6 py-3 font-semibold text-white transition-colors hover:bg-go-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-go focus-visible:ring-offset-2"
        >
          {l.cta}
          <ChevronIcon direction="right" className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

/** The guides, by their titles: one link each, and the link to the list. */
export function GuideTeasers({ lang, guides }: { lang: Lang; guides: GuideTeaser[] }) {
  const l = SITE_COPY[lang].landing;
  if (guides.length === 0) return null;
  return (
    <section aria-labelledby="guides">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="guides" className="text-2xl font-bold tracking-tight sm:text-3xl">
          {l.guidesTitle}
        </h2>
        <Link href={`/${lang}/guides`} className="inline-flex items-center gap-1 font-medium text-link hover:underline">
          {l.guidesAll}
          <ChevronIcon direction="right" className="h-4 w-4" />
        </Link>
      </div>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {guides.map((g) => (
          <li key={g.slug}>
            <Link
              href={`/${lang}/guides/${g.slug}`}
              className="flex h-full items-center justify-between gap-4 rounded-2xl border border-line bg-sheet px-5 py-4 transition-colors hover:border-link focus:outline-none focus-visible:ring-2 focus-visible:ring-link"
            >
              <span className="font-medium text-ink text-pretty">{g.title}</span>
              <ChevronIcon direction="right" className="h-4 w-4 shrink-0 text-ink-2" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
