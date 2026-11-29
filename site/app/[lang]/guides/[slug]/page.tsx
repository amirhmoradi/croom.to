import type { Metadata } from "next";
import Link from "next/link";
import ContentPage from "@/components/ContentPage";
import Prose from "@/components/Prose";
import GuideBody from "@/components/GuideBody";
import { ChevronIcon, GithubIcon } from "@/components/icons";
import { BRAND, REPO_URL } from "@/lib/brand";
import { findGuide, GUIDES, guideAlternates, guidePath, relatedGuides, setupGuidePath } from "@/lib/guides";
import { longDate } from "@/lib/page-metadata";
import { SITE_COPY } from "@/lib/site-copy";
import { displayTitle } from "@/lib/typography";
import { LANG_CODES, SITE_META, SITE_URL, type Lang, ogImage, pageTitle } from "@/lib/site-meta";

// Static export: only the guides declared in lib/guides exist.
export const dynamicParams = false;

export function generateStaticParams() {
  return LANG_CODES.flatMap((lang) => GUIDES[lang].map((g) => ({ lang, slug: g.slug })));
}

type Props = { params: Promise<{ lang: Lang; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const g = findGuide(lang, slug)!;
  const path = guidePath(lang, slug);
  return {
    title: pageTitle(g.metaTitle),
    description: g.description,
    alternates: { canonical: path, languages: guideAlternates(lang, g) },
    openGraph: {
      images: [ogImage(lang)],
      type: "article",
      siteName: BRAND,
      locale: SITE_META[lang].ogLocale,
      url: `${SITE_URL}${path}`,
      title: g.title,
      description: g.description,
      modifiedTime: g.updated,
    },
  };
}

export default async function GuidePage({ params }: Props) {
  const { lang, slug } = await params;
  const g = findGuide(lang, slug)!;
  const copy = SITE_COPY[lang];
  const ui = copy.guidesUi;
  const related = relatedGuides(lang, g);
  const setup = setupGuidePath(lang);
  // Changing language: the equivalent guide if there is one, otherwise the list of guides.
  const links = Object.fromEntries(
    LANG_CODES.map((l) => [l, guideAlternates(lang, g)[l] ?? `/${l}/guides`])
  ) as Record<Lang, string>;

  return (
    <ContentPage lang={lang} current="guides" links={links}>
      <nav aria-label={copy.ui.breadcrumb} className="text-sm text-ink-2">
        <Link href={`/${lang}/guides`} className="inline-flex items-center gap-1 hover:text-ink">
          <ChevronIcon direction="left" className="h-3.5 w-3.5" />
          {ui.allGuides}
        </Link>
      </nav>

      <article className="mt-4">
        <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">{displayTitle(lang, g.title)}</h1>
        <p className="mt-2 text-sm text-ink-2">{ui.updated(longDate(g.updated, lang))}</p>
        <p className="mt-5 text-pretty text-xl text-ink-2"><Prose text={g.intro} /></p>

        <div className="mt-10">
          <GuideBody blocks={g.body} copy={copy} />
        </div>

        <aside className="mt-12 flex flex-col items-start gap-3 rounded-2xl bg-ink p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <p className="text-pretty text-white/85">{ui.ctaNote}</p>
          {setup !== guidePath(lang, g.slug) ? (
            <Link href={setup} className="inline-flex max-w-full shrink-0 items-center gap-2 rounded-xl bg-go px-6 py-3 font-semibold text-white transition-colors hover:bg-go-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-ink">
              {copy.landing.cta}
              <ChevronIcon direction="right" className="h-4 w-4 shrink-0" />
            </Link>
          ) : (
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex max-w-full shrink-0 items-center gap-2 rounded-xl bg-go px-6 py-3 font-semibold text-white transition-colors hover:bg-go-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:whitespace-nowrap"
          >
            <GithubIcon className="h-4 w-4 shrink-0" />
            {ui.cta}
          </a>
          )}
        </aside>

        <section aria-labelledby="faq" className="mt-14">
          <h2 id="faq" className="text-2xl font-bold tracking-tight">
            {ui.faqTitle}
          </h2>
          <dl className="mt-6 flex flex-col gap-6">
            {g.faq.map((f) => (
              <div key={f.q}>
                <dt className="text-lg font-semibold text-pretty">{f.q}</dt>
                <dd className="mt-1.5 text-lg leading-relaxed text-ink-2 text-pretty"><Prose text={f.a} /></dd>
              </div>
            ))}
          </dl>
        </section>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related" className="mt-16 border-t border-line pt-10">
          <h2 id="related" className="text-xl font-bold tracking-tight">
            {ui.related}
          </h2>
          <ul className="mt-5 grid gap-3">
            {related.map((r) => (
              <li key={r.slug}>
                <Link
                  href={guidePath(lang, r.slug)}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-sheet px-5 py-4 transition-colors hover:border-link"
                >
                  <span className="font-medium text-pretty">{r.title}</span>
                  <ChevronIcon direction="right" className="h-4 w-4 shrink-0 text-ink-2" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </ContentPage>
  );
}
