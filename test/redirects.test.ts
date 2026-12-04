// The old catalogue's crafting and build pieces pages lead to pages that exist
// (#67): their own redirects stand ahead of the `/catalog/:path+` catch-all,
// which would send them to /database/crafting and /database/build-pieces.

import { expect, it } from "vitest";

import nextConfig from "../next.config";
import { CATALOG_GROUPS } from "@/lib/guides";
import { RECIPES, TOOLS } from "@/lib/tools";

const PAGES = new Set([
  ...TOOLS.map((t) => t.href),
  ...RECIPES.entries.map((e) => e.href),
  ...CATALOG_GROUPS.map((g) => g.href),
]);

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
