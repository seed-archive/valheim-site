import { withSentryConfig } from "@sentry/nextjs/config";

import type { NextConfig } from "next";

import { CATALOG, catalogHref, FROM_DATABASE, PAGES } from "./lib/guides";
import { DEFAULT_LOCALE, LOCALES, PUBLISHED } from "./lib/i18n/locales";
import { BASE_PATH } from "./lib/site";
import generator from "./lib/valheim/generator.json";
import {
  RecipeKind,
  STATION_ORDER,
  stationSlug,
} from "./lib/valheim/station-order";

// The domain's root, the portal, and the archive's pages it serves.
const PORTAL = "https://seedarchive.gg";
const PORTAL_PAGES = ["privacy", "terms", "release-notes"];

// The first segments of the section's pages after the language (app/[lang]).
const SECTIONS = ["tools", "database", "guides", "bugs"];

// The icons asked for at the root of the project's own domain (Vercel's
// dashboard takes the project's icon from /favicon.ico there): the section's
// own, under its prefix. On seedarchive.gg the portal serves the root.
const ROOT_ICONS = ["favicon.ico", "icon.svg", "apple-icon.png"];

// Addresses a release served that have moved since (the owner, 2026-11-23:
// redirect every one, indexed or not), each straight to where it stands now,
// ahead of the old groups' rules below: the good start renamed, the map under
// Tools, the catalogue renamed the Database, and the bosses, the traders and
// comfort moved from the database to the guides (`catalogHref` resolves the
// three there: `FROM_DATABASE`).
const MOVED: [string, string][] = [
  ["/guides/start", "/guides/a-speedrunners-start"],
  ["/guides/basics/a-good-start", "/guides/a-speedrunners-start"],
  ["/guides/challenges/a-good-start", "/guides/a-speedrunners-start"],
  ["/map", "/tools/map"],
  ["/catalog", "/database"],
  ...[...CATALOG, ...FROM_DATABASE].map((page): [string, string] => [
    `/catalog/${page.href.split("/").pop()}`,
    page.href,
  ]),
  // The crafting and build pieces pages of the old catalogue: the recipes went
  // to Tools, the pieces to the Database. Ahead of the catch-all, which would
  // send them to pages that do not exist (#67).
  ["/catalog/crafting", "/tools/crafting"],
  ["/catalog/build-pieces", "/database"],
  ["/catalog/:path+", "/database/:path+"],
  ["/database/world/bosses", catalogHref("bosses")],
  ["/database/world/traders", catalogHref("traders")],
  ["/database/base/comfort", catalogHref("comfort")],
  // The forge tool became the calculator of the Forge of Potential guide.
  ["/tools/nidavellir", "/guides/forge-of-potential"],
];

// The menu's old groups, each once a segment of its pages' addresses
// (the portal's docs/seo.md → A group is a divider only): an old group's index
// leads to its menu item's index, an old page to the page, which now stands
// right under the menu item. Database → Food and Materials share their
// group's slug, so those two old indexes are the pages themselves and stay.
const OLD_GROUPS: [string, string[]][] = [
  ["/guides", ["basics", "biomes", "challenges"]],
  ["/database", ["world", "gear", "food", "materials", "base"]],
  ["/tools", ["recipes"]],
];
const UNGROUPED: [string, string][] = OLD_GROUPS.flatMap(([menu, groups]) =>
  groups.flatMap((group): [string, string][] => [
    ...(PAGES.includes(`${menu}/${group}`)
      ? []
      : [[`${menu}/${group}`, menu] as [string, string]]),
    [`${menu}/${group}/:page`, `${menu}/:page`],
  ]),
);

const nextConfig: NextConfig = {
  basePath: BASE_PATH,
  reactStrictMode: true,
  // The root layout sits under [lang], so an address no route answers gets
  // app/global-not-found.tsx (D20).
  experimental: { globalNotFound: true },
  // The game version the section's data is read from, for the footer on every
  // page: inlined at build as one string, so the browser never loads the
  // generator's whole data file for it (#90).
  env: { GAME_VERSION: generator.gameVersion },
  async redirects() {
    // The archive's own pages live in the portal: with or without this
    // section's prefix, they lead there, in the address's language or in
    // English when it names none (D20).
    const langs = LOCALES.join("|");
    const portal = PORTAL_PAGES.flatMap((page) => [
      ...[`/${page}`, `${BASE_PATH}/${page}`].map((from) => ({
        source: from,
        destination: `${PORTAL}/${DEFAULT_LOCALE}/${page}`,
        basePath: false as const,
        permanent: true,
      })),
      {
        source: `${BASE_PATH}/:lang(${langs})/${page}`,
        destination: `${PORTAL}/:lang/${page}`,
        basePath: false as const,
        permanent: true,
      },
    ]);
    // An old address goes straight to its new page in one hop, in its own
    // language, or in English when it names none (D20).
    const published = PUBLISHED.join("|");
    const moved = [...MOVED, ...UNGROUPED].flatMap(([source, destination]) => [
      {
        source: `/:lang(${published})${source}`,
        destination: `/:lang${destination}`,
        permanent: true,
      },
      {
        source,
        destination: `/${DEFAULT_LOCALE}${destination}`,
        permanent: true,
      },
    ]);
    // An address without a language: the same page in English, always (D20),
    // never by the browser's language. Only the section's own first segments
    // count, so an unknown language (/valheim/fr/…) stays a 404.
    const sections = SECTIONS.join("|");
    const bare = [
      { source: "/", destination: `/${DEFAULT_LOCALE}` },
      {
        source: `/:section(${sections})/:path*`,
        destination: `/${DEFAULT_LOCALE}/:section/:path*`,
      },
    ].map((r) => ({ ...r, permanent: true }));
    // A language the section is not translated into yet: the English page,
    // for now (307, D20).
    const later = LOCALES.filter((l) => !PUBLISHED.includes(l)).join("|");
    const untranslated = later
      ? [
          { source: `/:lang(${later})`, destination: `/${DEFAULT_LOCALE}` },
          {
            source: `/:lang(${later})/:path+`,
            destination: `/${DEFAULT_LOCALE}/:path+`,
          },
        ].map((r) => ({ ...r, permanent: false }))
      : [];
    const icons = ROOT_ICONS.map((file) => ({
      source: `/${file}`,
      destination: `${BASE_PATH}/${file}`,
      basePath: false as const,
      permanent: true,
    }));
    // Tools → Recipes was one page with a station tab (`?station=&want=`) before
    // it split into Crafting and Cooking (#74): an old address with a station
    // lands on the page that holds that station, its query kept, ahead of the
    // old group's rule that leads the bare address to Tools.
    const cooking = STATION_ORDER[RecipeKind.COOKING]
      .map(stationSlug)
      .join("|");
    const recipes = [
      { value: `(${cooking})`, kind: RecipeKind.COOKING },
      { value: ".+", kind: RecipeKind.CRAFTING },
    ].map(({ value, kind }) => ({
      source: `/:lang(${published})/tools/recipes`,
      has: [{ type: "query" as const, key: "station", value }],
      destination: `/:lang/tools/${kind}`,
      permanent: true,
    }));
    return [
      ...icons,
      ...portal,
      ...recipes,
      ...moved,
      ...bare,
      ...untranslated,
    ];
  },
};

export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  widenClientFileUpload: true,
  webpack: {
    automaticVercelMonitors: false,
  },
});
