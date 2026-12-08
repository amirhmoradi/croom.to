import { Fragment } from "react";
import Link from "next/link";
import DeviceFrame from "@/components/DeviceFrame";
import { ChevronIcon, CpuIcon, PhoneIcon, TvIcon, VideoIcon, WebcamIcon } from "@/components/icons";
import { INSTALL_COMMAND } from "@/lib/brand";
import type { SiteCopy } from "@/lib/site-copy";

const NEED_ICONS = [CpuIcon, TvIcon, WebcamIcon, PhoneIcon];

/**
 * One room in three steps, each with its picture: the command to type, the
 * TV's first-run screen, the room page on a phone (real screenshots, see
 * scripts/first_run_screens.py). Above them, the four things a room needs;
 * under them, what the first call needs and how far the quick start has been
 * tried.
 */
export default function QuickStart({ copy, more }: { copy: SiteCopy; more: string }) {
  const l = copy.landing;
  const pictures = [
    // A command never mirrors: left to right in every language. It wraps instead of scrolling,
    // after a slash where it can (a <wbr> adds nothing to what is copied).
    <figure key="command" className="w-full">
      <figcaption className="sr-only">{l.startCommandLabel}</figcaption>
      <pre
        dir="ltr"
        className="whitespace-pre-wrap rounded-xl bg-ink p-4 text-start font-mono text-[13px] leading-relaxed text-white [overflow-wrap:anywhere]"
      >
        <code>
          {INSTALL_COMMAND.split("\n").map((line) => (
            <span key={line} className="block">
              <span className="select-none text-green-400" aria-hidden>
                ${" "}
              </span>
              {line.split("/").map((part, j) => (
                <Fragment key={j}>
                  {j > 0 && (
                    <>
                      /<wbr />
                    </>
                  )}
                  {part}
                </Fragment>
              ))}
            </span>
          ))}
        </code>
      </pre>
    </figure>,
    <DeviceFrame key="tv" kind="tv" screen="firstRun" alt={l.startTvAlt} className="w-full" />,
    <DeviceFrame key="phone" kind="phone" screen="getStarted" alt={l.startPhoneAlt} crop="aspect-[9/10]" className="w-[58%] max-w-[13rem]" />,
  ];

  return (
    <section aria-labelledby="start">
      <div className="mx-auto max-w-reading text-center">
        <h2 id="start" className="text-balance text-2xl font-bold tracking-tight sm:text-3xl">
          {l.startTitle}
        </h2>
        <p className="mt-2 text-pretty text-ink-2 sm:text-lg">{l.startLead}</p>
      </div>

      <ul aria-label={l.needsLabel} className="mx-auto mt-6 grid max-w-wide grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
        {l.needs.map((need, i) => {
          const Icon = NEED_ICONS[i] ?? CpuIcon;
          return (
            <li key={need} className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-sheet px-3 py-4 text-center text-sm font-medium">
              <Icon className="h-7 w-7 text-go" />
              <span className="text-pretty">{need}</span>
            </li>
          );
        })}
      </ul>

      {/* On a wide screen the three cards share their two rows, so the pictures end and the words begin on one line. */}
      <ol className="mt-4 grid gap-4 lg:grid-cols-3 lg:grid-rows-[1fr_auto] lg:gap-x-6 lg:gap-y-0">
        {l.start.map((step, i) => (
          <li key={step.title} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-sheet lg:row-span-2 lg:grid lg:grid-rows-subgrid">
            <div className="flex min-h-44 flex-1 items-center justify-center bg-paper p-4 sm:p-6">{pictures[i]}</div>
            <div className="flex gap-3 border-t border-line p-5 sm:p-6">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-go text-base font-bold text-white">{i + 1}</span>
              <div>
                <h3 className="text-lg font-semibold">{step.title}</h3>
                <p className="mt-1 text-ink-2 text-pretty">{step.body}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-4 grid gap-4 lg:grid-cols-2 lg:gap-6">
        <div className="rounded-2xl border border-line bg-sheet p-5 sm:p-6">
          <h3 className="font-semibold">{l.firstCallTitle}</h3>
          <ul className="mt-3 flex flex-col gap-2">
            {l.firstCall.map((item) => (
              <li key={item} className="flex gap-2.5 text-ink-2">
                <VideoIcon className="mt-1 h-4 w-4 shrink-0 text-go" />
                <span className="text-pretty">{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-600/40 bg-amber-500/10 p-5 sm:p-6">
          <p className="text-pretty text-amber-900">{l.startNote}</p>
          <Link href={more} className="inline-flex items-center gap-1 self-start font-medium text-link underline underline-offset-2 hover:no-underline">
            {l.startMore}
            <ChevronIcon direction="right" className="h-4 w-4 shrink-0" />
          </Link>
        </div>
      </div>
    </section>
  );
}
