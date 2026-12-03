import type { Entry } from "@/lib/guides";

// The section's tools: the Tools menu, its index page and the sitemap; `line`
// is the message id of a tool's sentence on the index.
export const TOOLS: Entry[] = [
  // In the order of the title review (the owner, 2026-11-24, docs/seo.md).
  { href: "/tools/map", id: "archive.map", line: "pages.tools.map" },
  {
    href: "/tools/craft-tree",
    id: "archive.craftTree",
    line: "pages.tools.craftTree",
  },
  {
    href: "/tools/recipes",
    id: "archive.recipes",
    line: "pages.tools.recipes",
  },
  { href: "/tools/wind", id: "archive.wind", line: "pages.tools.wind" },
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
  {
    href: "/tools/nidavellir",
    id: "archive.forgeName",
    line: "pages.tools.forgeName",
  },
];
