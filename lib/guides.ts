import type { MenuItem } from "@seed-archive/ui/menu";

// Relative, not `@/`: next.config.ts loads this file, and its loader does not
// resolve the alias.
import { localePath } from "./i18n/locales";
import { TOOL_GROUPS } from "./tools";

// The section's pages by menu item (the shared seo.md, Header and footer: at
// most Catalog, Guides, Quests and Tools; this section has no Quests, the
// owner, 2026-11-17). Each feeds its menu, its index page and the sitemap.
// `id` names the page in the menu, `line` is the message id of its sentence
// on the index.
export type Entry = { href: string; id: string; line: string };
// A group only divides its menu item's pages, in the header's menu and on the
// item's index: no page, no address, no step in the breadcrumbs (the portal's
// docs/seo.md → A group is a divider only).
export type Group = { id: string; entries: Entry[] };

// A guide's or a database page's sentence lives under `pages.guides`.
const entry = (href: string, id: string, line: string): Entry => ({
  href,
  id,
  line: `pages.guides.${line}`,
});

// A page stands right under its menu item: /database/<kind>, /guides/<topic>,
// /tools/<tool>, so a slug is unique within its menu item. The menu item
// Catalog is Database in every game; its message keys stay `catalog`. The
// database is one page a players' category, in groups. Inside the groups, the
// order of the title review (docs/seo.md): the armour second, the ships up and
// the Deep North last.
const catalogGroup = (
  id: string,
  entries: [string, string, string][],
): Group => ({
  id,
  entries: entries.map(([kind, entryId, line]) =>
    entry(`/database/${kind}`, entryId, line),
  ),
});
export const CATALOG_GROUPS: Group[] = [
  catalogGroup("archive.groupWorld", [
    ["creatures", "archive.guideCreatures", "creatures"],
    ["damage", "archive.guideDamage", "damage"],
    ["dungeons", "archive.guideDungeons", "dungeons"],
    ["events", "archive.guideEvents", "events"],
  ]),
  catalogGroup("archive.groupGear", [
    ["weapons", "archive.guideWeapons", "weapons"],
    ["armour", "archive.guideArmour", "armour"],
    ["bows", "archive.guideBows", "bows"],
    ["staffs", "archive.guideStaffs", "staffs"],
    ["tools", "archive.guideToolsCatalog", "toolsCatalog"],
  ]),
  catalogGroup("archive.groupFood", [
    ["food", "archive.guideFood", "food"],
    ["meads", "archive.guideMeads", "meads"],
  ]),
  catalogGroup("archive.groupMaterials", [
    ["materials", "archive.guideMaterials", "materials"],
    ["breakables", "archive.guideBreakables", "breakables"],
    ["trophies", "archive.guideTrophies", "trophies"],
  ]),
  catalogGroup("archive.groupBase", [
    ["crafting-stations", "archive.guideStations", "stations"],
    ["ships", "archive.guideShips", "ships"],
    ["wood-building", "archive.guideWoodBuilding", "woodBuilding"],
    ["stone-building", "archive.guideStoneBuilding", "stoneBuilding"],
    ["furniture", "archive.guideFurniture", "furniture"],
    ["other-pieces", "archive.guideOtherPieces", "otherPieces"],
    [
      "deep-north-building",
      "archive.guideDeepNorthBuilding",
      "deepNorthBuilding",
    ],
  ]),
];
export const CATALOG = CATALOG_GROUPS.flatMap((group) => group.entries);

// The guides in three groups (`docs/guides.md` → The menu): the biomes, the
// Basics, the challenges. The saga starts in the Meadows, so the biomes come
// first, a chapter each for the player who explores; the Basics are
// references the chapters send to, in order of search demand; the challenges,
// the other ways of playing, come last, the speedrunner's start opening them.
export const GUIDE_GROUPS: Group[] = [
  {
    id: "archive.groupBiomes",
    entries: [
      entry("/guides/meadows", "archive.guideMeadows", "meadows"),
      entry("/guides/black-forest", "archive.guideBlackForest", "blackForest"),
      entry("/guides/swamp", "archive.guideSwamp", "swamp"),
      entry("/guides/mountain", "archive.guideMountain", "mountain"),
      entry("/guides/plains", "archive.guidePlains", "plains"),
      entry("/guides/mistlands", "archive.guideMistlands", "mistlands"),
      entry("/guides/ashlands", "archive.guideAshlands", "ashlands"),
      entry("/guides/deep-north", "archive.guideDeepNorth", "deepNorth"),
    ],
  },
  {
    id: "archive.groupBasics",
    entries: [
      entry("/guides/bosses", "archive.guideBosses", "bosses"),
      entry("/guides/boss-arenas", "archive.guideBossArenas", "bossArenas"),
      entry("/guides/traders", "archive.guideTraders", "traders"),
      entry("/guides/comfort", "archive.guideComfort", "comfort"),
      entry("/guides/taming", "archive.guideTaming", "taming"),
      entry("/guides/farming", "archive.guideFarming", "farming"),
      entry(
        "/guides/where-to-build",
        "archive.guideWhereToBuild",
        "whereToBuild",
      ),
      entry(
        "/guides/how-much-metal",
        "archive.guideHowMuchMetal",
        "howMuchMetal",
      ),
      entry("/guides/forge-of-potential", "archive.guideForge", "forge"),
    ],
  },
  {
    id: "archive.groupChallenges",
    entries: [
      entry(
        "/guides/a-speedrunners-start",
        "archive.guideSpeedrunnersStart",
        "speedrunnersStart",
      ),
      entry("/guides/speedrun", "archive.guideSpeedrun", "speedrun"),
      entry("/guides/other-rules", "archive.guideOtherRules", "otherRules"),
      entry("/guides/hardcore", "archive.guideHardcore", "hardcore"),
      entry("/guides/reverse-run", "archive.guideReverseRun", "reverseRun"),
    ],
  },
];
export const GUIDES = GUIDE_GROUPS.flatMap((group) => group.entries);

