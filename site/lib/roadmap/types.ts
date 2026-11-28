export type RoadmapStatus = "next" | "idea" | "shipped";

/** Stable identifiers of what is next and what is only an idea. Each has a text in every language. */
export const ROADMAP_IDS = [
  "https",
  "zoom-outside-hosts",
  "tv-real-sets",
  "sd-card-image",
  "teams-webex",
  "microsoft-365-calendar",
  "screens-in-more-languages",
  "door-sign-photos",
  "packaged-installer",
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
