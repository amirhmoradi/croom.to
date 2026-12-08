import type { Metadata } from "next";
import Link from "next/link";
import ContentPage from "@/components/ContentPage";
import Prose from "@/components/Prose";
import { ChevronIcon, GithubIcon } from "@/components/icons";
import { REPO_URL } from "@/lib/brand";
import { COST_COPY } from "@/lib/cost";
import { setupGuidePath } from "@/lib/guides";
import { pageMetadata } from "@/lib/page-metadata";
import { SITE_COPY } from "@/lib/site-copy";
import { LANG_CODES, WHY_META, type Lang } from "@/lib/site-meta";
import { SOVEREIGNTY_COPY } from "@/lib/sovereignty";

export const dynamicParams = false;

export function generateStaticParams() {
  return LANG_CODES.map((lang) => ({ lang }));
}

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return pageMetadata(lang, "/why", WHY_META[lang], "article");
}

export default async function WhyPage({ params }: Props) {
  const { lang } = await params;
  const c = SITE_COPY[lang];
  const w = c.why;
  const links = Object.fromEntries(LANG_CODES.map((l) => [l, `/${l}/why`])) as Record<Lang, string>;
  return (
    <ContentPage lang={lang} current="why" links={links}>
      <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">{w.title}</h1>
      <p className="mt-5 text-pretty text-xl text-ink-2">{w.lead}</p>

      <div className="mt-10 flex flex-col gap-10">
        {w.sections.map((s) => (
          <section key={s.title}>
            <h2 className="text-2xl font-bold tracking-tight text-balance">{s.title}</h2>
            {s.paras.map((t) => (
              <p key={t} className="mt-3 text-lg leading-relaxed text-pretty">
                <Prose text={t} />
              </p>
            ))}
          </section>
        ))}
      </div>

      <nav aria-label={w.title} className="mt-10 breakout grid gap-3 sm:grid-cols-2">
        {[
          { href: `/${lang}/cost`, title: COST_COPY[lang].title, link: COST_COPY[lang].home.link },
          { href: `/${lang}/sovereignty`, title: SOVEREIGNTY_COPY[lang].title, link: SOVEREIGNTY_COPY[lang].home.link },
        ].map((card) => (
          <Link key={card.href} href={card.href} className="group rounded-2xl border border-line bg-sheet p-5 transition-colors hover:border-link focus:outline-none focus-visible:ring-2 focus-visible:ring-link">
            <span className="block font-semibold text-pretty">{card.title}</span>
            <span className="mt-1.5 inline-flex items-center gap-1 text-sm font-medium text-link">
              {card.link}
              <ChevronIcon direction="right" className="h-3.5 w-3.5" />
            </span>
          </Link>
        ))}
      </nav>

      <div className="mt-12 flex flex-col gap-3 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
        <a
          href={REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-medium text-link underline underline-offset-2 hover:no-underline"
        >
          <GithubIcon className="h-4 w-4 shrink-0" />
          {c.hero.ctaCode}
        </a>
        <Link
          href={setupGuidePath(lang)}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-go px-6 py-3 font-semibold text-white transition-colors hover:bg-go-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-go focus-visible:ring-offset-2"
        >
          {c.landing.cta}
          <ChevronIcon direction="right" className="h-4 w-4" />
        </Link>
      </div>
    </ContentPage>
  );
}
