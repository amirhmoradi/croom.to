import Link from "next/link";
import { ChevronIcon, CloudOffIcon, CodeIcon, ShieldIcon } from "@/components/icons";
import type { Lang } from "@/lib/site-meta";
import { SOVEREIGNTY_COPY } from "@/lib/sovereignty";

/** One per point, in the order of `home.points`: nothing to renew, no vendor cloud, no lock-in. */
const POINT_ICONS = [ShieldIcon, CloudOffIcon, CodeIcon];

/**
 * On the home page, high up: what stays in the owner's hands. Where Croom fits
 * best, three points, and, said beside them, the limits: no certification, no
 * audit, not tried on real hardware, and the call on Zoom, Google Meet or Teams
 * is not the owner's. It leads to the sovereignty page.
 */
export default function OwnIt({ lang }: { lang: Lang }) {
  const own = SOVEREIGNTY_COPY[lang].home;
  return (
    <section
      aria-labelledby="sovereignty"
      data-home="sovereignty"
      className="rounded-3xl border border-green-700/25 bg-green-700/5 px-6 py-10 sm:px-12 sm:py-14"
    >
      <div className="mx-auto grid max-w-wide gap-8 lg:grid-cols-2 lg:items-center lg:gap-12">
        <div>
          <h2 id="sovereignty" className="text-balance text-2xl font-bold tracking-tight sm:text-3xl">
            {own.title}
          </h2>
          <p className="mt-3 text-pretty text-lg text-ink-2">{own.lead}</p>
          <Link
            href={`/${lang}/sovereignty`}
            className="mt-6 inline-flex items-center gap-2 rounded-xl border-2 border-green-800 px-5 py-2.5 font-semibold text-green-800 transition-colors hover:bg-green-800 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-go focus-visible:ring-offset-2"
          >
            {own.link}
            <ChevronIcon direction="right" className="h-4 w-4 shrink-0" />
          </Link>
        </div>
        <div>
          <ul className="flex flex-col gap-3">
            {own.points.map((point, i) => {
              const Icon = POINT_ICONS[i] ?? ShieldIcon;
              return (
                <li key={point} className="flex gap-4 rounded-2xl border border-line bg-sheet p-5">
                  <Icon className="mt-0.5 h-6 w-6 shrink-0 text-green-800" />
                  <span className="text-pretty">{point}</span>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 text-pretty text-sm text-ink-2">{own.limit}</p>
        </div>
      </div>
    </section>
  );
}
