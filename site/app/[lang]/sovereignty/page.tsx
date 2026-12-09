import type { Metadata } from "next";
import Link from "next/link";
import ContentPage from "@/components/ContentPage";
import { ChevronIcon, CodeIcon, CpuIcon, DashboardIcon, KeyIcon, ShieldIcon } from "@/components/icons";
import { setupGuidePath } from "@/lib/guides";
import { longDate, pageMetadata } from "@/lib/page-metadata";
import { SITE_COPY } from "@/lib/site-copy";
import { LANG_CODES, type Lang } from "@/lib/site-meta";
import { SOVEREIGNTY_COPY, dependRows, sovereigntyImage } from "@/lib/sovereignty";
import { CHECKED, SOURCES } from "@/lib/sovereignty/data";

export const dynamicParams = false;

export function generateStaticParams() {
  return LANG_CODES.map((lang) => ({ lang }));
}

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  // A share image of its own: a link to this page, posted on its own, says what the page is about.
  return pageMetadata(lang, "/sovereignty", SOVEREIGNTY_COPY[lang].meta, "article", sovereigntyImage(lang));
}

/** The five things that are the owner's, in the order of `own`. */
const OWN_ICONS = [CpuIcon, CodeIcon, DashboardIcon, KeyIcon, ShieldIcon];

