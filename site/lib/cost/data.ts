// What a meeting room costs: the figures of the cost page (/<lang>/cost), in
// one place. Numbers are facts, the same in every language, so no translated
// text carries a price: the page writes them from here.
//
// Editorial rule (comparative advertising, directive 2006/114/EC), as for the
// comparison pages: every price is the seller's own published list price, in
// US dollars, read on CHECKED at the address in SOURCES. A price a vendor does
// not publish is not guessed: the scenario says so (`fee: null`).
//
// To update: read each address again, change the figure and CHECKED together.
// lib/cost/cost.test.ts holds the sums.

export const CHECKED = "2026-11-29";

export type SourceId =
  | "zoom" | "teams" | "teams-licensing" | "google-faq" | "google-licenses" | "logitech-bars" | "logitech-tap"
  | "logitech-cameras" | "pi5" | "pi-psu" | "pi-cooler" | "pi-sd" | "pi-display";

/** The public pages the figures were read on. The labels are the publishers' names: not translated. */
export const SOURCES: Record<SourceId, { label: string; url: string }> = {
  zoom: { label: "Zoom: Zoom Rooms pricing", url: "https://zoom.us/pricing/zoom-rooms" },
  teams: {
    label: "Microsoft: compare Teams Rooms plans",
    url: "https://www.microsoft.com/en-us/microsoft-teams/microsoft-teams-rooms/compare-rooms-plans",
  },
  "teams-licensing": {
    label: "Microsoft Learn: Teams Rooms licenses",
    url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/rooms-licensing",
  },
  "google-faq": { label: "Google Workspace: frequently asked questions", url: "https://workspace.google.com/intl/en_ca/faq/" },
  "google-licenses": {
    label: "Google Workspace Help: manage Meet hardware licenses",
    url: "https://knowledge.workspace.google.com/admin/meet-hardware/manage-meet-hardware-licenses",
  },
  "logitech-bars": { label: "Logitech: video bars", url: "https://www.logitech.com/en-us/business/shop/c/video-bars-boards" },
  "logitech-tap": { label: "Logitech: room controllers", url: "https://www.logitech.com/en-us/business/shop/c/room-controllers-panels" },
  "logitech-cameras": {
    label: "Logitech: conference cameras",
    url: "https://www.logitech.com/en-us/business/shop/c/conference-cameras-systems",
  },
  pi5: { label: "PiShop.us: Raspberry Pi 5, 4 GB", url: "https://www.pishop.us/product/raspberry-pi-5-4gb/" },
  "pi-psu": {
    label: "PiShop.us: Raspberry Pi 27W USB-C power supply",
    url: "https://www.pishop.us/product/raspberry-pi-27w-usb-c-power-supply-black-us/",
  },
  "pi-cooler": { label: "PiShop.us: Raspberry Pi Active Cooler", url: "https://www.pishop.us/product/raspberry-pi-active-cooler/" },
  "pi-sd": { label: "PiShop.us: Raspberry Pi SD card, 64 GB", url: "https://www.pishop.us/product/raspberry-pi-sd-card-64gb/" },
  "pi-display": {
    label: "PiShop.us: Raspberry Pi Touch Display 2, 7 inch",
    url: "https://www.pishop.us/product/raspberry-pi-touch-display-2/",
  },
};

/** What a part is for: the computer behind the TV, the camera with its microphone and speaker, or the screen on the table. */
export type PartGroup = "computer" | "camera" | "table";

/** One thing a room buys once. `name` is the maker's own name for it: not translated. */
export type Part = { id: string; name: string; usd: number; source: SourceId; group: PartGroup };

const PI: Part[] = [
  { id: "pi5", name: "Raspberry Pi 5, 4 GB", usd: 110, source: "pi5", group: "computer" },
  { id: "pi-psu", name: "Raspberry Pi 27W USB-C power supply", usd: 12.95, source: "pi-psu", group: "computer" },
  { id: "pi-cooler", name: "Raspberry Pi Active Cooler", usd: 12.95, source: "pi-cooler", group: "computer" },
  { id: "pi-sd", name: "Raspberry Pi SD card, 64 GB", usd: 30.95, source: "pi-sd", group: "computer" },
];
/** A second Raspberry Pi, for the table: the touch display is cabled to a computer of its own. */
const forTable = (parts: Part[]): Part[] => parts.map((p) => ({ ...p, id: `table-${p.id}`, group: "table" }));

/** The two Croom rooms the page prices: the room it was built on, and the smallest that makes a call. */
export const CROOM_PARTS: Record<"full" | "small", Part[]> = {
  full: [
    ...PI,
    { id: "meetup-2", name: "Logitech MeetUp 2", usd: 999, source: "logitech-bars", group: "camera" },
    ...forTable(PI),
    { id: "table-display", name: "Raspberry Pi Touch Display 2, 7 inch", usd: 81.95, source: "pi-display", group: "table" },
  ],
  small: [...PI, { id: "bcc950", name: "Logitech BCC950", usd: 249, source: "logitech-cameras", group: "camera" }],
};

