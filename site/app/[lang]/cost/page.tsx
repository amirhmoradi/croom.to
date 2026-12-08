import type { Metadata } from "next";
import Link from "next/link";
import ContentPage from "@/components/ContentPage";
import CostCalculator from "@/components/CostCalculator";
import Prose from "@/components/Prose";
import { ChevronIcon } from "@/components/icons";
import { compareIndexPath } from "@/lib/compare";
import { COST_COPY, figures, money } from "@/lib/cost";
import { BAR_KIT, CHECKED, CROOM_PARTS, SOURCES, sum, type Part, type PartGroup } from "@/lib/cost/data";
import { setupGuidePath } from "@/lib/guides";
import { longDate, pageMetadata } from "@/lib/page-metadata";
import { SITE_COPY } from "@/lib/site-copy";
import { LANG_CODES, pageTitle, type Lang } from "@/lib/site-meta";

export const dynamicParams = false;

export function generateStaticParams() {
  return LANG_CODES.map((lang) => ({ lang }));
}

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const m = COST_COPY[lang].meta;
  return pageMetadata(lang, "/cost", { title: pageTitle(m.title), description: m.description }, "article");
}

/** A list of parts with what each cost, and their sum. The parts keep their makers' names. */
function Parts({ lang, title, parts }: { lang: Lang; title: string; parts: Part[] }) {
  const t = COST_COPY[lang].parts;
  // What each part is for, in the words of the home page's picture of a room.
  const room = SITE_COPY[lang].landing.room;
  const groups: Record<PartGroup, string> = { computer: room.computer.title, camera: room.camera.title, table: room.table.title };
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-sheet">
      <table className="w-full border-collapse text-start text-base">
        <caption className="bg-ink/5 px-4 py-3 text-start font-semibold">{title}</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">{t.colPart}</th>
            <th scope="col">{t.colPrice}</th>
          </tr>
        </thead>
        <tbody>
          {parts.map((p, i) => (
            <tr key={p.id} className="border-t border-line">
              <th scope="row" className="px-4 py-2.5 text-start font-normal">
                {p.group !== parts[i - 1]?.group && <span className="block text-xs font-semibold uppercase tracking-wide text-ink-2">{groups[p.group]}</span>}
                <bdi>{p.name}</bdi>
              </th>
              <td className="px-4 py-2.5 text-end align-bottom tabular-nums">
                <a href={SOURCES[p.source].url} target="_blank" rel="nofollow noopener noreferrer" className="underline decoration-line underline-offset-2 hover:decoration-ink">
                  {money(p.usd, lang)}
                </a>
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-line">
            <th scope="row" className="px-4 py-3 text-start font-semibold">{t.sum}</th>
            <td className="px-4 py-3 text-end font-bold tabular-nums">{money(sum(parts), lang)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

export default async function CostPage({ params }: Props) {
  const { lang } = await params;
  const site = SITE_COPY[lang];
  const c = COST_COPY[lang];
  const f = figures(lang);
  const h2 = "text-2xl font-bold tracking-tight text-balance";
  const links = Object.fromEntries(LANG_CODES.map((l) => [l, `/${l}/cost`])) as Record<Lang, string>;
  return (
    <ContentPage lang={lang} current="cost" links={links}>
      <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">{c.title}</h1>
      <p className="mt-5 text-pretty text-xl text-ink-2">{c.lead}</p>

      <section aria-labelledby="calculator" className="mt-10">
        <h2 id="calculator" className={h2}>{c.calc.title}</h2>
        <p className="mt-2 text-lg text-ink-2 text-pretty">{c.calc.lead}</p>
        <div className="mt-5 breakout">
          <CostCalculator lang={lang} />
        </div>
        <ul className="mt-4 flex flex-col gap-1.5 text-sm text-ink-2">
          {[c.calc.listNote, c.calc.basicNote(f.basicRooms), c.calc.googleNote(f.googleKit)].map((note) => (
            <li key={note} className="flex gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink-2" aria-hidden />
              <span className="text-pretty">{note}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="parts" className="mt-14">
        <h2 id="parts" className={h2}>{c.parts.title}</h2>
        <p className="mt-2 text-lg text-ink-2 text-pretty">{c.parts.lead}</p>
        <div className="mt-5 breakout flex flex-col gap-5">
          <Parts lang={lang} title={c.parts.full} parts={CROOM_PARTS.full} />
          <Parts lang={lang} title={c.parts.small} parts={CROOM_PARTS.small} />
          <Parts lang={lang} title={c.parts.licensed} parts={BAR_KIT} />
        </div>
        <p className="mt-4 text-pretty text-ink-2">{c.parts.notBuilt}</p>
        <h3 className="mt-8 text-xl font-bold tracking-tight">{c.parts.feesTitle}</h3>
        <ul className="mt-3 flex flex-col gap-2 text-lg">
          {c.parts.fees(f).map((fee) => (
            <li key={fee} className="flex gap-3">
              <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-ink" aria-hidden />
              <span className="text-pretty">{fee}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="left-out" className="mt-14">
        <h2 id="left-out" className={h2}>{c.leftOut.title}</h2>
        <ul className="mt-4 flex flex-col gap-3 text-lg">
          {c.leftOut.items.map((item) => (
            <li key={item} className="flex gap-3">
              <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-ink" aria-hidden />
              <span className="leading-relaxed text-pretty"><Prose text={item} /></span>
            </li>
          ))}
        </ul>
        <Link href={compareIndexPath(lang)} className="mt-4 inline-flex items-center gap-1 font-medium text-link underline underline-offset-2 hover:no-underline">
          {site.compareUi.allComparisons}
          <ChevronIcon direction="right" className="h-3.5 w-3.5" />
        </Link>
      </section>

      <section aria-labelledby="switch" className="mt-14 rounded-2xl border-2 border-link/25 bg-link/5 px-5 py-6 sm:px-7">
        <h2 id="switch" className={h2}>{c.switch.title}</h2>
        {c.switch.paras.map((para) => (
          <p key={para} className="mt-3 text-lg leading-relaxed text-pretty">{para}</p>
        ))}
        <Link href={`/${lang}/sovereignty`} className="mt-4 inline-flex items-center gap-1 font-semibold text-link underline underline-offset-2 hover:no-underline">
          {c.switch.link}
          <ChevronIcon direction="right" className="h-3.5 w-3.5" />
        </Link>
      </section>

      <section aria-labelledby="faq" className="mt-14">
        <h2 id="faq" className={h2}>{site.guidesUi.faqTitle}</h2>
        <dl className="mt-6 flex flex-col gap-6">
          {c.faq(f).map((item) => (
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
        <ul className="mt-3 flex flex-col gap-1">
          {Object.values(SOURCES).map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2 hover:text-ink"><bdi>{s.label}</bdi></a>
            </li>
          ))}
        </ul>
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
