import type { GuideBlock } from "@/lib/guides";
import DeviceFrame from "@/components/DeviceFrame";
import Prose from "@/components/Prose";
import TvGrid from "@/components/TvGrid";
import type { SiteCopy } from "@/lib/site-copy";

/** Renders the blocks of a guide. Plain text: React escapes everything. The pictures take their words from the site's copy. */
export default function GuideBody({ blocks, copy }: { blocks: GuideBlock[]; copy: SiteCopy }) {
  return (
    <div className="flex flex-col gap-5 text-lg leading-relaxed text-ink">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "h2":
            return (
              <h2 key={i} className="mt-6 text-2xl font-bold tracking-tight text-balance">
                {b.text}
              </h2>
            );
          case "p":
            return (
              <p key={i} className="text-pretty">
                <Prose text={b.text} />
              </p>
            );
          case "steps":
            return (
              <ol key={i} className="flex flex-col gap-3">
                {b.items.map((item, j) => (
                  <li key={j} className="flex gap-3">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-go text-sm font-bold text-white">
                      {j + 1}
                    </span>
                    <span className="min-w-0 text-pretty"><Prose text={item} /></span>
                  </li>
                ))}
              </ol>
            );
          case "list":
            return (
              <ul key={i} className="flex flex-col gap-2 ps-1">
                {b.items.map((item, j) => (
                  <li key={j} className="flex gap-3">
                    <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-ink-2" aria-hidden />
                    <span className="min-w-0 text-pretty"><Prose text={item} /></span>
                  </li>
                ))}
              </ul>
            );
          case "tip":
            return (
              <p key={i} className="rounded-2xl border border-green-700/25 bg-green-700/5 px-5 py-4 text-base text-pretty text-green-900">
                <Prose text={b.text} />
              </p>
            );
          case "warning":
            return (
              <p key={i} className="rounded-2xl border border-amber-600/40 bg-amber-500/10 px-5 py-4 text-base text-pretty text-amber-900">
                <Prose text={b.text} />
              </p>
            );
          case "visual":
            if (b.name === "tv-brands") return <TvGrid key={i} copy={copy} />;
            return b.name === "first-run-tv" ? (
              <DeviceFrame key={i} kind="tv" screen="firstRun" alt={copy.landing.startTvAlt} className="mx-auto w-full max-w-xl" />
            ) : (
              <DeviceFrame key={i} kind="phone" screen="getStarted" alt={copy.landing.startPhoneAlt} className="mx-auto w-full max-w-[15rem]" />
            );
          case "code":
            // A command to type: monospace, and left to right in every
            // language (a command never mirrors). Long lines scroll inside
            // the block instead of widening the page.
            return (
              <pre
                key={i}
                dir="ltr"
                tabIndex={0}
                className="overflow-x-auto rounded-2xl bg-ink px-5 py-4 text-start font-mono text-sm leading-relaxed text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-link"
              >
                <code>{b.text}</code>
              </pre>
            );
        }
      })}
    </div>
  );
}
