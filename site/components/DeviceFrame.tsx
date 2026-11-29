import type { ReactNode } from "react";

/** The six product screenshots (public/screens), with their pixel sizes to avoid layout shift. */
export const SCREENS = {
  table: { src: "/screens/table-screen.webp", width: 1200, height: 780 },
  meeting: { src: "/screens/table-in-meeting.webp", width: 1200, height: 780 },
  tv: { src: "/screens/tv-screensaver.webp", width: 1200, height: 675 },
  sign: { src: "/screens/door-sign.webp", width: 1200, height: 780 },
  // A room's first run (scripts/first_run_screens.py): the TV, and the room page on a phone.
  firstRun: { src: "/screens/tv-first-run.webp", width: 1200, height: 675 },
  getStarted: { src: "/screens/room-get-started.webp", width: 780, height: 1613 },
} as const;

export type Screen = keyof typeof SCREENS;

/**
 * A real product screenshot in a plain device frame, drawn in CSS only:
 * - "tv": a thin dark bezel, a neck and a foot;
 * - "tablet": a thicker rounded bezel with a camera dot;
 * - "panel": a wall panel, with the LED bar the door sign lights in its status color;
 * - "phone": a phone held upright. With `crop`, only the top of a long screenshot shows.
 * Screenshots are always left to right, whatever the page's direction.
 */
export default function DeviceFrame({
  kind,
  screen,
  alt,
  led,
  priority = false,
  crop,
  className = "",
}: {
  kind: "tv" | "tablet" | "panel" | "phone";
  screen: Screen;
  alt: string;
  /** Color of the wall panel's LED bar. */
  led?: string;
  /** Above the fold: load at once. */
  priority?: boolean;
  /** A phone only: the shape of the part of the screenshot that shows, from its top (a Tailwind aspect class). */
  crop?: string;
  className?: string;
}) {
  const s = SCREENS[screen];
  const img: ReactNode = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={s.src}
      width={s.width}
      height={s.height}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className="block h-auto w-full"
    />
  );

  if (kind === "tv") {
    return (
      <figure dir="ltr" className={`flex flex-col items-center ${className}`}>
        <div className="w-full overflow-hidden rounded-lg border-[6px] border-[#0b0f1a] bg-[#0b0f1a] shadow-xl shadow-ink/20 sm:rounded-xl sm:border-8">
          {img}
        </div>
        <div className="h-3 w-[12%] bg-[#1c2333] sm:h-4" aria-hidden />
        <div className="h-1.5 w-[34%] rounded-full bg-[#1c2333]" aria-hidden />
      </figure>
    );
  }

  if (kind === "phone") {
    return (
      <figure dir="ltr" className={`rounded-[1.4rem] border-[6px] border-[#1c2333] bg-[#1c2333] shadow-xl shadow-ink/25 ${className}`}>
        <div className={`overflow-hidden rounded-[1rem] bg-[#111827] ${crop ?? ""}`}>{img}</div>
      </figure>
    );
  }

  if (kind === "panel") {
    return (
      <figure dir="ltr" className={`overflow-hidden rounded-xl border-[6px] border-[#1c2333] bg-[#1c2333] shadow-xl shadow-ink/25 sm:rounded-2xl sm:border-8 ${className}`}>
        <div className="overflow-hidden rounded-md sm:rounded-lg">{img}</div>
        <div className="mx-auto mt-1.5 h-1 w-2/3 rounded-full sm:mt-2 sm:h-1.5" style={{ backgroundColor: led ?? "#1fa971" }} aria-hidden />
      </figure>
    );
  }

  return (
    <figure dir="ltr" className={`relative rounded-2xl border-[8px] border-[#1c2333] bg-[#1c2333] shadow-2xl shadow-ink/25 sm:rounded-3xl sm:border-[12px] ${className}`}>
      <span className="absolute -top-[6px] left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-white/30 sm:-top-2 sm:h-1.5 sm:w-1.5" aria-hidden />
      <div className="overflow-hidden rounded-lg sm:rounded-xl">{img}</div>
    </figure>
  );
}
