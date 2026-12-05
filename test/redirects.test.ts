// Old addresses lead to the pages that stand now, permanently, in one hop, in
// the address's language or in English when it names none (D20). A menu group
// is a divider only (the portal's docs/seo.md → A group is a divider only):
// an old group's index leads to its menu item's index, an old page under it to
// the page, which now stands right under the menu item.

import { describe, expect, it } from "vitest";

import nextConfig from "../next.config";
import { GUIDES, PAGES } from "@/lib/guides";
import { DEFAULT_LOCALE, PUBLISHED } from "@/lib/i18n/locales";
import { TOOLS } from "@/lib/tools";

type Redirect = Awaited<
  ReturnType<NonNullable<typeof nextConfig.redirects>>
>[number];

const REDIRECTS: Redirect[] = (await nextConfig.redirects?.()) ?? [];
const LANG = `/:lang(${PUBLISHED.join("|")})`;
const INDEXES = ["/", "/database", "/guides", "/tools", "/bugs"];

// The rule for an address with no query.
const find = (source: string) =>
  REDIRECTS.find((r) => r.source === source && !r.has);

// The menu's old groups, by the addresses the site served.
const OLD_GROUPS: [string, string][] = [
  ["/guides", "basics"],
  ["/guides", "biomes"],
  ["/guides", "challenges"],
  ["/database", "world"],
  ["/database", "gear"],
  ["/database", "food"],
  ["/database", "materials"],
  ["/database", "base"],
  ["/tools", "recipes"],
];
// The old groups whose slug is now a page's: their old index is that page.
const NOW_PAGES = ["/database/food", "/database/materials"];

describe("an old group's index", () => {
  it.each(OLD_GROUPS.filter(([m, g]) => !NOW_PAGES.includes(`${m}/${g}`)))(
    "%s/%s leads to its menu item's index",
    (menu, group) => {
      const localized = find(`${LANG}${menu}/${group}`);
      const bare = find(`${menu}/${group}`);
      expect(localized?.destination).toEqual(`/:lang${menu}`);
      expect(localized?.permanent).toEqual(true);
      expect(bare?.destination).toEqual(`/${DEFAULT_LOCALE}${menu}`);
      expect(bare?.permanent).toEqual(true);
    },
  );

  it.each(NOW_PAGES)("%s stays the page that took its address", (path) => {
    const localized = find(`${LANG}${path}`);
    const bare = find(path);
    expect(localized).toBeUndefined();
    expect(bare).toBeUndefined();
    expect(PAGES).toContain(path);
  });
});

describe("an old page under a group", () => {
  it.each(OLD_GROUPS)(
    "%s/%s/<page> leads to the page under the menu item",
    (menu, group) => {
      const localized = find(`${LANG}${menu}/${group}/:page`);
      const bare = find(`${menu}/${group}/:page`);
      expect(localized?.destination).toEqual(`/:lang${menu}/:page`);
      expect(localized?.permanent).toEqual(true);
      expect(bare?.destination).toEqual(`/${DEFAULT_LOCALE}${menu}/:page`);
      expect(bare?.permanent).toEqual(true);
    },
  );

  // A page of each old group, by the address the site served, lands on a page.
  it.each([
    ["/guides/basics/forge-of-potential", "/guides/forge-of-potential"],
    ["/guides/biomes/meadows", "/guides/meadows"],
    ["/guides/challenges/speedrun", "/guides/speedrun"],
    ["/database/world/creatures", "/database/creatures"],
    ["/database/gear/weapons", "/database/weapons"],
    ["/database/food/food", "/database/food"],
    ["/database/materials/materials", "/database/materials"],
    ["/database/base/ships", "/database/ships"],
    ["/tools/recipes/cooking", "/tools/cooking"],
  ])("%s lands on %s", (old, page) => {
    const [, menu, group, slug] = old.split("/");
    const rule = find(`/${menu}/${group}/:page`);
    const landed = rule?.destination.replace(":page", slug);
    expect(landed).toEqual(`/${DEFAULT_LOCALE}${page}`);
    expect(PAGES).toContain(page);
  });

  // A page that left its group under another slug keeps its own rule, ahead
  // of the group's, which would send it to a slug that is no page.
  it.each([
    ["/guides/basics/a-good-start", "/guides/a-speedrunners-start"],
    ["/guides/challenges/a-good-start", "/guides/a-speedrunners-start"],
    ["/database/world/bosses", "/guides/bosses"],
    ["/database/world/traders", "/guides/traders"],
    ["/database/base/comfort", "/guides/comfort"],
  ])("%s goes to %s ahead of its group's rule", (old, page) => {
    const sources = REDIRECTS.map((r) => r.source);
    const own = sources.indexOf(old);
    const group = sources.indexOf(old.replace(/[^/]+$/, ":page"));
    expect(own).toBeGreaterThan(-1);
    expect(own).toBeLessThan(group);
    expect(REDIRECTS[own].destination).toEqual(`/${DEFAULT_LOCALE}${page}`);
    expect(PAGES).toContain(page);
  });
});

