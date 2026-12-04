// Tools → Recipes (the portal's docs/crafting.md → The recipe tool;
// valheim-site#66, #72, #74): every recipe and every conversion stands on one
// station's tab of one page, crafting or cooking; the food stations stand on
// cooking; a Database row's link opens its own page, tab and item.

import { expect, it } from "vitest";

import {
  CONVERSIONS,
  GEAR,
  NO_STATION,
  PIECES,
  RecipeKind,
  recipeAddress,
  stationSlug,
  stationsOf,
} from "@/lib/valheim/stations";

const CRAFTING = stationsOf(RecipeKind.CRAFTING);
const COOKING = stationsOf(RecipeKind.COOKING);
const STATIONS = [
  ...GEAR.map((g) => g.station),
  ...PIECES.map((b) => b.station),
  ...CONVERSIONS.map((c) => c.stationName),
];

it("gives every recipe's station a tab on exactly one page", () => {
  const nowhere = STATIONS.filter(
    (s) => !CRAFTING.includes(s) && !COOKING.includes(s),
  );
  expect([...new Set(nowhere)]).toEqual([]);
  expect(CRAFTING.filter((s) => COOKING.includes(s))).toEqual([]);
});

it("names each tab once, by hand last on crafting and nowhere on cooking", () => {
  const crafting = CRAFTING.map(stationSlug);
  expect(new Set(crafting).size).toEqual(crafting.length);
  expect(crafting[crafting.length - 1]).toEqual(NO_STATION);
  expect(COOKING).not.toContain(null);
});

// The split the coordinator accepted (2026-12-04, #74): the food stations and
// the cooking converters on cooking, the smelters and the rest on crafting.
it.each([
  ["Cauldron", RecipeKind.COOKING],
  ["Food Preparation Table", RecipeKind.COOKING],
  ["Mead Ketill", RecipeKind.COOKING],
  ["Cooking Station", RecipeKind.COOKING],
  ["Stone Oven", RecipeKind.COOKING],
  ["Fermenter", RecipeKind.COOKING],
  ["Smelter", RecipeKind.CRAFTING],
  ["Windmill", RecipeKind.CRAFTING],
  ["Black Forge", RecipeKind.CRAFTING],
])("puts %s on %s", (station, kind) => {
  expect(stationsOf(kind)).toContain(station);
});

// A Black Forge recipe, a piece built by hand, a dish of the cauldron: each
// link opens its own page and station, not the first.
it.each([
  ["CapeAsh", "Black Forge", "/tools/recipes/crafting", "black-forge"],
  ["piece_workbench", null, "/tools/recipes/crafting", "by-hand"],
  ["FishWraps", "Cauldron", "/tools/recipes/cooking", "cauldron"],
])("links %s to its page, tab and item", (key, station, path, slug) => {
  const address = new URL(recipeAddress(key, station), "http://site");
  expect(address.pathname).toEqual(path);
  expect(address.searchParams.get("station")).toEqual(slug);
  expect(address.searchParams.get("want")).toEqual(key.toLowerCase());
});
