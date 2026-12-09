import Link from "next/link";
import { ChevronIcon } from "@/components/icons";
import { COST_COPY, count, gap, total } from "@/lib/cost";
import { DEFAULTS, costs } from "@/lib/cost/data";
import type { Lang } from "@/lib/site-meta";

/** The systems the home page's card draws: Croom, and the two whose license fee is published. */
const SHOWN = ["croom", "zoom-rooms", "teams-rooms-pro"];

/**
 * On the home page, what the rooms cost against the licensed ones: the
 * difference in words beside three bars, from the cost page's own figures.
 * It leads to the cost page.
 */
export default function Savings({ lang }: { lang: Lang }) {
  const cost = COST_COPY[lang];
  const lines = costs(DEFAULTS.rooms, DEFAULTS.years, DEFAULTS.croom).filter((l) => SHOWN.includes(l.id));
  const croom = lines[0];
  const dearest = lines.reduce((a, b) => (b.total! > a.total! ? b : a));
  const usd = (n: number) => total(n, lang);
  return (
    <section
      aria-labelledby="savings"
      data-home="savings"
      className="mx-auto grid w-full max-w-wide gap-6 rounded-3xl border border-line bg-sheet p-6 sm:p-8 lg:grid-cols-2 lg:items-center lg:gap-12"
    >
      <div>
        <h2 id="savings" className="text-2xl font-bold tracking-tight">{cost.home.title}</h2>
        <p className="mt-2 text-pretty text-lg">{cost.calc.headline(usd(gap(dearest.total!, croom.total!)), dearest.name)}</p>
        <Link
          href={`/${lang}/cost`}
          className="mt-5 inline-flex items-center gap-1 font-semibold text-link underline underline-offset-2 hover:no-underline"
        >
          {cost.home.link}
          <ChevronIcon direction="right" className="h-3.5 w-3.5" />
        </Link>
      </div>
      <div>
        <ul className="flex flex-col gap-3">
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
      </div>
    </section>
  );
}
