import { describe, expect, test } from "bun:test";
import { COST_COPY, count, figures, gap, money, percent, total } from ".";
import {
  BAR_KIT, CHECKED, CROOM_PARTS, DEFAULTS, LIMITS, SOURCES, TEAMS_BASIC_ROOMS, TEAMS_ROOMS_PRO_YEAR, ZOOM_ROOMS_YEAR, clamp, costs, scenarios, sum,
} from "./data";
import { LANG_CODES } from "../site-meta";
import type { Figures } from "./types";

/** Every figure a sentence can take, as a mark: a sentence that drops one, or writes a price itself, is found. */
const MARKS: Figures = {
  zoomMonth: "{zoomMonth}", zoomMonthMonthly: "{zoomMonthMonthly}", zoomYear: "{zoomYear}", teamsMonth: "{teamsMonth}", teamsYear: "{teamsYear}",
  basicRooms: "{basicRooms}", googleKit: "{googleKit}", barKit: "{barKit}", croomFull: "{croomFull}", croomSmall: "{croomSmall}",
};

/** Every text of the page in one language, with the figures as marks. */
function texts(lang: (typeof LANG_CODES)[number]): string[] {
  const c = COST_COPY[lang];
  const k = c.calc;
  return [
    c.nav, c.home.title, c.home.caption("{rooms}", "{years}"), c.home.link, c.title, c.lead,
    k.title, k.lead, k.rooms, k.years, k.croomRoom, k.full, k.small, k.chartTitle("{rooms}", "{years}"), k.headline("{amount}", "{name}"),
    k.legendHardware, k.legendFees, k.colSystem, k.colHardware, k.colFees, k.colTotal, k.colVsCroom, k.dearer("{amount}", "{percent}"),
    k.cheaper("{amount}"), k.notPublished, k.from("{amount}"), k.googleNote("{kit}"), k.basicNote("{rooms}"), k.listNote,
    c.parts.title, c.parts.lead, c.parts.full, c.parts.small, c.parts.licensed, c.parts.colPart, c.parts.colPrice, c.parts.sum, c.parts.notBuilt,
    c.parts.feesTitle, ...c.parts.fees(MARKS), c.leftOut.title, ...c.leftOut.items, c.switch.title, ...c.switch.paras, c.switch.link,
    ...c.faq(MARKS).flatMap((f) => [f.q, f.a]), c.meta.title, c.meta.description,
  ];
}

