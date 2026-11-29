// The cost page's words. Every figure reaches a sentence as a parameter,
// already written in the page's language (lib/cost/index.ts, figures()), so
// that no translated text holds a price: lib/cost/data.ts is the one place.

/** The figures a sentence may need, formatted for the page's language. */
export type Figures = {
  zoomMonth: string; zoomMonthMonthly: string; zoomYear: string;
  teamsMonth: string; teamsYear: string; basicRooms: string;
  googleKit: string; barKit: string; croomFull: string; croomSmall: string;
};

export type Faq = { q: string; a: string };

export type CostCopy = {
  nav: string;
  /** The home page's card: a title, what the three bars are, and the link to this page. */
  home: { title: string; caption: (rooms: string, years: string) => string; link: string };
  title: string;
  lead: string;
  calc: {
    title: string; lead: string;
    rooms: string; years: string; croomRoom: string; full: string; small: string;
    /** The chart's title: what is drawn, for how many rooms and years. */
    chartTitle: (rooms: string, years: string) => string;
    /** One sentence above the chart: the saving against a named system. */
    headline: (amount: string, name: string) => string;
    legendHardware: string; legendFees: string;
    colSystem: string; colHardware: string; colFees: string; colTotal: string; colVsCroom: string;
    /** A system that costs more than Croom, and one that costs less. */
    dearer: (amount: string, percent: string) => string;
    cheaper: (amount: string) => string;
    notPublished: string;
    from: (amount: string) => string;
    googleNote: (kit: string) => string;
    basicNote: (rooms: string) => string;
    listNote: string;
  };
  parts: {
    title: string; lead: string;
    full: string; small: string; licensed: string;
    colPart: string; colPrice: string; sum: string;
    notBuilt: string;
    feesTitle: string;
    fees: (f: Figures) => string[];
  };
  leftOut: { title: string; items: string[] };
  switch: { title: string; paras: string[]; link: string };
  faq: (f: Figures) => Faq[];
  meta: { title: string; description: string };
};
