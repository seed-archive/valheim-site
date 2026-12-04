// Tools → Recipes (the portal's docs/crafting.md → The recipe tool): every
// recipe of the game, a station at a time, on two pages, crafting and cooking.
// The stations of each page in the order a run meets them (our own choice),
// each by the English name the Valheim generator's crafting data gives it; a
// recipe with no station (made by hand, or a piece the hammer builds anywhere)
// stands last on Crafting under NO_STATION. A converter (the smelter, the
// oven…) is a station whose rows each turn one item into another, on the page
// its output belongs to (the coordinator, 2026-12-04, valheim-site#74).
//
// This module imports nothing: next.config.ts reads it for the redirects of
// the old one-page Recipes, and the config's loader resolves no `@/` path and
// no JSON.
export enum RecipeKind {
  CRAFTING = "crafting",
  COOKING = "cooking",
}
export const STATION_ORDER: Record<RecipeKind, string[]> = {
  [RecipeKind.CRAFTING]: [
    "Workbench",
    "Forge",
    "Smelter",
    "Charcoal Kiln",
    "Stonecutter",
    "Spinning Wheel",
    "Windmill",
    "Artisan Table",
    "Blast Furnace",
    "Black Forge",
    "Eitr Refinery",
    "Galdr Table",
    "Frost Foundry",
  ],
  [RecipeKind.COOKING]: [
    "Cooking Station",
    "Cauldron",
    "Fermenter",
    "Iron Cooking Station",
    "Food Preparation Table",
    "Stone Oven",
    "Mead Ketill",
  ],
};
export const NO_STATION = "by-hand";

// A station's slug in the address (`Black Forge` → `black-forge`).
export const stationSlug = (station: string | null) =>
  station ? station.toLowerCase().replace(/ /g, "-") : NO_STATION;