// One hop: a fixed destination inside the section is a page or an index,
// never another rule's source.
it("never sends an address on to another redirect", () => {
  const sources = new Set(
    REDIRECTS.map((r) => r.source.replace(LANG, "/:lang")),
  );
  const fixed = REDIRECTS.filter(
    (r) => r.basePath !== false && !/:(page|path|section)/.test(r.destination),
  );
  const chained = fixed
    .map((r) => r.destination)
    .filter((d) => sources.has(d) || sources.has(d.replace(/^\/en/, "")));
  const lost = fixed
    .map((r) => r.destination.replace(/^\/(:lang|en)/, "") || "/")
    .filter((d) => !PAGES.includes(d) && !INDEXES.includes(d));
  expect(chained).toEqual([]);
  expect(lost).toEqual([]);
});

// The one-page Recipes' address with a station (#74): the cauldron's on
// Cooking, the forge's and by hand on Crafting, never the bare index, and
// ahead of the old group's rule that leads the bare address to Tools.
it.each([
  ["cauldron", "/:lang/tools/cooking"],
  ["forge", "/:lang/tools/crafting"],
  ["by-hand", "/:lang/tools/crafting"],
])("sends the old recipes page with station %s to %s", (station, to) => {
  const at = REDIRECTS.findIndex(
    (r) =>
      r.source.endsWith("/tools/recipes") &&
      r.has?.some(
        (h) =>
          h.type === "query" &&
          h.key === "station" &&
          new RegExp(`^${h.value}$`).test(station),
      ),
  );
  const group = REDIRECTS.findIndex(
    (r) => r.source === `${LANG}/tools/recipes` && !r.has,
  );
  expect(REDIRECTS[at].destination).toEqual(to);
  expect(at).toBeLessThan(group);
});

// The old catalogue's crafting and build pieces pages lead to pages that
// exist (#67), ahead of the `/catalog/:path+` catch-all.
it.each([
  ["/catalog/crafting", "/tools/crafting"],
  ["/catalog/build-pieces", "/database"],
])("sends %s to %s, ahead of the catch-all", (from, to) => {
  const sources = REDIRECTS.map((r) => r.source);
  const own = sources.indexOf(from);
  const catchAll = sources.indexOf("/catalog/:path+");
  expect(own).toBeGreaterThan(-1);
  expect(own).toBeLessThan(catchAll);
  expect(REDIRECTS[own].destination).toEqual(`/en${to}`);
  expect([...PAGES, ...INDEXES]).toContain(to);
});

// The forge tool became the calculator of the Forge of Potential guide: its
// old address leads to that guide, in the address's language or in English.
it("sends the old forge tool to the Forge of Potential guide", () => {
  const guide = "/guides/forge-of-potential";
  const bare = find("/tools/nidavellir");
  const localized = find(`${LANG}/tools/nidavellir`);
  expect(bare?.destination).toEqual(`/en${guide}`);
  expect(bare?.permanent).toEqual(true);
  expect(localized?.destination).toEqual(`/:lang${guide}`);
  expect(localized?.permanent).toEqual(true);
  expect(GUIDES.map((g) => g.href)).toContain(guide);
  expect(TOOLS.map((t) => t.href)).not.toContain("/tools/nidavellir");
});
