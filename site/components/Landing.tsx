"use client";

import Link from "next/link";
import { useLang, type Lang } from "@/lib/i18n";
import { SITE_COPY } from "@/lib/site-copy";
import { REPO_URL, STATUS } from "@/lib/brand";
import { WORKS_STATUS } from "@/lib/works";
import AuthorLink from "@/components/AuthorLink";
import DeviceFrame from "@/components/DeviceFrame";
import {
  AlertIcon,
  ChevronIcon,
  CircleCheckIcon,
  ClockIcon,
  CloudOffIcon,
  CodeIcon,
  DashboardIcon,
  EyeIcon,
  Flag,
  KeyIcon,
  ShieldIcon,
  UserOffIcon,
  WrenchIcon,
} from "@/components/icons";

export type GuideTeaser = { slug: string; title: string; description: string };

const TRUST_ICONS = [CloudOffIcon, UserOffIcon, CodeIcon, KeyIcon];

const WORKS_STYLE = {
  works: { Icon: CircleCheckIcon, tone: "text-green-800", cell: "bg-green-700/5" },
  condition: { Icon: AlertIcon, tone: "text-amber-800", cell: "bg-amber-500/10" },
  notYet: { Icon: ClockIcon, tone: "text-ink-2", cell: "" },
} as const;

