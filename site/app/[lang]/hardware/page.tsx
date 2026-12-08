import type { Metadata } from "next";
import Link from "next/link";
import ContentPage from "@/components/ContentPage";
import Needs from "@/components/Needs";
import TvGrid from "@/components/TvGrid";
import { ChevronIcon } from "@/components/icons";
import { setupGuidePath } from "@/lib/guides";
import { pageMetadata } from "@/lib/page-metadata";
import { COST_COPY } from "@/lib/cost";
import { SITE_COPY } from "@/lib/site-copy";
import { HARDWARE_META, LANG_CODES, type Lang } from "@/lib/site-meta";

export const dynamicParams = false;

export function generateStaticParams() {
  return LANG_CODES.map((lang) => ({ lang }));
}

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return pageMetadata(lang, "/hardware", HARDWARE_META[lang]);
}

export default async function HardwarePage({ params }: Props) {
  const { lang } = await params;
  const c = SITE_COPY[lang];
  const h = c.hardware;
  const links = Object.fromEntries(LANG_CODES.map((l) => [l, `/${l}/hardware`])) as Record<Lang, string>;
  return (
    <ContentPage lang={lang} current="hardware" links={links}>
      <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">{h.title}</h1>
      <p className="mt-5 text-pretty text-xl text-ink-2">{h.lead}</p>

      <section aria-labelledby="need" className="mt-10">
        <h2 id="need" className="text-2xl font-bold tracking-tight">
          {h.needTitle}
        </h2>
        <div className="mt-5 breakout">
          <Needs copy={c} />
        </div>
      </section>

      <section aria-labelledby="reference" className="mt-12">
        <h2 id="reference" className="text-2xl font-bold tracking-tight">
          {h.tableTitle}
        </h2>
        <p className="mt-3 text-lg leading-relaxed text-pretty">{h.tableLead}</p>
        {/* On a phone, each row becomes a card with two labeled blocks. */}
        <div className="mt-5 breakout overflow-hidden rounded-2xl border border-line bg-sheet">
          <table className="w-full border-collapse text-start text-base">
            <thead className="hidden bg-ink/5 text-sm sm:table-header-group">
              <tr>
                <th scope="col" className="w-1/4 px-4 py-3 text-start font-semibold">
                  {h.colPart}
                </th>
                <th scope="col" className="px-4 py-3 text-start font-semibold">
                  {h.colReference}
                </th>
                <th scope="col" className="px-4 py-3 text-start font-semibold">
                  {h.colOther}
                </th>
              </tr>
            </thead>
            <tbody>
              {h.rows.map((r) => (
                <tr key={r.part} className="block border-t border-line first:border-t-0 sm:table-row sm:first:border-t">
                  <th scope="row" className="block bg-ink/5 px-4 py-2.5 text-start font-semibold sm:table-cell sm:bg-transparent sm:align-top">
                    {r.part}
                  </th>
                  <td className="block px-4 py-3 align-top sm:table-cell">
                    <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-2 sm:hidden">{h.colReference}</span>
                    <span className="text-pretty">{r.reference}</span>
                  </td>
                  <td className="block px-4 py-3 align-top text-ink-2 sm:table-cell">
                    <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-2 sm:hidden">{h.colOther}</span>
                    <span className="text-pretty">{r.other}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="tvs" className="mt-12">
        <h2 id="tvs" className="text-2xl font-bold tracking-tight">
          {h.tvTitle}
        </h2>
        <p className="mt-3 text-lg leading-relaxed text-pretty">{h.tvLead}</p>
        <div className="mt-5">
          <TvGrid copy={c} />
        </div>
      </section>

      <section aria-labelledby="cost" className="mt-12">
        <h2 id="cost" className="text-2xl font-bold tracking-tight">
          {h.costTitle}
        </h2>
        {h.costParas.map((t) => (
          <p key={t} className="mt-3 text-lg leading-relaxed text-pretty">
            {t}
          </p>
        ))}
        <Link href={`/${lang}/cost`} className="mt-4 inline-flex items-center gap-1 font-medium text-link underline underline-offset-2 hover:no-underline">
          {COST_COPY[lang].title}
          <ChevronIcon direction="right" className="h-3.5 w-3.5" />
        </Link>
      </section>

      <div className="mt-12 flex border-t border-line pt-8">
        <Link
          href={setupGuidePath(lang)}
          className="inline-flex items-center gap-2 rounded-xl bg-go px-6 py-3 font-semibold text-white transition-colors hover:bg-go-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-go focus-visible:ring-offset-2"
        >
          {c.landing.cta}
          <ChevronIcon direction="right" className="h-4 w-4" />
        </Link>
      </div>
    </ContentPage>
  );
}
