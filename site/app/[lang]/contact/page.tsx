import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import ContentPage from "@/components/ContentPage";
import { AlertIcon, ChevronIcon, MessageIcon } from "@/components/icons";
import { REPO_URL } from "@/lib/brand";
import { pageMetadata } from "@/lib/page-metadata";
import { SITE_COPY } from "@/lib/site-copy";
import { CONTACT_META, LANG_CODES, type Lang } from "@/lib/site-meta";

export const dynamicParams = false;

export function generateStaticParams() {
  return LANG_CODES.map((lang) => ({ lang }));
}

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return pageMetadata(lang, "/contact", CONTACT_META[lang]);
}

export default async function ContactPage({ params }: Props) {
  const { lang } = await params;
  const c = SITE_COPY[lang].contact;
  const links = Object.fromEntries(LANG_CODES.map((l) => [l, `/${l}/contact`])) as Record<Lang, string>;
  const other = [
    { href: `${REPO_URL}/discussions`, title: c.discussionsTitle, body: c.discussionsBody, Icon: MessageIcon },
    { href: `${REPO_URL}/issues`, title: c.issuesTitle, body: c.issuesBody, Icon: AlertIcon },
  ];
  return (
    <ContentPage lang={lang} current="contact" links={links}>
      <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">{c.title}</h1>
      <p className="mt-5 text-pretty text-xl text-ink-2">{c.lead}</p>

      <ContactForm />

      <section aria-labelledby="other-ways" className="mt-14">
        <h2 id="other-ways" className="text-2xl font-bold tracking-tight">
          {c.otherTitle}
        </h2>
        <ul className="mt-5 breakout grid gap-4 sm:grid-cols-2">
          {other.map(({ href, title, body, Icon }) => (
            <li key={href}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full gap-4 rounded-2xl border border-line bg-sheet p-5 transition-colors hover:border-link focus:outline-none focus-visible:ring-2 focus-visible:ring-link"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-go/10 text-go">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-1 font-semibold">
                    {title}
                    <ChevronIcon direction="right" className="h-3.5 w-3.5 shrink-0 text-ink-2" />
                  </span>
                  <span className="mt-1 block text-sm text-ink-2 text-pretty">{body}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </ContentPage>
  );
}
