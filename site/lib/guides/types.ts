// Practical guides (content pages): one data file per language, rendered
// statically by app/[lang]/guides/[slug]. Plain text only: React escapes
// everything, no HTML is ever interpreted.

import type { Lang } from "@/lib/site-meta";

/**
 * A topic shared across languages: two guides with the same topic are linked
 * by hreflang.
 */
export type GuideTopic =
  | "pi-room" | "google-calendar" | "google-meet" | "zoom" | "door-sign" | "tv-control" | "dashboard" | "laptop-mode"
  | "pc-room" | "microsoft-365-calendar" | "quick-start" | "settings-updates" | "jitsi-meet";

export type GuideBlock =
  | { type: "h2"; text: string } | { type: "p"; text: string }
  | { type: "steps"; items: string[] } | { type: "list"; items: string[] }
  | { type: "tip"; text: string } | { type: "warning"; text: string }
  | { type: "code"; text: string }             // a command block, shown in monospace, left-to-right in every language
  // A picture in place of words: a real screenshot or a table of marks. It has
  // no text of its own here: its words are the site's (lib/locales/<lang>/site.ts).
  | { type: "visual"; name: GuideVisual };

/** The TV of a room's first run, the Get started list on a phone, the table of TV brands. */
export type GuideVisual = "first-run-tv" | "get-started" | "tv-brands";

export type Guide = {
  slug: string;            // ASCII, lowercase, hyphens; may differ per language
  topic: GuideTopic;       // same topic in two languages = hreflang twins
  title: string;           // h1
  metaTitle: string;       // <= 60 characters
  description: string;     // <= 155 characters
  intro: string;           // 1 to 3 sentences
  body: GuideBlock[];
  faq: { q: string; a: string }[];
  updated: string;         // ISO date
};

export type GuideSet = { lang: Lang; guides: Guide[] };
