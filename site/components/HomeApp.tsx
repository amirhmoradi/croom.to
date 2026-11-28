import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Landing, { type GuideTeaser } from "@/components/Landing";
import { LangProvider } from "@/lib/i18n";
import { GUIDES, setupGuidePath } from "@/lib/guides";
import { LANG_CODES, type Lang } from "@/lib/site-meta";

// A server component: only the guides' titles and summaries go into the page,
// not their full text (which would weigh down the page's JavaScript).
const TEASERS = Object.fromEntries(
  LANG_CODES.map((l) => [
    l,
    GUIDES[l].map(({ slug, title, description }) => ({ slug, title, description })),
  ])
) as Record<Lang, GuideTeaser[]>;

/** Where "Set up a room" leads in each language: the guide on the topic "pi-room". */
const SETUP = Object.fromEntries(LANG_CODES.map((l) => [l, setupGuidePath(l)])) as Record<Lang, string>;

export default function HomeApp({ forcedLang }: { forcedLang?: Lang }) {
  return (
    <LangProvider forcedLang={forcedLang}>
      <div id="top" />
      <Header setup={SETUP} />
      <main className="flex-1">
        <Landing teasers={TEASERS} setup={SETUP} />
      </main>
      <Footer />
    </LangProvider>
  );
}
