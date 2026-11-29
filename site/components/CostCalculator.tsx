"use client";

import { useId, useState } from "react";
import { COST_COPY, count, gap, percent, total } from "@/lib/cost";
import { DEFAULTS, LIMITS, clamp, costs, type Line } from "@/lib/cost/data";
import type { Lang } from "@/lib/site-meta";

// The two parts of a bar: what is bought once, and what is paid every year.
// Checked together against the white sheet (contrast, and apart for readers
// who do not see color the usual way); the legend and the table name them too.
const HARDWARE = "#1b52e5";
const FEES = "#d97706";

/**
 * What the rooms cost: two numbers to change, a bar for each system, and the
 * same figures as a table. The table is the chart for a screen reader, and
 * for anyone who wants the exact amounts.
 */
export default function CostCalculator({ lang }: { lang: Lang }) {
  const t = COST_COPY[lang].calc;
  const [rooms, setRooms] = useState<number>(DEFAULTS.rooms);
  const [years, setYears] = useState<number>(DEFAULTS.years);
  const [croom, setCroom] = useState<"full" | "small">(DEFAULTS.croom);
  const id = useId();

  const lines = costs(rooms, years, croom);
  const own = lines[0];
  const known = lines.filter((l) => l.total !== null);
  // The widest bar is the costliest known total, or a "from" figure if that is larger.
  const scale = Math.max(...lines.map((l) => l.total ?? l.hardware));
  const dearest = known.reduce((a, b) => (b.total! > a.total! ? b : a));
  const usd = (n: number) => total(n, lang);
  // The sentence is written for the numbers the page opens with. Any other pair is said as two labels with their numbers: a sentence
  // with a number in it takes a different form of "room" and "year" for one, two, a few or many, in a way each language has its own.
  const opening = rooms === DEFAULTS.rooms && years === DEFAULTS.years;
  const title = opening ? t.chartTitle(count(rooms, lang), count(years, lang)) : `${t.rooms}: ${count(rooms, lang)} · ${t.years}: ${count(years, lang)}`;
  const width = (n: number) => `${Math.max(0.5, (n / scale) * 100)}%`;

  // A system whose fee is not published has no total: its bar is the hardware, and a dashed end for what is not known.
  const value = (l: Line) => (l.total === null ? t.from(usd(l.hardware)) : usd(l.total));
  const against = (l: Line) => {
    if (l.id === "croom") return "";
    if (l.total === null) return t.notPublished;
    const more = gap(l.total, own.total!);
    return more >= 0 ? t.dearer(usd(more), percent(more / l.total, lang)) : t.cheaper(usd(-more));
  };

  const field = "mt-1.5 w-full rounded-xl border border-line bg-sheet px-3 py-2.5 text-lg font-semibold tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-link";
  const number = (label: string, name: "rooms" | "years", current: number, set: (n: number) => void) => (
    <label className="block">
      <span className="text-sm font-medium text-ink-2">{label}</span>
      <input
        type="number" inputMode="numeric" name={name} min={LIMITS[name].min} max={LIMITS[name].max} value={current}
        onChange={(e) => set(clamp(Number(e.target.value), LIMITS[name]))} className={field}
      />
    </label>
  );

  return (
    <div className="rounded-2xl border border-line bg-sheet p-5 sm:p-7">
      <div className="grid gap-4 sm:grid-cols-[1fr_1fr_2fr]">
        {number(t.rooms, "rooms", rooms, setRooms)}
        {number(t.years, "years", years, setYears)}
        <label className="block">
          <span className="text-sm font-medium text-ink-2">{t.croomRoom}</span>
          <select name="croom" value={croom} onChange={(e) => setCroom(e.target.value === "small" ? "small" : "full")} className={`${field} text-base font-medium`}>
            <option value="full">{t.full}</option>
            <option value="small">{t.small}</option>
          </select>
        </label>
      </div>

      <p className="mt-6 text-pretty text-xl font-semibold" aria-live="polite" data-cost="headline">
        {dearest.id === "croom" ? "" : t.headline(usd(gap(dearest.total!, own.total!)), dearest.name)}
      </p>

      <figure className="mt-6" aria-labelledby={`${id}-title`}>
        <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <span id={`${id}-title`} className="font-semibold">{title}</span>
          <span className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-2">
            {[[HARDWARE, t.legendHardware], [FEES, t.legendFees]].map(([color, label]) => (
              <span key={label} className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-[3px]" style={{ background: color }} aria-hidden />
                {label}
              </span>
            ))}
          </span>
        </figcaption>
        <ul className="mt-4 flex flex-col gap-3.5" aria-hidden>
          {lines.map((l) => (
            <li key={l.id} className="group" data-cost-bar={l.id} title={`${l.name}: ${t.colHardware} ${usd(l.hardware)}, ${t.colFees} ${l.fees === null ? t.notPublished : usd(l.fees)}`}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className={l.id === "croom" ? "font-bold" : "font-medium"}><bdi>{l.name}</bdi></span>
                <span className="shrink-0 font-semibold tabular-nums">{value(l)}</span>
              </div>
              <div className="mt-1.5 flex h-4 gap-0.5">
                <span className="h-full rounded-s-[4px] transition-[width] duration-300 last:rounded-e-[4px] group-hover:opacity-85" style={{ width: width(l.hardware), background: HARDWARE }} />
                {l.fees !== null && l.fees > 0 && (
                  <span className="h-full rounded-e-[4px] transition-[width] duration-300 group-hover:opacity-85" style={{ width: width(l.fees), background: FEES }} />
                )}
                {l.fees === null && (
                  <span className="h-full w-10 rounded-e-[4px] border-2 border-dashed" style={{ borderColor: FEES }} />
                )}
              </div>
            </li>
          ))}
        </ul>
      </figure>

      <div className="mt-7 overflow-x-auto">
        <table className="w-full min-w-[34rem] border-collapse text-start text-sm" data-cost="table">
          <caption className="sr-only">{title}</caption>
          <thead>
            <tr className="border-b border-line text-ink-2">
              {[t.colSystem, t.colHardware, t.colFees, t.colTotal, t.colVsCroom].map((h, i) => (
                <th key={h} scope="col" className={`px-2 py-2 font-medium ${i === 0 || i === 4 ? "text-start" : "text-end"}`}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lines.map((l) => (
              <tr key={l.id} className="border-b border-line/70 align-top">
                <th scope="row" className={`px-2 py-2.5 text-start ${l.id === "croom" ? "font-bold" : "font-medium"}`}><bdi>{l.name}</bdi></th>
                <td className="px-2 py-2.5 text-end tabular-nums">{l.from ? t.from(usd(l.hardware)) : usd(l.hardware)}</td>
                <td className="px-2 py-2.5 text-end tabular-nums">{l.fees === null ? t.notPublished : usd(l.fees)}</td>
                <td className="px-2 py-2.5 text-end font-semibold tabular-nums">{l.total === null ? t.notPublished : usd(l.total)}</td>
                <td className="px-2 py-2.5 text-start text-ink-2">{against(l)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
