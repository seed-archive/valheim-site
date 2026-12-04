import crafting from "@/lib/valheim/crafting.json";

// Tools → Recipes (the portal's docs/crafting.md): every recipe of the game,
// a station at a time. The stations in the order a run meets them (our own
// choice), each by the English name the Valheim generator's crafting data
// gives it; a recipe with no station (made by hand, or a piece the hammer
// builds anywhere) stands under NO_STATION.
export const STATION_ORDER = [
  "Workbench",
  "Forge",
  "Cauldron",
  "Stonecutter",
  "Artisan Table",
  "Black Forge",
  "Galdr Table",
  "Food Preparation Table",
  "Mead Ketill",
];
export const NO_STATION = "by-hand";

// The hammer's own modes, which the game lists among its pieces but build
// nothing (the repair mode).
export const HAMMER_MODES = ["piece_repair"];

export type Gear = (typeof crafting.gear)[number];
export type Piece = (typeof crafting.building)[number];

// The recipes the Recipes page shows: every made item, and every piece the
// Database draws a row for.
export const GEAR = crafting.gear;
export const PIECES = crafting.building.filter(
  (b) => b.page && !HAMMER_MODES.includes(b.key),
);

// A station's slug in the address (`Black Forge` → `black-forge`).
export const stationSlug = (station: string | null) =>
  station ? station.toLowerCase().replace(/ /g, "-") : NO_STATION;

// The stations that make something, in STATION_ORDER, NO_STATION last.
export const STATIONS: (string | null)[] = [
  ...STATION_ORDER.filter((s) =>
    [...GEAR, ...PIECES].some((r) => r.station === s),
  ),
  null,
];

// A recipe's row on the Recipes page: its station's tab and the row's id.
export const recipeAddress = (key: string, station: string | null) =>
  `/tools/recipes?${new URLSearchParams({
    station: stationSlug(station),
    want: key.toLowerCase(),
  })}`;
