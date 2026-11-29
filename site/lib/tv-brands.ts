/**
 * The six kinds of TV the table can control, and what it can do with each
 * ("TV brands" in docs/reference.md). Facts about the product, the same in
 * every language: the names are the makers' own, and the words of the table
 * are in tvGrid (lib/locales/<lang>/site.ts).
 *
 *   on       the room turns the TV on before a meeting;
 *   input    the room switches the TV to its own input (a Samsung only opens
 *            its source menu: "partly");
 *   volume   the table sets the volume;
 *   pointer  the table moves the TV's own pointer (an LG only).
 *
 * No brand has a "notYet" cell today: the library a Google TV is spoken to
 * through is installed with the room software.
 */
export type TvCell = "yes" | "partly" | "no" | "notYet";

export type TvBrand = { id: string; name: string; on: TvCell; input: TvCell; volume: TvCell; pointer: TvCell };

export const TV_BRANDS: readonly TvBrand[] = [
  { id: "lg", name: "LG webOS", on: "yes", input: "yes", volume: "yes", pointer: "yes" },
  { id: "samsung", name: "Samsung Tizen", on: "yes", input: "partly", volume: "yes", pointer: "no" },
  { id: "sony", name: "Sony Bravia", on: "yes", input: "yes", volume: "yes", pointer: "no" },
  { id: "roku", name: "Roku TV", on: "yes", input: "yes", volume: "yes", pointer: "no" },
  { id: "firetv", name: "Fire TV", on: "yes", input: "yes", volume: "yes", pointer: "no" },
  { id: "androidtv", name: "Google TV", on: "yes", input: "yes", volume: "yes", pointer: "no" },
];
