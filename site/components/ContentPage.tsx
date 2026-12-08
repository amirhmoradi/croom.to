import Footer from "@/components/Footer";
import SiteNav, { type NavKey } from "@/components/SiteNav";
import { LangProvider } from "@/lib/i18n";
import type { Lang } from "@/lib/site-meta";

/** Template of the reading pages (guides, hardware, privacy…): text fixed in its language. */
export default function ContentPage({
  lang,
  current,
  links,
  children,
}: {
  lang: Lang;
  current?: NavKey;
  links?: Partial<Record<Lang, string>>;
  children: React.ReactNode;
}) {
  return (
    <LangProvider forcedLang={lang}>
      <SiteNav current={current} links={links} />
      {/* A container the width of the body's content box, without a scrollbar: `breakout` measures from it. */}
      <div className="@container flex w-full flex-1 flex-col">
        <main className="mx-auto w-full max-w-reading flex-1 pb-4 pt-6 sm:pt-10">{children}</main>
      </div>
      <Footer width="max-w-page" />
    </LangProvider>
  );
}
