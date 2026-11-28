import type { Metadata } from "next";
import Link from "next/link";
import ContentPage from "@/components/ContentPage";
import { ChevronIcon, ShieldIcon } from "@/components/icons";
import { REPO_URL } from "@/lib/brand";
import { pageMetadata } from "@/lib/page-metadata";
import { SITE_COPY } from "@/lib/site-copy";
import { LANG_CODES, PRIVACY_META, type Lang } from "@/lib/site-meta";

export const dynamicParams = false;

export function generateStaticParams() {
  return LANG_CODES.map((lang) => ({ lang }));
}

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return pageMetadata(lang, "/privacy", PRIVACY_META[lang]);
}

type Section = { title: string; paras?: string[]; items?: string[] };

export default async function PrivacyPage({ params }: Props) {
  const { lang } = await params;
  const c = SITE_COPY[lang];
  const p = c.privacy;
  const links = Object.fromEntries(LANG_CODES.map((l) => [l, `/${l}/privacy`])) as Record<Lang, string>;
  return (
    <ContentPage lang={lang} current="privacy" links={links}>
      <ShieldIcon className="h-10 w-10 text-green-700" />
      <h1 className="mt-4 text-balance text-3xl font-bold tracking-tight sm:text-4xl">{p.title}</h1>
      <p className="mt-2 text-sm text-ink-2">{p.updated}</p>
      <p className="mt-5 text-pretty text-xl text-ink-2">{p.lead}</p>

      <div className="mt-10 flex flex-col gap-10">
        {p.sections.map((s: Section, i) => (
          <section key={s.title} className={i === 0 ? "rounded-2xl border border-green-700/25 bg-green-700/5 p-6" : ""}>
            <h2 className="text-2xl font-bold tracking-tight">{s.title}</h2>
            {s.paras?.map((t) => (
              <p key={t} className="mt-3 text-lg leading-relaxed text-pretty">
                {t}
              </p>
            ))}
            {s.items && (
              <ul className="mt-4 flex flex-col gap-2.5">
                {s.items.map((t) => (
                  <li key={t} className="flex gap-3 text-lg leading-relaxed">
                    <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-green-700" aria-hidden />
                    <span className="text-pretty">{t}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <div className="mt-12 flex flex-col gap-3 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
        <a
          href={REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-medium text-link underline underline-offset-2 hover:no-underline"
        >
          {p.source}
        </a>
        <Link
          href={`/${lang}`}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-go px-6 py-3 font-semibold text-white transition-colors hover:bg-go-dark"
        >
          {c.landing.backHome}
          <ChevronIcon direction="right" className="h-4 w-4" />
        </Link>
      </div>
    </ContentPage>
  );
}
