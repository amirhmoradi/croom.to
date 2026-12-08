import Mark, { MARK_TINT } from "@/components/Mark";
import type { SiteCopy } from "@/lib/site-copy";
import { TV_BRANDS, type TvCell } from "@/lib/tv-brands";

/**
 * The six kinds of TV the table can control, and what it can do with each: a
 * table with a mark in every cell. On a phone each TV becomes a card, each
 * mark beside the name of its column. Brand names are the makers' own and
 * stay left to right.
 */
export default function TvGrid({ copy }: { copy: SiteCopy }) {
  const t = copy.tvGrid;
  const m = copy.marks;
  const cols = [
    { key: "on", label: t.colOn },
    { key: "input", label: t.colInput },
    { key: "volume", label: t.colVolume },
    { key: "pointer", label: t.colPointer },
  ] as const;
  const head = "px-3 py-3 text-start font-semibold";
  const cell = (key: string, label: string, kind: TvCell | "standIn") => (
    <td key={key} className={`flex items-start justify-between gap-4 px-4 py-1.5 sm:table-cell sm:px-3 sm:py-3 sm:align-top ${MARK_TINT[kind]} max-sm:bg-transparent`}>
      <span className="text-sm text-ink-2 sm:hidden">{label}</span>
      <Mark kind={kind} label={m[kind]} />
    </td>
  );
  return (
    <div className="breakout">
      <div className="overflow-hidden rounded-2xl border border-line bg-sheet">
        <table className="w-full border-collapse text-start text-base">
          <caption className="sr-only">{t.caption}</caption>
          <thead className="hidden bg-ink/5 text-sm sm:table-header-group">
            <tr>
              <th scope="col" className={head}>
                {t.colTv}
              </th>
              {cols.map((c) => (
                <th key={c.key} scope="col" className={head}>
                  {c.label}
                </th>
              ))}
              <th scope="col" className={head}>
                {t.colTested}
              </th>
            </tr>
          </thead>
          <tbody>
            {TV_BRANDS.map((tv) => (
              <tr key={tv.id} className="block border-t border-line pb-2 first:border-t-0 sm:table-row sm:pb-0 sm:first:border-t">
                <th scope="row" className="block bg-ink/5 px-4 py-2.5 text-start font-semibold sm:table-cell sm:bg-transparent sm:px-3 sm:py-3 sm:align-top max-sm:mb-1.5">
                  <bdi>{tv.name}</bdi>
                </th>
                {cols.map((c) => cell(c.key, c.label, tv[c.key]))}
                {cell("tested", t.colTested, "standIn")}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="mt-3 flex flex-col gap-1.5 text-sm text-ink-2">
        {[t.samsungInput, t.tested].map((note, i) => (
          <li key={note} className="flex gap-2.5">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink-2" aria-hidden />
            <span className="text-pretty">
              {i === 0 && <bdi className="font-medium text-ink">{TV_BRANDS[1].name}: </bdi>}
              {note}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