/**
 * Under the hero: why nothing sits between the room and its meetings (the
 * first worry), how it works, what a room is made of, what it does, what
 * works today and what does not, frequent questions, guides, where it comes
 * from. Written for people who are not technical: one idea per block.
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
  const guides = teasers[lang].slice(0, 6);
  const link = "font-medium text-link underline underline-offset-2 hover:no-underline";

  return (
    <div className="mx-auto mt-20 flex w-full max-w-7xl flex-col gap-20 sm:mt-28 sm:gap-28">
      <section aria-labelledby="trust" className="rounded-3xl bg-ink px-6 py-12 text-white sm:px-12 sm:py-16">
        <div className="mx-auto max-w-3xl text-center">
          <h2 id="trust" className="text-balance text-2xl font-bold tracking-tight sm:text-3xl">
            {l.trustTitle}
          </h2>
        </div>
        <ul className="mx-auto mt-10 grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {l.trust.map((item, i) => {
            const Icon = TRUST_ICONS[i] ?? ShieldIcon;
            return (
              <li key={item.title}>
                <Icon className="h-7 w-7 text-green-400" />
                <h3 className="mt-3 font-semibold">{item.title}</h3>
                <p className="mt-1 text-sm text-white/75 text-pretty">{item.body}</p>
              </li>
            );
          })}
        </ul>
        <div className="mx-auto mt-10 flex max-w-3xl items-start gap-4 rounded-2xl bg-white/10 p-5 sm:p-6">
          <EyeIcon className="mt-0.5 h-7 w-7 shrink-0 text-green-400" />
          <div>
            <h3 className="font-semibold">{l.checkTitle}</h3>
            <p className="mt-1 text-white/80 text-pretty">{l.checkBody}</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="how">
        <h2 id="how" className="text-center text-2xl font-bold tracking-tight sm:text-3xl">
          {l.howTitle}
        </h2>
        <ol className="mt-8 grid gap-4 sm:grid-cols-3 sm:gap-6">
          {l.how.map((s, i) => (
            <li key={s.title} className="rounded-2xl border border-line bg-sheet p-6">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-go text-base font-bold text-white">
                {i + 1}
              </span>
              <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
              <p className="mt-1.5 text-ink-2 text-pretty">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="parts">
        <h2 id="parts" className="text-center text-balance text-2xl font-bold tracking-tight sm:text-3xl">
          {l.partsTitle}
        </h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-6">
          <Part title={l.parts.device.title} body={l.parts.device.body}>
            <DeviceFrame kind="tv" screen="tv" alt={l.parts.device.alt} className="w-[88%]" />
          </Part>
          <Part title={l.parts.table.title} body={l.parts.table.body}>
            <DeviceFrame kind="tablet" screen="meeting" alt={l.parts.table.alt} className="w-[80%]" />
          </Part>
          <Part title={l.parts.sign.title} body={l.parts.sign.body}>
            <DeviceFrame kind="panel" screen="sign" alt={l.parts.sign.alt} led={STATUS.busy} className="w-[72%]" />
          </Part>
          <Part title={l.parts.dashboard.title} body={l.parts.dashboard.body}>
            <span className="flex h-24 w-24 items-center justify-center rounded-3xl bg-ink text-white sm:h-28 sm:w-28">
              <DashboardIcon className="h-12 w-12 sm:h-14 sm:w-14" />
            </span>
          </Part>
        </ul>
      </section>

      <section aria-labelledby="features">
        <h2 id="features" className="text-center text-balance text-2xl font-bold tracking-tight sm:text-3xl">
          {l.featuresTitle}
        </h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {l.features.map((f) => (
            <li key={f.title} className="rounded-2xl border border-line bg-sheet p-5">
              <h3 className="flex items-center gap-2 font-semibold">
                <span className="h-2 w-2 shrink-0 rounded-full bg-go" aria-hidden />
                {f.title}
              </h3>
              <p className="mt-1.5 text-sm text-ink-2 text-pretty">{f.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="works" className="mx-auto w-full max-w-4xl">
        <h2 id="works" className="text-center text-balance text-2xl font-bold tracking-tight sm:text-3xl">
          {l.worksTitle}
        </h2>
        <div className="mt-8 overflow-hidden rounded-2xl border border-line bg-sheet">
          <table className="w-full border-collapse text-start text-base">
            <thead className="hidden bg-ink/5 text-sm sm:table-header-group">
              <tr>
                <th scope="col" className="w-[38%] px-4 py-3 text-start font-semibold">
                  {l.works.colWhat}
                </th>
                <th scope="col" className="w-[24%] px-4 py-3 text-start font-semibold">
                  {l.works.colStatus}
                </th>
                <th scope="col" className="px-4 py-3 text-start font-semibold">
                  {l.works.colNote}
                </th>
              </tr>
            </thead>
            <tbody>
              {l.works.rows.map((row, i) => {
                const status = WORKS_STATUS[i] ?? "notYet";
                const { Icon, tone, cell } = WORKS_STYLE[status];
                return (
                  <tr key={row.name} className="block border-t border-line first:border-t-0 sm:table-row sm:first:border-t">
                    <th scope="row" className="block px-4 pb-1 pt-3 text-start font-semibold sm:table-cell sm:py-3 sm:align-top">
                      {row.name}
                    </th>
                    <td className={`block px-4 py-1 sm:table-cell sm:py-3 sm:align-top ${cell} max-sm:bg-transparent`}>
                      <span className={`inline-flex items-start gap-1.5 text-sm font-semibold ${tone}`}>
                        <Icon className="mt-0.5 h-4 w-4 shrink-0" />
                        {l.works.status[status]}
                      </span>
                    </td>
                    <td className="block px-4 pb-3 pt-0.5 text-sm text-ink-2 sm:table-cell sm:py-3 sm:align-top">
                      <span className="text-pretty">{row.note}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-center text-ink-2 text-pretty">{l.works.closing}</p>
      </section>

      <section aria-labelledby="faq" className="mx-auto w-full max-w-3xl">
        <h2 id="faq" className="text-center text-2xl font-bold tracking-tight sm:text-3xl">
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

      <GuideTeasers lang={lang} guides={guides} />

      <section
        aria-labelledby="origin"
        className="grid items-center gap-6 rounded-3xl border border-line bg-sheet p-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-10 sm:p-10"
      >
        <Flag className="h-14 w-20 rounded-md border border-line" />
        <div>
          <h2 id="origin" className="text-2xl font-bold tracking-tight">
            {l.originTitle}
          </h2>
          <p className="mt-3 text-ink-2 text-pretty">{l.originBody}</p>
          <p className="mt-3 text-ink">
            {l.originBy} <AuthorLink className={link} />
            {" · "}
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className={link}>
              {t.nav.github}
            </a>
          </p>
        </div>
      </section>

      <section
        aria-labelledby="support"
        className="mx-auto flex w-full max-w-3xl flex-col items-center rounded-3xl border border-line bg-sheet p-6 text-center sm:p-10"
      >
        <WrenchIcon className="h-8 w-8 text-go" />
        <h2 id="support" className="mt-3 text-2xl font-bold tracking-tight">
          {l.supportTitle}
        </h2>
        <p className="mt-3 text-ink-2 text-pretty">{l.supportBody}</p>
        <div className="mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
          <a
            href={`${REPO_URL}/issues`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-go px-6 py-3 font-semibold text-go transition-colors hover:bg-go hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-go focus-visible:ring-offset-2"
          >
            {l.supportIssue}
          </a>
          <a
            href={`${REPO_URL}/blob/main/CONTRIBUTING.md`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-line px-6 py-3 font-semibold text-ink transition-colors hover:border-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-link focus-visible:ring-offset-2"
          >
            {l.supportContributing}
          </a>
        </div>
      </section>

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

/** One piece of a room: its picture (a real screenshot in a frame, or an icon), its name, what it does. */
function Part({ title, body, children }: { title: string; body: string; children: React.ReactNode }) {
  return (
    <li className="flex flex-col overflow-hidden rounded-2xl border border-line bg-sheet">
      <div className="flex aspect-[16/10] items-center justify-center bg-paper p-4 sm:p-6">{children}</div>
      <div className="border-t border-line p-5 sm:p-6">
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="mt-1.5 text-ink-2 text-pretty">{body}</p>
      </div>
    </li>
  );
}

/** Guide previews (title and summary), with the link to every guide. */
export function GuideTeasers({ lang, guides }: { lang: Lang; guides: GuideTeaser[] }) {
  const l = SITE_COPY[lang].landing;
  if (guides.length === 0) return null;
  return (
    <section aria-labelledby="guides">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="guides" className="text-2xl font-bold tracking-tight sm:text-3xl">
            {l.guidesTitle}
          </h2>
          <p className="mt-2 text-ink-2">{l.guidesLead}</p>
        </div>
        <Link href={`/${lang}/guides`} className="inline-flex items-center gap-1 font-medium text-link hover:underline">
          {l.guidesAll}
          <ChevronIcon direction="right" className="h-4 w-4" />
        </Link>
      </div>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {guides.map((g) => (
          <li key={g.slug}>
            <Link
              href={`/${lang}/guides/${g.slug}`}
              className="flex h-full flex-col rounded-2xl border border-line bg-sheet p-5 transition-colors hover:border-link focus:outline-none focus-visible:ring-2 focus-visible:ring-link"
            >
              <span className="font-semibold text-ink text-pretty">{g.title}</span>
              <span className="mt-2 line-clamp-3 text-sm text-ink-2">{g.description}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
