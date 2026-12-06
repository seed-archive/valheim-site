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
- **The data** (the portal's `docs/crafting.md` → The data). `recipeBook(locale)` of `lib/valheim/craft-book.ts`
  builds the archive's `Book` of a language on the server, once a language: every recipe, conversion and piece
  (`LINES`), its items named in the language (`namesOf`, `intlOf`), pictured (`sheets`), linked to their Database
  row (`href`), raw where no recipe makes them, and `facts.sells`, what a trader pays. A recipe carries its
  `upgrades` and the facts the table shows: `biome` and `season` (already in words, `seasonNote`). A line's `page`
  names the station whose table shows it: a made item at its station, a conversion at its converter, a piece at the
  station it needs near (By hand without one); the hammer's modes and pieces with no Database row stand in none.
  No client module imports this data (`test/client-boundary.test.ts`).
- **The endpoints**, static files built with the site (`dynamic = "force-static"`, every value in
  `generateStaticParams`). Any other address reaches the handler (`dynamicParams = true`), which answers 404 itself,
  so the 404 does not depend on the routing in `next.config.ts`; a language the section does not publish is one:
  - `/valheim/api/recipes/<crafting|cooking>/<station>/<lang>`: `recipeSlice`, one station's recipes sorted by the
    biome the result belongs to in the run's order, then by the English name, with only the items and sheets they
    name (`sliceOf` of `@seed-archive/ui/crafting/book`); 404 for a station the page does not have;
  - `/valheim/api/recipes/item/<id>/<lang>`: `itemCard`, the item's card (`cardSlice`: its tree, its first
    `CARD_ROWS` makers and users, `more`); 404 for a key the book lacks.
- **The first view.** The page (`RecipesPage`, a server component) renders its first station from `recipeSlice` and
  passes it to `RecipeTool` (`components/tools/recipes/RecipeTool.tsx`), so the HTML holds that station's table and
  nothing else. A `Suspense` boundary renders the first station as its fallback on the server; in the browser the
  tool reads the address and asks for another station with `useQuery` (`["recipes", page, station, lang]`,
  `staleTime: Infinity`), the first one already in the cache as `initialData`.
- **The table.** Item | Ingredients, one ingredient a line, each linked to its Database row (the item's `href`) and
  followed by a trader's price when one buys it (`pages.traders.sellsFor`). An amount, of an ingredient or of the
  result, stands on the badge of the item's slot (`SlotTile` of `@seed-archive/ui/slot-tile`), only above one
  (`count` of `components/catalog/count.ts`), never as "× n" after the name; every slot of the site writes its amount
  the same way. A recipe any one of whose ingredients makes it (the generator's `oneOf` in `crafting.json`: raw fish
  from any fish at the food preparation table) is one ingredient of several choices and shows them in the shared
  "one of" block (`OneOf` of `@seed-archive/ui/one-of`). Under the result, small notes: the station level when above
  1, the season, and each upgrade step as "quality at level: cost", where the cost has no slots and keeps
  "Name × n". An item may have several rows on one station (iron from ore and from scrap). Every cell is aligned to
  the top. While another station loads, a progress bar; if it fails, `archive.crafting.failed`.
- **The pickers**, the same shape as the No Man's Sky section's recipe tool (the owner, 2026-12-04, #72), React
  Hook Form: the station (a select), then "What you want to make" (an autocomplete over the shown station's items, by
  name in the page's language), then Clear, which empties the item. The chosen item's rows alone are drawn. A choice
  replaces the address: `?station=` alone, or `?station=…&want=…` with an item in lower case. An address with an
  unknown station opens the first one; a `want` that is not the station's item is ignored.
- **Menu and sitemap.** The Crafting group of `TOOL_GROUPS` in `lib/tools.ts` (`archive.groupCrafting`) holds the
  two entries (`archive.recipesCrafting`, `archive.recipesCooking`, their index lines `pages.tools.recipes*`); the
  sitemap takes them from the menu (`PAGES`). The pages' words are `pages.recipes.*`, each page's own under
  `pages.recipes.crafting` and `pages.recipes.cooking`.

## The item card

The archive's one card, `ItemCard` of `@seed-archive/ui/crafting` (the portal's `docs/crafting.md` → The item card),
rendered by `RecipeTool` inside its `CraftingProvider`. A result's name in the table, a slot of a card's tree or
a row of a card opens it (`onOpen`): the card shows the item's name and picture at once from the book it was opened
from, and its slice from the card endpoint through `useQuery` (`["recipes", "item", id, lang]`), with
`archive.crafting.loading` while it loads and `archive.crafting.failed` if it fails. Valheim passes none of the
card's optional slots. The guides' figures (`components/guides/CraftFigure.tsx`) open no card.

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

`test/recipe-endpoints.test.ts`: each station's slice holds exactly the rows the crafting data puts there; a recipe
keeps its ingredients and upgrades; items are named in the asked language; a station of the other page and an
unknown item answer 404; the static files cover every station of both pages and every item a table shows, in every
language. Vitest replaces `next/root-params`, which only the Next.js compiler provides, with a stub that throws
(`vitest.config.mts`, `test/stubs/root-params.ts`).

