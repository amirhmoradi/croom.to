import type { ReactNode } from "react";
import DeviceFrame from "@/components/DeviceFrame";
import { CpuIcon, DashboardIcon, WebcamIcon } from "@/components/icons";
import { STATUS, TALKS_TO } from "@/lib/brand";
import type { SiteCopy } from "@/lib/site-copy";

/** One thing in the room: its picture (a real screenshot in a frame, or an icon), its name, what it does, how it is linked. */
function Node({ picture, title, body, tag }: { picture: ReactNode; title: string; body: string; tag: string }) {
  return (
    <li className="flex items-center gap-4 rounded-2xl border border-line bg-sheet p-4">
      <div className="flex w-24 shrink-0 items-center justify-center sm:w-28">{picture}</div>
      {/* A long word ("Tischbildschirm", "Bildschirmschoner") breaks rather than spill out of the card at 1024 px. */}
      <div className="min-w-0 hyphens-auto wrap-break-word">
        <h3 className="font-semibold">{title}</h3>
        <p className="mt-0.5 text-sm text-ink-2 text-pretty">{body}</p>
        <span className="mt-2 inline-block rounded-full border border-line bg-paper px-2 py-0.5 text-xs font-medium text-ink-2">{tag}</span>
      </div>
    </li>
  );
}

/** The link between two groups: a line with its name on it, upright on a phone and lying down beside the room computer on a wide screen. */
function Wire({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center lg:flex-row">
      <span className="h-5 w-0.5 bg-ink/25 lg:h-0.5 lg:w-5" aria-hidden />
      <span className="rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white">{label}</span>
      <span className="h-5 w-0.5 bg-ink/25 lg:h-0.5 lg:w-5" aria-hidden />
    </div>
  );
}

/**
 * What a room is made of, as a picture: the room computer in the middle, what
 * is plugged into it on one side (the TV over HDMI, the camera over USB), and
 * on the other the screens that reach it over the network, each optional.
 * Laid out with the page's direction, so it mirrors in Arabic and Persian;
 * on a phone the three groups stack, joined by the same two links. Every
 * relation is also in words (the tags, the links' names, the caption).
 */
export default function RoomDiagram({ copy }: { copy: SiteCopy }) {
  const r = copy.landing.room;
  const icon = (Icon: typeof CpuIcon) => (
    <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-ink text-white">
      <Icon className="h-8 w-8" />
    </span>
  );
  return (
    <figure>
      <div className="grid items-center gap-0 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,0.9fr)_auto_minmax(0,1fr)]">
        <ul className="flex flex-col gap-3">
          <Node picture={<DeviceFrame kind="tv" screen="tv" alt={r.tv.alt} className="w-full" />} title={r.tv.title} body={r.tv.body} tag="HDMI" />
          <Node picture={icon(WebcamIcon)} title={r.camera.title} body={r.camera.body} tag="USB" />
        </ul>
        <Wire label={r.wired} />
        <div className="rounded-3xl bg-ink p-6 text-center text-white">
          <CpuIcon className="mx-auto h-10 w-10 text-green-400" />
          <h3 className="mt-3 text-lg font-semibold">{r.computer.title}</h3>
          <p className="mt-1 text-sm text-white/80 text-pretty">{r.computer.body}</p>
          <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-white/60">{r.talksTo}</p>
          <ul className="mt-2 flex flex-wrap justify-center gap-1.5">
            {TALKS_TO.map((name) => (
              <li key={name} className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium">
                <bdi>{name}</bdi>
              </li>
            ))}
          </ul>
        </div>
        <Wire label={r.network} />
        <ul className="flex flex-col gap-3">
          <Node
            picture={<DeviceFrame kind="tablet" screen="meeting" alt={r.table.alt} className="w-full !rounded-xl !border-[5px]" />}
            title={r.table.title}
            body={r.table.body}
            tag={r.optional}
          />
          <Node
            picture={<DeviceFrame kind="panel" screen="sign" alt={r.sign.alt} led={STATUS.busy} className="w-full !rounded-lg !border-[5px]" />}
            title={r.sign.title}
            body={r.sign.body}
            tag={r.optional}
          />
          <Node picture={icon(DashboardIcon)} title={r.dashboard.title} body={r.dashboard.body} tag={r.optional} />
        </ul>
      </div>
      <figcaption className="mx-auto mt-5 max-w-2xl text-center text-sm text-ink-2 text-pretty">{r.caption}</figcaption>
    </figure>
  );
}
