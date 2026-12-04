// Tools → Recipes (the portal's docs/crafting.md, valheim-site#66): every
// recipe stands on one station's tab, a Database row's link opens that tab on
// that row, and no tab holds two rows with one id.

import { expect, it } from "vitest";

import {
  GEAR,
  NO_STATION,
  PIECES,
  STATIONS,
  recipeAddress,
  stationSlug,
} from "@/lib/valheim/stations";

const RECIPES = [...GEAR, ...PIECES];
const SLUGS = STATIONS.map(stationSlug);

it("gives every recipe's station a tab", () => {
  const missing = RECIPES.filter((r) => !STATIONS.includes(r.station));
  expect(missing.map((r) => r.key)).toEqual([]);
});

it("names each tab once, by-hand recipes last", () => {
  expect(new Set(SLUGS).size).toEqual(SLUGS.length);
  expect(SLUGS[SLUGS.length - 1]).toEqual(NO_STATION);
});

it("keeps one row a key on each tab", () => {
  const doubled = STATIONS.flatMap((s) => {
    const ids = RECIPES.filter((r) => r.station === s).map((r) =>
      r.key.toLowerCase(),
    );
    return ids.filter((id, i) => ids.indexOf(id) !== i);
  });
  expect(doubled).toEqual([]);
});

// A Black Forge recipe, a piece the hammer builds by a workbench, and one made
// by hand: each link opens its own station, not the first.
it.each([
  ["CapeAsh", "Black Forge", "black-forge"],
  // By hand is `by-hand` on both sites (agreed with No Man's Sky, #72).
  ["piece_workbench", null, "by-hand"],
])("links %s to its station's tab and row", (key, station, slug) => {
  const address = new URL(recipeAddress(key, station), "http://site");
  expect(address.pathname).toEqual("/tools/recipes");
  expect(address.searchParams.get("station")).toEqual(slug);
  expect(address.searchParams.get("want")).toEqual(key.toLowerCase());
  expect(SLUGS).toContain(slug);
});
