// The old catalogue's crafting and build pieces pages lead to pages that exist
// (#67): their own redirects stand ahead of the `/catalog/:path+` catch-all,
// which would send them to /database/crafting and /database/build-pieces.

import { expect, it } from "vitest";

import nextConfig from "../next.config";
import { CATALOG_GROUPS, GUIDES } from "@/lib/guides";
import { RECIPES, TOOLS } from "@/lib/tools";

const PAGES = new Set([
  ...TOOLS.map((t) => t.href),
  ...RECIPES.entries.map((e) => e.href),
  ...CATALOG_GROUPS.map((g) => g.href),
]);

// The one-page Recipes' address with a station (#74): the cauldron's on
// Cooking, the forge's and by hand on Crafting, never the bare index.
it.each([
  ["cauldron", "/:lang/tools/recipes/cooking"],
  ["forge", "/:lang/tools/recipes/crafting"],
  ["by-hand", "/:lang/tools/recipes/crafting"],
])("sends the old recipes page with station %s to %s", async (station, to) => {
  const redirects = (await nextConfig.redirects?.()) ?? [];
  const hit = redirects.find(
    (r) =>
      r.source.endsWith("/tools/recipes") &&
      r.has?.some(
        (h) =>
          h.type === "query" &&
          h.key === "station" &&
          new RegExp(`^${h.value}$`).test(station),
      ),
  );
  expect(hit?.destination).toEqual(to);
});

it.each([
  ["/catalog/crafting", "/tools/recipes/crafting"],
  ["/catalog/build-pieces", "/database/base"],
])("sends %s to %s, ahead of the catch-all", async (from, to) => {
  const redirects = (await nextConfig.redirects?.()) ?? [];
  const sources = redirects.map((r) => r.source);
  const own = sources.indexOf(from);
  const catchAll = sources.indexOf("/catalog/:path+");
  expect(own).toBeGreaterThan(-1);
  expect(own).toBeLessThan(catchAll);
  expect(redirects[own].destination).toEqual(`/en${to}`);
  expect(PAGES.has(to)).toEqual(true);
});

// The forge tool became the calculator of the Forge of Potential guide: its
// old address leads to that guide, in the address's language or in English.
it("sends the old forge tool to the Forge of Potential guide", async () => {
  const guide = "/guides/basics/forge-of-potential";
  const redirects = (await nextConfig.redirects?.()) ?? [];
  const bare = redirects.find((r) => r.source === "/tools/nidavellir");
  const localized = redirects.find((r) =>
    r.source.endsWith(")/tools/nidavellir"),
  );
  expect(bare?.destination).toEqual(`/en${guide}`);
  expect(bare?.permanent).toEqual(true);
  expect(localized?.destination).toEqual(`/:lang${guide}`);
  expect(localized?.permanent).toEqual(true);
  expect(GUIDES.map((g) => g.href)).toContain(guide);
  expect(TOOLS.map((t) => t.href)).not.toContain("/tools/nidavellir");
});