// The menu items, in the order every game shows them, each an index page of
// its own over its groups: every page of an item stands in a group, at least
// two groups an item (the portal's docs/seo.md → Groups: all or none, at least
// two).
type Section = { id: string; href: string; groups: Group[] };
const MENUS: Section[] = [
  { id: "archive.catalog", href: "/database", groups: CATALOG_GROUPS },
  { id: "archive.guides", href: "/guides", groups: GUIDE_GROUPS },
  { id: "archive.tools", href: "/tools", groups: TOOL_GROUPS },
];
const pagesOf = (menu: Section) => menu.groups.flatMap((g) => g.entries);

// Every page of the menu, for the sitemap and the old groups' redirects.
export const PAGES = MENUS.flatMap(pagesOf).map((e) => e.href);

// The message ids of a menu item's index (its pages' sentences), the only
// messages its client index reads beyond the global ones.
export const indexLines = (href: string): string[] =>
  pagesOf(MENUS.find((m) => m.href === href)!).map((e) => e.line);

// The menu as the shared header and index pages take it (`@seed-archive/ui`,
// Menu): every name in the page's language, every address in it; a group is a
// `MenuGroup`, a heading with no address.
export function siteMenu(
  label: (id: string) => string,
  lang: string | undefined,
): MenuItem[] {
  const page = (e: Entry): MenuItem => ({
    label: label(e.id),
    href: localePath(lang, e.href),
    line: e.line,
  });
  return MENUS.map((menu) => ({
    label: label(menu.id),
    href: localePath(lang, menu.href),
    groups: menu.groups.map((group) => ({
      label: label(group.id),
      children: group.entries.map(page),
    })),
  }));
}

// A page's breadcrumbs by its menu id (the portal's docs/seo.md): Home › the
// menu item › the page; a menu item's own index ends at its own level. A group
// is no step. The last step, the page itself, has no link.
export type Step = { id: string; href?: string };
const HOME: Step = { id: "archive.home", href: "/" };
export function trailOf(id: string): Step[] {
  for (const menu of MENUS) {
    if (menu.id === id) {
      return [HOME, { id }];
    }
    if (pagesOf(menu).some((e) => e.id === id)) {
      return [HOME, { id: menu.id, href: menu.href }, { id }];
    }
  }
  return [HOME, { id }];
}

// The text of a guide links a database page by its first short name,
// /catalog/<kind>; it is made the page's address here (the No Man's Sky
// section's `longGuideLinks`). The database's pages that became Basics guides
// keep their /catalog/<kind> links, and their old addresses redirect to the
// guides (next.config.ts).
const slugOf = (e: Entry) => e.href.split("/").pop()!;
export const FROM_DATABASE = GUIDES.filter((e) =>
  ["bosses", "traders", "comfort"].includes(slugOf(e)),
);
const CATALOG_HREF = new Map(
  [...CATALOG, ...FROM_DATABASE].map((e) => [slugOf(e), e.href]),
);
export const longGuideLinks = (markdown: string) =>
  markdown.replace(
    /\]\(\/catalog\/([a-z0-9-]+)([#?][^)\s]*)?\)/g,
    (link, slug: string, rest?: string) => {
      const href = CATALOG_HREF.get(slug);
      return href ? `](${href}${rest ?? ""})` : link;
    },
  );

// A database page's address by its kind (`weapons` → /database/weapons), for
// links built from the game's data; a page that left the database answers its
// new address (`FROM_DATABASE`).
export function catalogHref(kind: string): string {
  const href = CATALOG_HREF.get(kind);
  if (!href) {
    throw new Error(`No database page "${kind}"`);
  }
  return href;
}
