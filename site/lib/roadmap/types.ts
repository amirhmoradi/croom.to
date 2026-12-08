export type RoadmapStatus = "next" | "idea" | "shipped";

/** Stable identifiers of what is next and what is only an idea. Each has a text in every language. */
export const ROADMAP_IDS = [
  "real-hardware",
  "zoom-outside-hosts",
  "ai-with-your-provider",
  "door-sign-https",
  "caldav-calendars",
  "notes-on-your-network",
  "bigbluebutton",
  "la-suite-meet",
  "building-systems",
  "fleet-alerts",
  "updates-from-your-mirror",
  "webex",
  "settings-in-more-languages",
  "nextcloud-talk",
  "element-call",
  "jitsi-own-transcripts",
  "signed-releases",
  "notes-to-your-tools",
  "report-a-problem",
] as const;
export type RoadmapId = (typeof ROADMAP_IDS)[number];

export type Text = { title: string; body: string };

export type RoadmapCopy = {
  nav: string;
  title: string;
  lead: string;
  next: string;
  idea: string;
  shipped: string;
  suggest: string;
  suggestBody: string;
  meta: { title: string; description: string };
};
