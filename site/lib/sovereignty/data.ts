// The vendors' own pages behind the sovereignty page's "who a room depends
// on", the same in every language. Each row of the table names the pages its
// "licensed room" cell was read on. To update: read each address again and
// change CHECKED with the words.

export const CHECKED = "2026-11-29";

export type SourceId = "google-licenses" | "google-enroll" | "google-support-dates" | "teams-licensing" | "teams-lifecycle" | "zoom-pricing" | "zoom-end-of-life";

/** The labels are the publishers' names: not translated. */
export const SOURCES: Record<SourceId, { label: string; url: string }> = {
  "google-licenses": {
    label: "Google Workspace Help: manage Meet hardware licenses",
    url: "https://knowledge.workspace.google.com/admin/meet-hardware/manage-meet-hardware-licenses",
  },
  "google-enroll": {
    label: "Google Workspace Help: enroll and license Meet hardware devices",
    url: "https://knowledge.workspace.google.com/admin/meet-hardware/enroll-and-license-meet-hardware-devices",
  },
  "google-support-dates": {
    label: "Google Workspace Help: Meet hardware certification program and support dates",
    url: "https://knowledge.workspace.google.com/admin/meet-hardware/google-meet-hardware-certification-program-for-chromeos-and-aosp",
  },
  "teams-licensing": {
    label: "Microsoft Learn: Teams Rooms licenses",
    url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/rooms-licensing",
  },
  "teams-lifecycle": {
    label: "Microsoft Learn: Teams Rooms lifecycle support",
    url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/rooms-lifecycle-support",
  },
  "zoom-pricing": { label: "Zoom: Zoom Rooms pricing", url: "https://zoom.us/pricing/zoom-rooms" },
  "zoom-end-of-life": {
    label: "Zoom Support: end of life of the Zoom Rooms controller on legacy Android devices",
    url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0058181",
  },
};

/** The sources of each row of the table, in the rows' order: to start a meeting, to manage the rooms, when the hardware gets old, if the maker moves on, what it costs to keep. */
export const DEPEND_SOURCES: SourceId[][] = [
  ["google-licenses"],
  ["google-enroll", "teams-licensing"],
  ["google-support-dates", "teams-lifecycle"],
  ["zoom-end-of-life"],
  ["zoom-pricing", "teams-licensing", "google-licenses"],
];
