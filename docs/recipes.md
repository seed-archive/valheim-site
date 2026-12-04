# Recipes: Tools → Recipes and the Database's links

The section follows the archive's crafting standard (the portal's `docs/crafting.md`): recipes live in Tools, items
in the Database.

## Tools → Recipes

`/valheim/<lang>/tools/recipes?station=<station>&want=<item>` (`app/[lang]/tools/recipes/page.tsx`).

- **What it lists.** Every made item of the Valheim generator's crafting data (`crafting.json` → `gear`) and every
  building piece the Database draws a row for (`building` with a `page`, less the hammer's repair mode). The lists
  are `GEAR` and `PIECES` of `lib/valheim/stations.ts`.
- **Stations.** One tab a station, in `STATION_ORDER` (the order a run meets them), only those that make something;
  recipes with no station (made by hand, or a piece the hammer builds anywhere) stand last under `NO_STATION`. A
  station's slug in the address is its English name in lower case with dashes (`stationSlug`).
- **The table.** Result | Ingredients, one ingredient a line, each linked as everywhere in the Database
  (`material` of `components/catalog/BiomeSections.tsx`). Under the result, small notes: the station level when above
  1, the season, and each upgrade step as "quality at level: cost". Rows are sorted by the biome the result belongs
  to in the run's order, then by the English name; a row's id is its key in lower case; every cell is aligned to
  the top.
- **The pickers**, the same shape as the No Man's Sky section's recipe tool (the owner, 2026-12-04, #72):
  `components/tools/recipes/StationPicker.tsx`, React Hook Form. First the station (a select), then "What you want
  to make" (an autocomplete over that station's items, by name in the page's language), then Clear, which empties
  the item. Every station's table is rendered on the server (`section[data-station]`); the pickers show the chosen
  station, or the chosen item's row alone, with one style rule, so the page is whole for a crawler and nothing is
  fetched. A choice replaces the address: `?station=` alone, or `?station=…&want=…` with an item. An address with an
  unknown station opens the first one; a `want` that is not the station's item is ignored.
- **Menu and sitemap.** `lib/tools.ts` (`archive.recipes`, its index line `pages.tools.recipes`) and the hand-kept
  list of `app/sitemap.ts`. The page's words are `pages.recipes.*`.

## The item card

A result's name on Tools → Recipes is a button (`CardButton` of `components/tools/recipes/RecipeCards.tsx`) that
opens the item's card: a dialog with its name and the shared recipe tree (`RecipeTree` of `@seed-archive/ui/crafting`)
down to what you gather. The card is the site's own; only the tree is shared. `RecipeCards` holds the book of every
recipe (`craftData` of `lib/valheim/craft-book.ts`, the whole book, so a tree reaches every ingredient's own
recipe) once for the page, in a `CraftingProvider`.

## The Database

The weapon, armour, bow, staff and tool tables (`components/catalog/GearPage.tsx`) show an item and its stats; what
each upgrade step adds stays with the stats. The piece tables (`PiecePage.tsx`) show a piece and what it is for. The
Meads page shows the mead, its effect and its base. Each row carries a link to its recipe (`RecipeLink`,
`recipeAddress(key, station)`).

Ingredient links (`recipeHref` of `lib/valheim/recipes.ts`) still lead to the item's Database row, so a row's old
anchor address keeps working. The old catalogue's `/catalog/crafting` leads to Tools → Recipes and
`/catalog/build-pieces` to the Database's base group (`MOVED` in `next.config.ts`, ahead of the `/catalog/:path+`
catch-all; `test/redirects.test.ts`).

## Checks

`test/recipes.test.ts`: every recipe's station has a tab, the tabs are named once with `NO_STATION` last, no tab
holds two rows with one id, and a Database link opens its own station's tab on its row.

