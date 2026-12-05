# Recipes: Tools → Recipes and the Database's links

The section follows the archive's crafting standard (the portal's `docs/crafting.md`): recipes live in Tools, items
in the Database.

## Tools → Crafting recipes and Cooking recipes

Two pages that work alike, `/tools/crafting` and `/tools/cooking`, each `?station=<station>&want=<item>`
(`components/tools/recipes/RecipesPage.tsx`, `RecipeKind`), stand in the Tools menu's Crafting group beside the craft
tree. A page's breadcrumbs read Home › Tools › the page.

- **What they list.** Every made item of the Valheim generator's crafting data (`crafting.json` → `gear`), every
  building piece the Database draws a row for (`building` with a `page`, less the hammer's repair mode), and every
  conversion of a converting station (`CONVERSIONS` of `lib/valheim/conversions.ts`: the smelter's ore into a bar,
  the oven's dough into bread), a row each turning one item into another. The lists are `GEAR`, `PIECES` and
  `CONVERSIONS` of `lib/valheim/stations.ts`.
- **Which page.** Cooking holds the food stations and the cooking converters (`STATION_ORDER[COOKING]`: the cooking
  stations, the cauldron, the fermenter, the food preparation table with its fishing baits, the stone oven, the mead
  ketill); crafting every other station and the converters of metal, coal, flour, thread, eitr and casts
  (`STATION_ORDER[CRAFTING]`), with by hand last (the coordinator, 2026-12-04, #74). `kindOf(station)` names a
  station's page.
- **Stations.** One tab a station, in the page's order (the order a run meets them), only those that make something;
  recipes with no station (made by hand, or a piece the hammer builds anywhere) stand last on crafting under
  `NO_STATION`, labelled By hand. A station's slug in the address is its English name in lower case with dashes
  (`stationSlug`).
- **The table.** Item | Ingredients, one ingredient a line, each linked as everywhere in the Database
  (`material` of `components/catalog/BiomeSections.tsx`). An amount, of an ingredient or of the result, stands on the
  badge of the item's slot (`ItemIcon`'s `amount`, `SlotTile` of `@seed-archive/ui/slot-tile`), only above one
  (`count`), never as "× n" after the name; every slot of the site writes its amount the same way. A recipe any one
  of whose ingredients makes it (the generator's `oneOf` in `crafting.json`: raw fish from any fish at the food
  preparation table) shows them in the shared "one of" block (`OneOf` of `@seed-archive/ui/one-of`, captioned
  `archive.crafting.oneOf`, each choice a slot from `slotOf` and its row link), and the book sends it as one
  ingredient of several choices (`RecipeRow`'s last field, `toBook`), which the item card and the tree read. Under the result,
  small notes: the station level when above 1, the season, and each upgrade step as "quality at level: cost", where
  the cost has no slots and keeps "Name × n". Rows are sorted by the biome the result belongs
  to in the run's order, then by the English name. A row carries its item in lower case (`data-item`); an item may
  have several rows on one station (iron from ore and from scrap). Every cell is aligned to the top.
- **The pickers**, the same shape as the No Man's Sky section's recipe tool (the owner, 2026-12-04, #72):
  `components/tools/recipes/StationPicker.tsx`, React Hook Form. First the station (a select), then "What you want
  to make" (an autocomplete over that station's items, by name in the page's language), then Clear, which empties
  the item. Every station's table is rendered on the server (`section[data-station]`); the pickers show the chosen
  station, or the chosen item's rows alone, with one style rule, so the page is whole for a crawler and nothing is
  fetched. A choice replaces the address: `?station=` alone, or `?station=…&want=…` with an item. An address with an
  unknown station opens the first one; a `want` that is not the station's item is ignored.
- **Menu and sitemap.** The Crafting group of `TOOL_GROUPS` in `lib/tools.ts` (`archive.groupCrafting`) holds the
  two entries (`archive.recipesCrafting`, `archive.recipesCooking`, their index lines `pages.tools.recipes*`); the
  sitemap takes them from the menu (`PAGES`). The pages' words are `pages.recipes.*`, each page's own under
  `pages.recipes.crafting` and `pages.recipes.cooking`.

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
anchor address keeps working. The old catalogue's `/catalog/crafting` leads to Crafting and `/catalog/build-pieces`
to the Database (`MOVED` in `next.config.ts`, ahead of the `/catalog/:path+` catch-all; `test/redirects.test.ts`).

The old one-page address with a station, `/tools/recipes?station=<slug>&want=<item>`, leads to the page that holds
that station, its query kept: a cooking station's slug to Cooking, any other to Crafting (`recipes` in
`next.config.ts`, a `has` query rule per page, ahead of the old group's rule that leads `/tools/recipes` to Tools).
The station order and slugs live in
`lib/valheim/station-order.ts`, which imports nothing, because the config's loader resolves no `@/` path and no JSON;
`lib/valheim/stations.ts` re-exports them.

## Checks

`test/recipes.test.ts`: every recipe's and conversion's station has a tab on exactly one page, the tabs are named
once with `NO_STATION` last on crafting, the accepted split holds (the food stations on cooking, the smelters on
crafting), and a Database link opens its own page, station and item.

