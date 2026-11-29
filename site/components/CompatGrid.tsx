import Mark, { MARK_TINT } from "@/components/Mark";
import { AlertIcon } from "@/components/icons";
import type { SiteCopy } from "@/lib/site-copy";
import { WORKS, WORKS_STATUSES } from "@/lib/works";

/**
 * "What works today, and what does not" as a grid: meetings, calendars, room
 * computers and TVs, each row with its mark. Under it, what the four marks
 * mean, the one thing to know about the network, and how far the project
 * itself has verified any of it.
 */
export default function CompatGrid({ copy }: { copy: SiteCopy }) {
  const w = copy.landing.works;
  const m = copy.marks;
  return (
    <>
      {/* Two columns that fill one after the other: meetings and calendars, then computers and TVs. One column on a phone, in that order. */}
      <div className="md:columns-2 md:gap-6">
        {w.groups.map((group, g) => (
          <section key={group.title} className="mb-4 break-inside-avoid overflow-hidden rounded-2xl border border-line bg-sheet md:mb-6">
            <h3 className="bg-ink/5 px-4 py-3 font-semibold sm:px-5">{group.title}</h3>
            <ul>
              {group.rows.map((row, i) => {
                const status = WORKS[g]?.[i] ?? "notYet";
                return (
                  <li key={row.name} className={`border-t border-line px-4 py-3 sm:px-5 ${MARK_TINT[status]}`}>
                    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
                      <span className="font-medium">{row.name}</span>
                      <Mark kind={status} label={m[status]} />
                    </div>
                    {"note" in row && row.note && <p className="mt-1 text-sm text-ink-2 text-pretty">{row.note}</p>}
                  </li>
                );
              })}
            </ul>
            {g === 3 && <p className="border-t border-line px-4 py-3 text-sm text-ink-2 text-pretty sm:px-5">{w.tvNote}</p>}
          </section>
        ))}
      </div>

      <dl aria-label={m.legendTitle} className="mt-4 grid gap-x-8 gap-y-3 rounded-2xl border border-line bg-sheet px-4 py-4 text-sm sm:grid-cols-2 sm:px-5">
        {WORKS_STATUSES.map((status) => (
          <div key={status}>
            <dt>
              <Mark kind={status} label={m[status]} />
            </dt>
            <dd className="mt-0.5 text-ink-2 text-pretty">{m.legend[status]}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-4 flex gap-3 rounded-2xl border border-amber-600/40 bg-amber-500/10 px-4 py-4 text-amber-900 sm:px-5">
        <AlertIcon className="mt-0.5 h-5 w-5 shrink-0" />
        <span className="text-pretty">{w.network}</span>
      </p>
      <p className="mx-auto mt-5 max-w-3xl text-center text-ink-2 text-pretty">{w.closing}</p>
    </>
  );
}