describe("the figures", () => {
  test("the sums of the parts, to the cent", () => {
    expect(sum(CROOM_PARTS.small)).toBe(415.85);
    expect(sum(CROOM_PARTS.full)).toBe(1414.65);
    expect(sum(BAR_KIT)).toBe(3298);
    expect(ZOOM_ROOMS_YEAR).toBe(498.96);
    expect(TEAMS_ROOMS_PRO_YEAR).toBe(480);
  });

  test("ten rooms over five years: hardware once, a fee for every room every year", () => {
    const by = Object.fromEntries(costs(10, 5, "full").map((l) => [l.id, l]));
    expect(by.croom).toMatchObject({ hardware: 14146.5, fees: 0, total: 14146.5 });
    expect(by["zoom-rooms"]).toMatchObject({ hardware: 32980, fees: 24948, total: 57928 });
    expect(by["teams-rooms-pro"]).toMatchObject({ hardware: 32980, fees: 24000, total: 56980 });
    expect(by["teams-rooms-basic"]).toMatchObject({ hardware: 32980, fees: 0, total: 32980, overLimit: false });
    expect(costs(10, 5, "small")[0].total).toBe(4158.5);
  });

  test("a fee nobody publishes gives no total, and is never guessed", () => {
    const google = costs(10, 5, "full").find((l) => l.id === "google-meet-hardware")!;
    expect(google).toMatchObject({ hardware: 20000, fees: null, total: null, from: true });
    expect(scenarios("full").filter((s) => s.fee === null).map((s) => s.id)).toEqual(["google-meet-hardware"]);
  });

  test("Teams Rooms Basic is free for 25 rooms, and the rooms beyond pay the Pro fee, as Microsoft says", () => {
    expect(TEAMS_BASIC_ROOMS).toBe(25);
    expect(costs(25, 3, "full").find((l) => l.id === "teams-rooms-basic")).toMatchObject({ fees: 0, overLimit: false });
    expect(costs(30, 1, "full").find((l) => l.id === "teams-rooms-basic")).toMatchObject({ fees: 5 * 480, overLimit: true });
  });

  test("every figure names the page it was read on, and every page listed is used", () => {
    const used = new Set<string>([...CROOM_PARTS.full, ...CROOM_PARTS.small, ...BAR_KIT].map((p) => p.source));
    for (const s of scenarios("full")) for (const id of s.sources) used.add(id);
    expect([...used].sort()).toEqual(Object.keys(SOURCES).sort());
    for (const s of Object.values(SOURCES)) {
      expect(s.url).toMatch(/^https:\/\//);
      expect(s.label.trim().length).toBeGreaterThan(5);
    }
    expect(CHECKED).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    for (const p of [...CROOM_PARTS.full, ...BAR_KIT]) expect(p.usd).toBeGreaterThan(0);
    expect(new Set(CROOM_PARTS.full.map((p) => p.id)).size).toBe(CROOM_PARTS.full.length);
  });

  test("Croom's own row has no fee, and is the first", () => {
    for (const kind of ["full", "small"] as const) expect(scenarios(kind)[0]).toMatchObject({ id: "croom", fee: 0 });
  });

  test("the calculator takes whole numbers within its limits", () => {
    expect(clamp(0, LIMITS.rooms)).toBe(1);
    expect(clamp(9999, LIMITS.rooms)).toBe(500);
    expect(clamp(2.6, LIMITS.years)).toBe(3);
    expect(clamp(Number.NaN, LIMITS.years)).toBe(1);
    expect(DEFAULTS).toEqual({ rooms: 10, years: 5, croom: "full" });
  });
});

describe("the figures in words", () => {
  test("a saving is the difference of the two totals a reader sees, to the dollar", () => {
    const by = Object.fromEntries(costs(10, 5, "full").map((l) => [l.id, l.total!]));
    expect(total(by.croom, "en")).toBe("$14,147");
    expect(total(by["zoom-rooms"], "en")).toBe("$57,928");
    expect(gap(by["zoom-rooms"], by.croom)).toBe(57928 - 14147);
    expect(total(gap(by["zoom-rooms"], by.croom), "en")).toBe("$43,781");
  });

  test("US dollars, named outside English, with cents only where there are some", () => {
    expect(money(12.95, "fr").replace(/\s/g, " ")).toBe("12,95 USD");
    expect(total(57928, "de").replace(/\s/g, " ")).toBe("57.928 USD");
    expect(money(110, "en")).toBe("$110");
    expect(money(12.95, "en")).toBe("$12.95");
    expect(total(57928, "en")).toBe("$57,928");
    expect(total(14146.5, "en")).toBe("$14,147");
    for (const lang of LANG_CODES) if (lang !== "en") expect(money(110, lang), lang).toContain("USD");
    expect(percent(0.756, "en")).toBe("76%");
    expect(count(1000, "en")).toBe("1,000");
    expect(figures("en")).toMatchObject({ zoomMonth: "$41.58", zoomYear: "$498.96", teamsMonth: "$40", basicRooms: "25", croomFull: "$1,414.65" });
  });
});

describe("the page's words", () => {
  test("no sentence holds a price: every figure comes from data.ts, and every figure given is used", () => {
    for (const lang of LANG_CODES) {
      const all = texts(lang);
      for (const t of all) {
        expect(t.trim().length, lang).toBeGreaterThan(0);
        expect(t, lang).not.toMatch(/[$€£]\s?\d|\d\s?(dollars|euros|USD|EUR)/i);
        expect(t, lang).not.toMatch(/[<>—!]/);
      }
      const joined = all.join("\n");
      // (googleKit reaches the page through googleNote, as {kit})
      for (const mark of [...Object.values(MARKS).filter((m) => m !== MARKS.googleKit), "{rooms}", "{years}", "{amount}", "{name}", "{percent}", "{kit}"]) expect(joined, `${lang} ${mark}`).toContain(mark);
    }
  });

  test("the same shape in every language", () => {
    const shape = (lang: (typeof LANG_CODES)[number]) => {
      const c = COST_COPY[lang];
      return [c.parts.fees(MARKS).length, c.leftOut.items.length, c.switch.paras.length, c.faq(MARKS).length, Object.keys(c).sort().join()];
    };
    for (const lang of LANG_CODES) expect(shape(lang), lang).toEqual(shape("en"));
    expect(shape("en").slice(0, 4)).toEqual([5, 6, 2, 5]);
  });

  test("every language has its own words", () => {
    for (const lang of LANG_CODES) {
      if (lang === "en") continue;
      expect(COST_COPY[lang].lead, lang).not.toBe(COST_COPY.en.lead);
      expect(COST_COPY[lang].leftOut.items, lang).not.toEqual(COST_COPY.en.leftOut.items);
    }
  });

  test("the metadata within limits (title 60 at most, description 50 to 160)", () => {
    for (const lang of LANG_CODES) {
      const m = COST_COPY[lang].meta;
      expect(m.title.length, lang).toBeLessThanOrEqual(60);
      expect(m.description.length, lang).toBeGreaterThanOrEqual(50);
      expect(m.description.length, lang).toBeLessThanOrEqual(160);
    }
  });

  test("English: what the figures leave out is said, and so is what was not built", () => {
    const c = COST_COPY.en;
    const out = c.leftOut.items.join(" ");
    for (const word of ["Your time", "support, a warranty and certified hardware", "join more kinds of meeting than Croom", "Discounts"]) expect(out).toContain(word);
    expect(c.parts.notBuilt).toContain("has not built a room from this exact list");
    expect(c.calc.googleNote("{kit}")).toContain("does not publish");
  });
});
