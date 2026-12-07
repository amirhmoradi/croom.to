// The public roadmap (page /<lang>/roadmap). One file per language: the texts
// of the items and of the page. What already works comes from the home page's
// feature list, so it is written (and translated) once.

import type { Lang } from "@/lib/site-meta";
import { SITE_COPY } from "@/lib/site-copy";
import type { RoadmapCopy, RoadmapId, RoadmapStatus, Text } from "./types";
import ar from "./ar";
import de from "./de";
import en from "./en";
import es from "./es";
import fa from "./fa";
import fr from "./fr";
import id from "./id";
import ja from "./ja";
import nl from "./nl";
import pt from "./pt";
import zh from "./zh";

export type { RoadmapCopy, RoadmapStatus };

const BY_LANG: Record<Lang, { items: Record<RoadmapId, Text>; copy: RoadmapCopy }> = {
  en, fr, de, es, pt, nl, ja, zh, ar, fa, id,
};

const ITEMS: { id: RoadmapId; status: RoadmapStatus }[] = [
  { id: "real-hardware", status: "next" },
  { id: "zoom-outside-hosts", status: "next" },
  { id: "ai-with-your-provider", status: "next" },
  { id: "door-sign-https", status: "next" },
  { id: "caldav-calendars", status: "next" },
  { id: "notes-on-your-network", status: "next" },
  { id: "bigbluebutton", status: "next" },
  { id: "la-suite-meet", status: "next" },
  { id: "building-systems", status: "next" },
  { id: "fleet-alerts", status: "next" },
  { id: "updates-from-your-mirror", status: "next" },
  { id: "webex", status: "idea" },
  { id: "settings-in-more-languages", status: "idea" },
  { id: "nextcloud-talk", status: "idea" },
  { id: "element-call", status: "idea" },
  { id: "jitsi-own-transcripts", status: "idea" },
  { id: "signed-releases", status: "idea" },
  { id: "notes-to-your-tools", status: "idea" },
  { id: "report-a-problem", status: "idea" },
];

/** What a room does today: the home page's nine feature cards, in the same order. */
export const SHIPPED_IDS = [
  "zoom",
  "google-meet",
  "booking",
  "tv-control",
  "camera",
  "settings",
  "updates",
  "laptop-mode",
  "meeting-notes",
] as const;

export type RoadmapItem = { id: string; status: RoadmapStatus; text: Record<Lang, Text> };

const langs = Object.keys(BY_LANG) as Lang[];

export const ROADMAP: RoadmapItem[] = [
  ...ITEMS.map((item) => ({
    ...item,
    text: Object.fromEntries(langs.map((lang) => [lang, BY_LANG[lang].items[item.id]])) as Record<Lang, Text>,
  })),
  ...SHIPPED_IDS.map((id, i) => ({
    id,
    status: "shipped" as const,
    text: Object.fromEntries(langs.map((lang) => [lang, SITE_COPY[lang].landing.features[i]])) as Record<Lang, Text>,
  })),
];

export const ROADMAP_COPY = Object.fromEntries(
  langs.map((lang) => [lang, BY_LANG[lang].copy])
) as Record<Lang, RoadmapCopy>;
