import crafting from "@/lib/valheim/crafting.json";
import { CONVERSIONS } from "@/lib/valheim/conversions";
import {
  NO_STATION,
  RecipeKind,
  STATION_ORDER,
  stationSlug,
} from "@/lib/valheim/station-order";

export { NO_STATION, RecipeKind, STATION_ORDER, stationSlug };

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