/** What the licensed rooms are priced with: one maker's smallest video bar and its touch controller, at list price. */
export const BAR_KIT: Part[] = [
  { id: "rally-bar-huddle", name: "Logitech Rally Bar Huddle", usd: 2299, source: "logitech-bars", group: "camera" },
  { id: "tap-ip", name: "Logitech Tap IP", usd: 999, source: "logitech-tap", group: "table" },
];

const cents = (n: number) => Math.round(n * 100) / 100;
export const sum = (parts: Part[]) => cents(parts.reduce((t, p) => t + p.usd, 0));

export type ScenarioId = "croom" | "zoom-rooms" | "teams-rooms-pro" | "teams-rooms-basic" | "google-meet-hardware";

/**
 * A room, as the page compares it. `hardware` is bought once; `fee` is the
 * license for one room for one year, or null when the vendor does not publish
 * it (the total is then not computed). `freeRooms` rooms pay no fee (Teams
 * Rooms Basic: Microsoft says rooms beyond them need Teams Rooms Pro). `from`
 * marks a hardware figure that is the vendor's own "start around", not a sum
 * of parts.
 */
export type Scenario = {
  id: ScenarioId; name: string; hardware: number; from?: boolean; fee: number | null; freeRooms?: number; sources: SourceId[];
};

/** Zoom Rooms: $41.58 a room a month billed annually, $49.00 billed monthly. Teams Rooms Pro: $40.00 a room a month, paid yearly. */
export const ZOOM_ROOMS_MONTH = 41.58;
export const ZOOM_ROOMS_MONTH_MONTHLY = 49;
export const TEAMS_ROOMS_PRO_MONTH = 40;
export const ZOOM_ROOMS_YEAR = cents(ZOOM_ROOMS_MONTH * 12);
export const TEAMS_ROOMS_PRO_YEAR = cents(TEAMS_ROOMS_PRO_MONTH * 12);
/** Teams Rooms Basic is free for this many rooms; Google's own words for a Meet hardware kit: "start around $2,000". */
export const TEAMS_BASIC_ROOMS = 25;
export const GOOGLE_KIT_FROM = 2000;

export function scenarios(croom: "full" | "small"): Scenario[] {
  const kit = sum(BAR_KIT);
  const kitSources: SourceId[] = ["logitech-bars", "logitech-tap"];
  return [
    { id: "croom", name: "Croom", hardware: sum(CROOM_PARTS[croom]), fee: 0, sources: [...new Set(CROOM_PARTS[croom].map((p) => p.source))] },
    { id: "zoom-rooms", name: "Zoom Rooms", hardware: kit, fee: ZOOM_ROOMS_YEAR, sources: ["zoom", ...kitSources] },
    { id: "teams-rooms-pro", name: "Microsoft Teams Rooms Pro", hardware: kit, fee: TEAMS_ROOMS_PRO_YEAR, sources: ["teams", ...kitSources] },
    {
      id: "teams-rooms-basic", name: "Microsoft Teams Rooms Basic", hardware: kit, fee: TEAMS_ROOMS_PRO_YEAR, freeRooms: TEAMS_BASIC_ROOMS,
      sources: ["teams", "teams-licensing", ...kitSources],
    },
    { id: "google-meet-hardware", name: "Google Meet hardware", hardware: GOOGLE_KIT_FROM, from: true, fee: null, sources: ["google-faq", "google-licenses"] },
  ];
}

export type Line = { id: ScenarioId; name: string; hardware: number; fees: number | null; total: number | null; from: boolean; overLimit: boolean };

/** What `rooms` rooms cost over `years` years, at list price with no discount. */
export function costs(rooms: number, years: number, croom: "full" | "small"): Line[] {
  return scenarios(croom).map((s) => {
    const hardware = cents(s.hardware * rooms);
    const paying = Math.max(0, rooms - (s.freeRooms ?? 0));
    const fees = s.fee === null ? null : cents(s.fee * paying * years);
    return {
      id: s.id, name: s.name, hardware, fees, total: fees === null ? null : cents(hardware + fees),
      from: Boolean(s.from), overLimit: s.freeRooms !== undefined && rooms > s.freeRooms,
    };
  });
}

/** The inputs the calculator takes, and what the page shows before anyone touches them. */
export const LIMITS = { rooms: { min: 1, max: 500 }, years: { min: 1, max: 10 } } as const;
export const DEFAULTS = { rooms: 10, years: 5, croom: "full" as const };

export const clamp = (value: number, { min, max }: { min: number; max: number }) =>
  Number.isFinite(value) ? Math.min(max, Math.max(min, Math.round(value))) : min;
