# The craft tree

The tool at `/tools/craft-tree`: a graph of what a run makes, one band a biome. A visitor switches vertices on and
off and raises an item's quality; the column beside the graph sums the raw materials, their inventory slots and
their weight.

## Where the data comes from

- `lib/valheim/craft-tree.json`, written by the Valheim generator: the bands and their targets, the bosses, and the
  game's recipes, pieces, stations, converters, items, tools and gathering tiers.
- `lib/valheim/traders.json`, written by the Valheim generator: what the traders sell. A piece placed with a bought
  tool needs that tool, and a name the other tables lack is the trader's.

## Who does what

- `app/[lang]/tools/craft-tree/page.tsx` is a server component. It reads both files and calls `forBrowser`
  (`components/tools/craft/graph.ts`), which keeps what the graph can reach and drops the rest. Only that cut data
  reaches the browser, as the `data` prop of `CraftTree`.
- `forBrowser` walks from every band target, every boss and its summon, every station and its extensions, the
  default list and the fire. It follows recipe and piece resources, stations, a piece's tool, and a converter's
  input, fuel and station. It keeps those entries with only the fields the graph reads: for an item, its name,
  stack, weight, type and home biome. It also turns the traders' file into the cheapest offer of each kept good
  (`offersOf`).
- `CraftTree` (`components/tools/craft/CraftTree.tsx`, a client component) builds the graph once from its prop
  (`craftGraph`): the vertices with their bands, depths and edges, the gear groups, what is on at first, and the
  functions the clicks call (`closure`, `maxQualityWith`, `rawTotals`, `stationAt`, `levelFor`, `nameOf`).

## Invariants

- The graph built from the cut data equals the graph built from the whole file. It has the same vertices, groups
  and default set, the same sums with everything on at its highest quality, the same qualities and the same names.
  `test/craft-graph.test.ts` checks this on the real files, so a cut that drops something the graph reads fails
  there.
- A new field the graph reads is added in two places: the types in `graph.ts`, and the `pick` in `forBrowser`.
  Otherwise the browser never receives it.
- A fired item (the Deep North's gold gear) is grouped by its blank's station. Its blank, `<key>Uncooked` in any
  case, is reached through the fired item's own recipe.
