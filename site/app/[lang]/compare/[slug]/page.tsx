import type { Metadata } from "next";
import Link from "next/link";
import ContentPage from "@/components/ContentPage";
import Mark from "@/components/Mark";
import Prose from "@/components/Prose";
import { CheckIcon, ChevronIcon } from "@/components/icons";
import { BRAND } from "@/lib/brand";
import {
  compareIndexPath,
  comparePath,
  comparisonAlternates,
  COMPARISONS,
  findComparison,
  relatedComparisons,
  type CompareRow,
} from "@/lib/compare";
import { COMPARE_MARKS, type CompareMark } from "@/lib/compare/marks";
import { setupGuidePath } from "@/lib/guides";
import { longDate } from "@/lib/page-metadata";
import { COST_COPY, figures } from "@/lib/cost";
import { SITE_COPY } from "@/lib/site-copy";
import { displayTitle } from "@/lib/typography";
import { LANG_CODES, SITE_META, SITE_URL, type Lang, ogImage, pageTitle } from "@/lib/site-meta";

// Static export: only the comparisons declared in lib/compare exist.
export const dynamicParams = false;

export function generateStaticParams() {
  return LANG_CODES.flatMap((lang) => COMPARISONS[lang].map((c) => ({ lang, slug: c.slug })));
}

