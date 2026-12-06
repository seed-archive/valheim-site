# Server data in the browser

What the browser asks for after the page has loaded lives in TanStack Query, never in component state (the shared
`react` rule → Server data). The site has two such sources and no writes; sign-in is the shared packages' own.

## The query client

`components/providers/providers.tsx` creates one `QueryClient` at module level and provides it above the shared
`Providers` of `@seed-archive/ui`, so every page and package below it shares one cache for the visit.

## The seed ranks

`RANKS_QUERY` (`lib/scan.ts`) reads `public/data/seed-ranks.json`, the scan's ranks the seed tool sets a seed
against. It fails on an answer that is not the file (`seed ranks: <status>`) and is kept for the visit
(`staleTime: Infinity`). `StripReport` reads it with `useQuery`.

## The Valheim generator's answers

The map, the seed tool and the Forge of Potential compute in the browser with the Valheim generator built to
WebAssembly. A seed's answer never changes, so every answer is a query kept for the visit, keyed by the call and
all its inputs:

| Query key | Who | What |
|---|---|---|
| `["map", "worlds"]` | `useValheimMap` | the world's extent; the viewer starts once it answers |
| `["map", "places", seed]` | `useValheimMap` | the seed's places |
| `["map", "camps", seed]` | `useValheimMap` | every camp's rooms, after the places |
| `["map", "nearest", seed]` | `useValheimMap` | the sea on the way to the nearest altars and traders, after the places |
| `["map", "marks", seed, mask, view…]` | `MapScreen` | the marks of the switched-on layers in the settled view; the last view's marks stay while the next compute (`keepPreviousData`) |
| `["loot", seed, x, y]` | `LootPanel` | a place's loot |
| `["seed", "strip", seed]` | `SeedRating` | the bosses' altars against the strip |
| `["seed", "measure", seed]` | `SeedRating` | the measures, after the strip |
| `["seed", "measureDeep", seed]` | `SeedRating` | the vegetation's measures, after the quick ones |
| `["forgeLadder", item, time]` | `ForgeCharacter` | a character's ladder, on Show |

A later query waits on an earlier one through `enabled`, never through a conditional hook.

The workers themselves are the browser's own resource, not data: `useMapClient(workers?)`
(`components/valheim/useMapClient.ts`) starts a `MapClient` of `@seed-archive/map/client` when its component mounts
and closes it when it unmounts, through `useSyncExternalStore`; it gives `null` on the server and before the first
mount, so every query waits on it. The map keeps the package's default count of workers for tiles; the map's marks
take `MARK_WORKERS` of their own, so a mark never waits behind tiles; the seed tool and the forge take one.

## The guard

`test/server-data.test.ts`:

- a file fetches only inside a `queryFn`;
- `new MapClient(` appears only in `useMapClient`;
- a file holding a `MapClient` calls the generator (`.call<…>(`, `.places(`, `.worlds(`) no more often than it
  has `queryFn`s;
- `RANKS_QUERY` answers the file and fails on any other answer.
