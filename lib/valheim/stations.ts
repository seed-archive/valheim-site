import crafting from "@/lib/valheim/crafting.json";
import { CONVERSIONS } from "@/lib/valheim/conversions";

// Tools → Recipes (the portal's docs/crafting.md → The recipe tool): every
// recipe of the game, a station at a time, on two pages, crafting and cooking.
// The stations of each page in the order a run meets them (our own choice),
// each by the English name the Valheim generator's crafting data gives it; a
// recipe with no station (made by hand, or a piece the hammer builds anywhere)
// stands last on Crafting under NO_STATION. A converter (the smelter, the
// oven…) is a station whose rows each turn one item into another, on the page
// its output belongs to (the coordinator, 2026-12-04, valheim-site#74).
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

// The hammer's own modes, which the game lists among its pieces but build
// nothing (the repair mode).
export const HAMMER_MODES = ["piece_repair"];

export type Gear = (typeof crafting.gear)[number];
export type Piece = (typeof crafting.building)[number];

// The recipes the pages show: every made item, every piece the Database draws
// a row for, and every conversion.
export const GEAR = crafting.gear;
export const PIECES = crafting.building.filter(
  (b) => b.page && !HAMMER_MODES.includes(b.key),
);
export { CONVERSIONS };

// A station's slug in the address (`Black Forge` → `black-forge`).
export const stationSlug = (station: string | null) =>
  station ? station.toLowerCase().replace(/ /g, "-") : NO_STATION;

// The page a station's recipes stand on: cooking for the food stations, every
// other one and by hand on crafting.
export const kindOf = (station: string | null) =>
  station && STATION_ORDER[RecipeKind.COOKING].includes(station)
    ? RecipeKind.COOKING
    : RecipeKind.CRAFTING;

// Every station that makes something, the page's own in its order, NO_STATION
// last on crafting.
const MAKERS = new Set<string | null>([
  ...GEAR.map((g) => g.station),
  ...PIECES.map((b) => b.station),
  ...CONVERSIONS.map((c) => c.stationName),
]);
export const stationsOf = (kind: RecipeKind): (string | null)[] => [
  ...STATION_ORDER[kind].filter((s) => MAKERS.has(s)),
  ...(kind === RecipeKind.CRAFTING ? [null] : []),
];

// A recipe's row on its page: its station's tab and the item.
export const recipeAddress = (key: string, station: string | null) =>
  `/tools/recipes/${kindOf(station)}?${new URLSearchParams({
    station: stationSlug(station),
    want: key.toLowerCase(),
  })}`;