export default async function SovereigntyPage({ params }: Props) {
  const { lang } = await params;
  const site = SITE_COPY[lang];
  const c = SOVEREIGNTY_COPY[lang];
  const rows = dependRows(lang);
  const ids = Object.keys(SOURCES);
  const h2 = "text-2xl font-bold tracking-tight text-balance";
  const more = "inline-flex items-center gap-1 font-medium text-link underline underline-offset-2 hover:no-underline";
  const links = Object.fromEntries(LANG_CODES.map((l) => [l, `/${l}/sovereignty`])) as Record<Lang, string>;
  return (
    <ContentPage lang={lang} current="sovereignty" links={links}>
      <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">{c.title}</h1>
      <p className="mt-5 text-pretty text-xl text-ink-2">{c.lead}</p>

      <section aria-labelledby="own" className="mt-10">
        <h2 id="own" className={h2}>{c.ownTitle}</h2>
        <ul className="mt-5 breakout grid gap-3 sm:grid-cols-2">
          {c.own.map((item, i) => {
            const Icon = OWN_ICONS[i] ?? ShieldIcon;
            return (
              <li key={item.title} className={`rounded-2xl border border-green-700/25 bg-green-700/5 p-5 ${i === c.own.length - 1 && c.own.length % 2 ? "sm:col-span-2" : ""}`}>
                <h3 className="flex items-center gap-2.5 font-semibold">
                  <Icon className="h-5 w-5 shrink-0 text-green-800" />
                  {item.title}
                </h3>
                <p className="mt-1.5 leading-relaxed text-pretty text-ink-2">{item.body}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="depend" className="mt-14">
        <h2 id="depend" className={h2}>{c.dependTitle}</h2>
        <p className="mt-2 text-lg text-ink-2 text-pretty">{c.dependLead}</p>
        <div className="mt-5 breakout overflow-hidden rounded-2xl border border-line bg-sheet">
          <table className="w-full border-collapse text-start text-base" data-sovereignty="depend">
            <thead className="hidden bg-ink/5 text-sm sm:table-header-group">
              <tr>
                <th scope="col" className="w-1/4 px-4 py-3 text-start font-semibold"><span className="sr-only">{site.compareUi.criterion}</span></th>
                <th scope="col" className="px-4 py-3 text-start font-semibold">{c.colCroom}</th>
                <th scope="col" className="px-4 py-3 text-start font-semibold">{c.colLicensed}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.criterion} className="block border-t border-line first:border-t-0 sm:table-row sm:first:border-t">
                  <th scope="row" className="block bg-ink/5 px-4 py-2.5 text-start font-semibold sm:table-cell sm:bg-transparent sm:align-top">{row.criterion}</th>
                  <td className="block bg-green-700/5 px-4 py-3 align-top sm:table-cell">
                    <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-2 sm:hidden">{c.colCroom}</span>
                    <span className="text-pretty">{row.croom}</span>
                  </td>
                  <td className="block px-4 py-3 align-top sm:table-cell">
                    <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-2 sm:hidden">{c.colLicensed}</span>
                    <span className="text-pretty">{row.licensed}</span>{" "}
                    <span className="whitespace-nowrap text-sm text-ink-2">
                      {row.sources.map((source) => (
                        <a key={source} href={`#source-${source}`} className="ms-0.5 underline underline-offset-2 hover:text-ink" aria-label={`${site.compareUi.sourcesTitle} ${ids.indexOf(source) + 1}`}>
                          [{ids.indexOf(source) + 1}]
                        </a>
                      ))}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Link href={`/${lang}/cost`} className={`mt-4 ${more}`}>
          {c.costLink}
          <ChevronIcon direction="right" className="h-3.5 w-3.5" />
        </Link>
      </section>

      <section aria-labelledby="others" className="mt-14">
        <h2 id="others" className={h2}>{c.othersTitle}</h2>
        <p className="mt-2 text-lg text-ink-2 text-pretty">{c.othersLead}</p>
        <ul className="mt-5 flex flex-col gap-3">
          {c.others.map((item) => (
            <li key={item.title} className="rounded-2xl border border-line bg-sheet p-5">
              <h3 className="font-semibold">{item.title}</h3>
              <p className="mt-1.5 leading-relaxed text-pretty text-ink-2">{item.body}</p>
            </li>
          ))}
        </ul>
        <Link href={`/${lang}/privacy`} className={`mt-4 ${more}`}>
          {c.privacyLink}
          <ChevronIcon direction="right" className="h-3.5 w-3.5" />
        </Link>
      </section>

      <section aria-labelledby="what-if" className="mt-14">
        <h2 id="what-if" className={h2}>{c.whatIfTitle}</h2>
        <dl className="mt-5 breakout grid gap-3 sm:grid-cols-2">
          {c.whatIf.map((item) => (
            <div key={item.q} className="rounded-2xl border border-link/30 bg-link/5 p-5">
              <dt className="font-semibold text-pretty">{item.q}</dt>
              <dd className="mt-1.5 leading-relaxed text-pretty text-ink-2">{item.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="confidential" className="mt-14">
        <h2 id="confidential" className={h2}>{c.fitTitle}</h2>
        <p className="mt-2 text-lg text-ink-2 text-pretty">{c.fitLead}</p>
        <ul className="mt-5 breakout grid gap-3 sm:grid-cols-2">
          {c.fit.map((item) => (
            <li key={item.title} className="rounded-2xl border border-line bg-sheet p-5">
              <h3 className="font-semibold">{item.title}</h3>
              <p className="mt-1.5 leading-relaxed text-pretty text-ink-2">{item.body}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4 leading-relaxed text-pretty text-ink-2">{c.fitLimits}</p>
      </section>

      <section aria-labelledby="faq" className="mt-14">
        <h2 id="faq" className={h2}>{site.guidesUi.faqTitle}</h2>
        <dl className="mt-6 flex flex-col gap-6">
          {c.faq.map((item) => (
            <div key={item.q}>
              <dt className="text-lg font-semibold text-pretty">{item.q}</dt>
              <dd className="mt-1.5 text-lg leading-relaxed text-ink-2 text-pretty">{item.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="sources" className="mt-14 border-t border-line pt-8 text-sm text-ink-2">
        <h2 id="sources" className="text-base font-semibold text-ink">{site.compareUi.sourcesTitle}</h2>
        <p className="mt-2 text-pretty">{site.compareUi.checked(longDate(CHECKED, lang))}</p>
        <ol className="mt-3 flex list-decimal flex-col gap-1 ps-5">
          {Object.entries(SOURCES).map(([id, s]) => (
            <li key={id} id={`source-${id}`}>
              <a href={s.url} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2 hover:text-ink"><bdi>{s.label}</bdi></a>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-pretty">{site.compareUi.disclosure}</p>
      </section>

      <div className="mt-12 flex justify-end">
        <Link
          href={setupGuidePath(lang)}
          className="inline-flex items-center gap-2 rounded-xl bg-go px-6 py-3 font-semibold text-white transition-colors hover:bg-go-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-go focus-visible:ring-offset-2"
        >
          {site.landing.cta}
          <ChevronIcon direction="right" className="h-4 w-4" />
        </Link>
      </div>
    </ContentPage>
  );
}
