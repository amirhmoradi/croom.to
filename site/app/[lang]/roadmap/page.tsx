import type { Metadata } from "next";
import Link from "next/link";
import ContentPage from "@/components/ContentPage";
import { ChevronIcon, CircleCheckIcon, ClockIcon, LightbulbIcon } from "@/components/icons";
import { REPO_URL } from "@/lib/brand";
import { pageMetadata } from "@/lib/page-metadata";
import { ROADMAP, ROADMAP_COPY, type RoadmapStatus } from "@/lib/roadmap";
import { SITE_COPY } from "@/lib/site-copy";
import { LANG_CODES, pageTitle, type Lang } from "@/lib/site-meta";

export const dynamicParams = false;

export function generateStaticParams() {
  return LANG_CODES.map((lang) => ({ lang }));
}

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const m = ROADMAP_COPY[lang].meta;
  return pageMetadata(lang, "/roadmap", { title: pageTitle(m.title), description: m.description });
}

const ORDER: RoadmapStatus[] = ["next", "idea", "shipped"];

/** Each list has its own sign as well as its color: a clock for what is next, a bulb for an idea, a check for what is there. */
const LOOK = {
  next: { Icon: ClockIcon, tone: "text-link", card: "border-link/30 bg-link/5" },
  idea: { Icon: LightbulbIcon, tone: "text-amber-800", card: "border-line bg-sheet" },
  shipped: { Icon: CircleCheckIcon, tone: "text-green-800", card: "border-green-700/25 bg-green-700/5" },
} as const;

export default async function RoadmapPage({ params }: Props) {
  const { lang } = await params;
  const c = ROADMAP_COPY[lang];
  const links = Object.fromEntries(LANG_CODES.map((l) => [l, `/${l}/roadmap`])) as Record<Lang, string>;
  return (
    <ContentPage lang={lang} current="roadmap" links={links}>
      <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">{c.title}</h1>
      <p className="mt-5 text-pretty text-xl text-ink-2">{c.lead}</p>

      <div className="mt-10 flex flex-col gap-10">
        {ORDER.map((status) => {
          const items = ROADMAP.filter((i) => i.status === status);
          const { Icon, tone, card } = LOOK[status];
          return (
            <section key={status} aria-labelledby={`roadmap-${status}`}>
              <h2 id={`roadmap-${status}`} className="flex items-center gap-2.5 text-2xl font-bold tracking-tight">
                <Icon className={`h-6 w-6 shrink-0 ${tone}`} />
                {c[status]}
              </h2>
              <ul className={`mt-4 grid gap-3 ${status === "next" ? "" : "breakout sm:grid-cols-2"}`}>
                {items.map((item) => (
                  <li key={item.id} className={`rounded-2xl border p-5 ${card}`}>
                    <h3 className="font-semibold text-pretty">{item.text[lang].title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-pretty text-ink-2">{item.text[lang].body}</p>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <div className="mt-12 flex flex-col gap-4 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <a
            href={`${REPO_URL}/issues`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-link underline underline-offset-2 hover:no-underline"
          >
            {c.suggest}
          </a>
          <p className="mt-1 text-sm text-ink-2">{c.suggestBody}</p>
        </div>
        <Link
          href={`/${lang}`}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-go px-6 py-3 font-semibold text-white transition-colors hover:bg-go-dark"
        >
          {SITE_COPY[lang].landing.backHome}
          <ChevronIcon direction="right" className="h-4 w-4" />
        </Link>
      </div>
    </ContentPage>
  );
}
