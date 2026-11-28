/**
 * The state of each row of "What works today, and what does not", in the
 * order of landing.works.rows (lib/locales/<lang>/site.ts). A fact about the
 * product, not a text: it is the same in every language, so it lives here.
 */
export const WORKS_STATUS = [
  "works", // Zoom meetings on your own account
  "condition", // Zoom meetings hosted by another account
  "works", // Google Meet
  "works", // Google Calendar booking
  "condition", // LG and Samsung TV control
  "notYet", // Microsoft Teams and Webex
  "notYet", // Microsoft 365 calendar
  "notYet", // HTTPS on the room's pages
] as const;

export type WorksStatus = (typeof WORKS_STATUS)[number];
