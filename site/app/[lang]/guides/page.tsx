import type { Metadata } from "next";
import Link from "next/link";
import ContentPage from "@/components/ContentPage";
import { ChevronIcon } from "@/components/icons";
import { GUIDES, guidePath, guidesIndexPath } from "@/lib/guides";
import { pageMetadata } from "@/lib/page-metadata";
import { SITE_COPY } from "@/lib/site-copy";
import { displayTitle } from "@/lib/typography";
import { GUIDES_META, LANG_CODES, type Lang } from "@/lib/site-meta";

export const dynamicParams = false;

export function generateStaticParams() {
  return LANG_CODES.map((lang) => ({ lang }));
}

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return pageMetadata(lang, "/guides", GUIDES_META[lang]);
}

export default async function GuidesIndex({ params }: Props) {
  const { lang } = await params;
  const ui = SITE_COPY[lang].guidesUi;
  const links = Object.fromEntries(LANG_CODES.map((l) => [l, guidesIndexPath(l)])) as Record<Lang, string>;
  return (
    <ContentPage lang={lang} current="guides" links={links}>
      <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">{ui.title}</h1>
      <p className="mt-4 text-pretty text-xl text-ink-2">{ui.lead}</p>
      <ul className="mt-10 grid gap-4">
        {GUIDES[lang].map((g) => (
          <li key={g.slug}>
            <Link
              href={guidePath(lang, g.slug)}
              className="group flex flex-col rounded-2xl border border-line bg-sheet p-5 transition-colors hover:border-link focus:outline-none focus-visible:ring-2 focus-visible:ring-link sm:p-6"
            >
              <span className="text-lg font-semibold text-pretty">{displayTitle(lang, g.title)}</span>
              <span className="mt-2 text-ink-2 text-pretty">{g.description}</span>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-link">
                {ui.read}
                <ChevronIcon direction="right" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-10">
        <Link href={`/${lang}/compare`} className="inline-flex items-center gap-1 font-medium text-link hover:underline">
          {SITE_COPY[lang].compareUi.title}
          <ChevronIcon direction="right" className="h-4 w-4 shrink-0" />
        </Link>
      </p>
    </ContentPage>
  );
}
