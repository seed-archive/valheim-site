import type { Group } from "@/lib/guides";

// The section's tools in two groups (the portal's docs/seo.md → Groups: all or
// none, at least two): the tools of a seed and its world, and those of
// crafting. They feed the Tools menu, its index page and the sitemap; `line`
// is the message id of a tool's sentence on the index.
export const TOOL_GROUPS: Group[] = [
  {
    id: "archive.groupSeeds",
    entries: [
      { href: "/tools/map", id: "archive.map", line: "pages.tools.map" },
      {
        href: "/tools/how-good-is-my-seed",
        id: "archive.seedRating",
        line: "pages.tools.seedRating",
      },
      {
        href: "/tools/best-seeds",
        id: "archive.bestSeeds",
        line: "pages.tools.bestSeeds",
      },
      { href: "/tools/wind", id: "archive.wind", line: "pages.tools.wind" },
    ],
  },
  // The recipes are two pages (the portal's docs/crafting.md → The recipe
  // tool, rule 1): crafting, and cooking for the food stations.
  {
    id: "archive.groupCrafting",
    entries: [
      {
        href: "/tools/craft-tree",
        id: "archive.craftTree",
        line: "pages.tools.craftTree",
      },
      {
        href: "/tools/crafting",
        id: "archive.recipesCrafting",
        line: "pages.tools.recipesCrafting",
      },
      {
        href: "/tools/cooking",
        id: "archive.recipesCooking",
        line: "pages.tools.recipesCooking",
      },
    ],
  },
];