type Props = { params: Promise<{ lang: Lang; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const c = findComparison(lang, slug)!;
  const path = comparePath(lang, slug);
  return {
    title: pageTitle(c.metaTitle),
    description: c.description,
    alternates: { canonical: path, languages: comparisonAlternates(lang, c) },
    openGraph: {
      images: [ogImage(lang)],
      type: "article",
      siteName: BRAND,
      locale: SITE_META[lang].ogLocale,
      url: `${SITE_URL}${path}`,
      title: c.title,
      description: c.description,
      modifiedTime: c.updated,
    },
  };
}

/**
 * A table cell: its mark first, where the row answers yes or no (lib/compare/marks.ts), then the words.
 * On a phone, each row becomes a card with two labeled columns.
 */
function Cell({
  label,
  text,
  mark,
  markLabel,
  wins,
  winLabel,
}: {
  label: string;
  text: string;
  mark?: CompareMark;
  markLabel?: string;
  wins: boolean;
  winLabel: string;
}) {
  return (
    <td className={`block px-4 py-3 align-top sm:table-cell ${wins ? "bg-green-700/5" : ""}`}>
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-2 sm:hidden">{label}</span>
      {mark && markLabel && (
        <span className="mb-1 block">
          <Mark kind={mark} label={markLabel} />
        </span>
      )}
      <span className="text-pretty">{text}</span>
      {wins && (
        <span className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-green-800">
          <CheckIcon className="h-3.5 w-3.5 shrink-0" />
          {winLabel}
        </span>
      )}
    </td>
  );
}

/**
 * The lines of the cost page's fees (lib/cost/<lang>.ts, parts.fees) that are about each system: Zoom Rooms, Teams Rooms Pro and
 * Basic, Google Meet hardware. A system whose vendor publishes no fee has none; Croom's own line (the last) closes every list.
 */
const COST_LINES: Record<string, number[]> = { "zoom-rooms": [0], "teams-rooms": [1, 2], "google-meet-hardware": [3] };

export default async function ComparePage({ params }: Props) {
  const { lang, slug } = await params;
  const c = findComparison(lang, slug)!;
  const copy = SITE_COPY[lang];
  const ui = copy.compareUi;
  const g = copy.guidesUi;
  const related = relatedComparisons(lang, c);
  const cost = COST_COPY[lang];
  const fees = cost.parts.fees(figures(lang));
  const links = Object.fromEntries(
    LANG_CODES.map((l) => [l, comparisonAlternates(lang, c)[l] ?? compareIndexPath(l)])
  ) as Record<Lang, string>;

  return (
    <ContentPage lang={lang} current="compare" links={links}>
      <nav aria-label={copy.ui.breadcrumb} className="text-sm text-ink-2">
        <Link href={compareIndexPath(lang)} className="inline-flex items-center gap-1 hover:text-ink">
          <ChevronIcon direction="left" className="h-3.5 w-3.5" />
          {ui.allComparisons}
        </Link>
      </nav>

      <article className="mt-4">
        <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">{displayTitle(lang, c.title)}</h1>
        <p className="mt-2 text-sm text-ink-2">{g.updated(longDate(c.updated, lang))}</p>
        <p className="mt-5 text-pretty text-xl text-ink-2">
          <Prose text={c.intro} />
        </p>

        <section aria-labelledby="verdict" className="mt-8 rounded-2xl border-2 border-link/25 bg-link/5 px-5 py-5 sm:px-6">
          <h2 id="verdict" className="text-sm font-semibold uppercase tracking-wide text-link">
            {ui.verdictTitle}
          </h2>
          <p className="mt-2 text-lg leading-relaxed text-pretty">
            <Prose text={c.verdict} />
          </p>
        </section>

        <section aria-labelledby="table" className="mt-12">
          <h2 id="table" className="text-2xl font-bold tracking-tight">
            {ui.tableTitle}
          </h2>
          <div className="mt-5 breakout overflow-hidden rounded-2xl border border-line bg-sheet">
            <table className="w-full border-collapse text-start text-base">
              <thead className="hidden bg-ink/5 text-sm sm:table-header-group">
                <tr>
                  <th scope="col" className="w-1/4 px-4 py-3 text-start font-semibold">
                    {ui.criterion}
                  </th>
                  <th scope="col" className="px-4 py-3 text-start font-semibold">
                    {BRAND}
                  </th>
                  <th scope="col" className="px-4 py-3 text-start font-semibold">
                    {c.competitorName}
                  </th>
                </tr>
              </thead>
              <tbody>
                {c.table.map((r: CompareRow, i) => {
                  const marks = COMPARE_MARKS[c.competitor]?.[i];
                  return (
                    <tr key={r.criterion} className="block border-t border-line first:border-t-0 sm:table-row sm:first:border-t">
                      <th scope="row" className="block bg-ink/5 px-4 py-2.5 text-start font-semibold sm:table-cell sm:bg-transparent sm:align-top">
                        {r.criterion}
                      </th>
                      <Cell
                        label={BRAND}
                        text={r.croom}
                        mark={marks?.[0]}
                        markLabel={marks ? copy.marks[marks[0]] : undefined}
                        wins={r.edge === "croom"}
                        winLabel={ui.edgeCroom}
                      />
                      <Cell
                        label={c.competitorName}
                        text={r.other}
                        mark={marks?.[1]}
                        markLabel={marks ? copy.marks[marks[1]] : undefined}
                        wins={r.edge === "other"}
                        winLabel={ui.edgeOther(c.competitorName)}
                      />
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="cost" className="mt-12 rounded-2xl border border-line bg-sheet p-5 sm:p-6" data-compare="cost">
          <h2 id="cost" className="text-lg font-bold">{cost.title}</h2>
          <ul className="mt-3 flex flex-col gap-2">
            {[...(COST_LINES[c.competitor] ?? []), 4].map((i) => (
              <li key={i} className="flex gap-2.5 text-pretty">
                <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ink-2" aria-hidden />
                <span>{fees[i]}</span>
              </li>
            ))}
          </ul>
          <Link href={`/${lang}/cost`} className="mt-4 inline-flex items-center gap-1 font-medium text-link underline underline-offset-2 hover:no-underline">
            {cost.home.link}
            <ChevronIcon direction="right" className="h-3.5 w-3.5" />
          </Link>
        </section>

        <section className="mt-12 breakout grid gap-4 sm:grid-cols-2">
          {[
            { title: ui.chooseOther(c.competitorName), items: c.chooseOther, tone: "border-line bg-sheet" },
            { title: ui.chooseCroom, items: c.chooseCroom, tone: "border-go/30 bg-go/5" },
          ].map((box) => (
            <div key={box.title} className={`rounded-2xl border p-5 ${box.tone}`}>
              <h2 className="text-lg font-bold text-balance">{box.title}</h2>
              <ul className="mt-3 flex flex-col gap-2">
                {box.items.map((it) => (
                  <li key={it} className="flex gap-2.5 text-pretty">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ink-2" aria-hidden />
                    <span>{it}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <aside className="mt-12 flex flex-col items-start gap-3 rounded-2xl bg-ink p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <p className="text-pretty text-white/85">{g.ctaNote}</p>
          <Link
            href={setupGuidePath(lang)}
            className="inline-flex max-w-full shrink-0 items-center gap-2 rounded-xl bg-go px-6 py-3 font-semibold text-white transition-colors hover:bg-go-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:whitespace-nowrap"
          >
            {copy.landing.cta}
            <ChevronIcon direction="right" className="h-4 w-4 shrink-0" />
          </Link>
        </aside>

        <section aria-labelledby="faq" className="mt-14">
          <h2 id="faq" className="text-2xl font-bold tracking-tight">
            {g.faqTitle}
          </h2>
          <dl className="mt-6 flex flex-col gap-6">
            {c.faq.map((f) => (
              <div key={f.q}>
                <dt className="text-lg font-semibold text-pretty">{f.q}</dt>
                <dd className="mt-1.5 text-lg leading-relaxed text-ink-2 text-pretty">
                  <Prose text={f.a} />
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="sources" className="mt-14 border-t border-line pt-8 text-sm text-ink-2">
          <h2 id="sources" className="text-base font-bold text-ink">
            {ui.sourcesTitle}
          </h2>
          <ul className="mt-3 flex flex-col gap-1.5">
            {c.sources.map((s) => (
              <li key={s.url} className="break-words">
                {/* nofollow: a source, not a recommendation. */}
                <a href={s.url} target="_blank" rel="nofollow noopener noreferrer" className="text-link underline underline-offset-2 hover:no-underline">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-pretty">{ui.checked(longDate(c.checked, lang))}</p>
          <p className="mt-2 text-pretty">{ui.disclosure}</p>
        </section>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related" className="mt-16 border-t border-line pt-10">
          <h2 id="related" className="text-xl font-bold tracking-tight">
            {ui.related}
          </h2>
          <ul className="mt-5 grid gap-3">
            {related.map((r) => (
              <li key={r.slug}>
                <Link
                  href={comparePath(lang, r.slug)}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-sheet px-5 py-4 transition-colors hover:border-link"
                >
                  <span className="font-medium text-pretty">{r.title}</span>
                  <ChevronIcon direction="right" className="h-4 w-4 shrink-0 text-ink-2" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </ContentPage>
  );
}
