import Link from "next/link";
import { CheckIcon, ChevronIcon } from "@/components/icons";
import { COST_COPY, count, gap, total } from "@/lib/cost";
import { DEFAULTS, costs } from "@/lib/cost/data";
import type { Lang } from "@/lib/site-meta";
import { SOVEREIGNTY_COPY } from "@/lib/sovereignty";

/** The systems the home page's card draws: Croom, and the two whose license fee is published. */
const SHOWN = ["croom", "zoom-rooms", "teams-rooms-pro"];

/**
 * On the home page, two cards side by side: what the rooms cost against the
 * licensed ones (three bars, from the cost page's own figures), and what
 * stays in the owner's hands. Each leads to its page.
 */
export default function OwnIt({ lang }: { lang: Lang }) {
  const cost = COST_COPY[lang];
  const own = SOVEREIGNTY_COPY[lang];
  const lines = costs(DEFAULTS.rooms, DEFAULTS.years, DEFAULTS.croom).filter((l) => SHOWN.includes(l.id));
  const croom = lines[0];
  const dearest = lines.reduce((a, b) => (b.total! > a.total! ? b : a));
  const usd = (n: number) => total(n, lang);
  const more = "mt-5 inline-flex items-center gap-1 font-semibold text-link underline underline-offset-2 hover:no-underline";
  const card = "flex flex-col rounded-3xl border border-line bg-sheet p-6 sm:p-8";
  return (
    <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
      <section aria-labelledby="savings" className={card} data-home="savings">
        <h2 id="savings" className="text-2xl font-bold tracking-tight">{cost.home.title}</h2>
        <p className="mt-2 text-lg text-pretty">{cost.calc.headline(usd(gap(dearest.total!, croom.total!)), dearest.name)}</p>
        <ul className="mt-5 flex flex-col gap-3">
          {lines.map((l) => (
            <li key={l.id}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className={l.id === "croom" ? "font-bold" : "font-medium"}><bdi>{l.name}</bdi></span>
                <span className="shrink-0 font-semibold tabular-nums">{usd(l.total!)}</span>
              </div>
              <div className="mt-1.5 h-3.5">
                <div className={`h-full rounded-[4px] ${l.id === "croom" ? "bg-go" : "bg-ink-2/55"}`} style={{ width: `${(l.total! / dearest.total!) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-ink-2">{cost.home.caption(count(DEFAULTS.rooms, lang), count(DEFAULTS.years, lang))}</p>
        <Link href={`/${lang}/cost`} className={`${more} mt-auto pt-5`}>
          {cost.home.link}
          <ChevronIcon direction="right" className="h-3.5 w-3.5" />
        </Link>
      </section>

      <section aria-labelledby="sovereignty" className={card} data-home="sovereignty">
        <h2 id="sovereignty" className="text-2xl font-bold tracking-tight">{own.home.title}</h2>
        <ul className="mt-4 flex flex-col gap-3 text-lg">
          {own.home.points.map((point) => (
            <li key={point} className="flex gap-3">
              <CheckIcon className="mt-1.5 h-5 w-5 shrink-0 text-green-700" />
              <span className="text-pretty">{point}</span>
            </li>
          ))}
        </ul>
        <Link href={`/${lang}/sovereignty`} className={`${more} mt-auto pt-5`}>
          {own.home.link}
          <ChevronIcon direction="right" className="h-3.5 w-3.5" />
        </Link>
      </section>
    </div>
  );
}
