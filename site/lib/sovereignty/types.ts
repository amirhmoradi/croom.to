// The sovereignty page's words (/<lang>/sovereignty). Plain text only.
//
// Editorial rule, as for the comparison pages: what the page says of another
// vendor's room is that vendor's own documentation, named in `source` (an id
// of SOURCES in lib/sovereignty/data.ts) and read on CHECKED. What it says of
// Croom is the reference's, limits included: the call itself is not in-house.

import type { SourceId } from "./data";

export type Text = { title: string; body: string };

/** One row of "who a room depends on": Croom, and a room that is licensed from a vendor. */
export type DependRow = { criterion: string; croom: string; licensed: string; sources: SourceId[] };

export type SovereigntyCopy = {
  nav: string;
  /**
   * The home page's section: a title, where Croom fits best (from fitLead), three short points, the limits said with
   * them (no certification, no audit, not on real hardware, and the call on Zoom, Google Meet or Teams, in the answer
   * on regulated sectors' own sentences), and the link to this page.
   */
  home: { title: string; lead: string; points: string[]; limit: string; link: string };
  title: string;
  lead: string;
  ownTitle: string;
  /** Five things that are the owner's: hardware, software, management, keys, the switch. */
  own: Text[];
  dependTitle: string;
  dependLead: string;
  colCroom: string;
  colLicensed: string;
  /** Five rows, in the order of DEPEND_SOURCES (lib/sovereignty/data.ts). */
  depend: Omit<DependRow, "sources">[];
  othersTitle: string;
  othersLead: string;
  /** What still depends on someone else: said first by us, not found later by the reader. */
  others: Text[];
  /** Where Croom fits best: regulated sectors and confidential work. Four strengths, then what is not done yet. */
  fitTitle: string;
  fitLead: string;
  fit: Text[];
  fitLimits: string;
  whatIfTitle: string;
  whatIf: { q: string; a: string }[];
  privacyLink: string;
  costLink: string;
  faq: { q: string; a: string }[];
  meta: { title: string; description: string };
  /**
   * The page's share image (public/og/sovereignty-<lang>.png, drawn by scripts/og.ts): under `title`, four short points,
   * large enough to read on a link preview: open source, on your own machines, no license to take away, calls on a server
   * you host. Each is said at length on the page (fit, home.points, meta.description, home.limit); never more than it.
   */
  sharePoints: string[];
};
