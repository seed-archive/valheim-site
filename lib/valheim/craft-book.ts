import { lang } from "next/root-params";
import {
  type Book,
  type CardSlice,
  cardSlice,
  type Option,
  type Recipe,
  sliceOf,
} from "@seed-archive/ui/crafting/book";

import {
  BIOMES,
  biomeOf,
  seasonNote,
} from "@/components/catalog/BiomeSections";
import type { CraftData, ItemRow, RecipeRow } from "@/lib/crafting";
import { localePath, PUBLISHED } from "@/lib/i18n/locales";
import { gameNames, namesOf } from "@/lib/i18n/names";
import { intlOf, serverIntl } from "@/lib/i18n/server";
import { BASE_PATH } from "@/lib/site";
import {
  HAMMER_MODES,
  type RecipeKind,
  stationSlug,
  stationsOf,
} from "@/lib/valheim/stations";
import { sellValue } from "@/components/catalog/SellNote";
import bosses from "@/lib/valheim/bosses.json";
import craftTree from "@/lib/valheim/craft-tree.json";
import crafting from "@/lib/valheim/crafting.json";
import creatures from "@/lib/valheim/creatures.json";
import icons from "@/lib/valheim/icons.json";
import materials from "@/lib/valheim/materials.json";
import { recipeHref } from "@/lib/valheim/recipes";

// Every recipe of the game as the Valheim generator writes it
// (`crafting.json`, the converters' fuel from `craft-tree.json`), read on the
// server into one list keyed by the game's prefabs, then sent to a page as the
// compact arrays of `lib/crafting.ts`, named in the page's language. Three
// kinds, one shape (the portal's docs/crafting.md):
// - an item made at a station of a level, or by hand;
// - a conversion: the smelter, the kiln, the oven, the windmill, the
//   fermenter, the Frost Foundry… take one item and give one, the fuel a
//   second ingredient;
// - a build piece placed with the hammer (the cultivator, the hoe), a station
//   near it, the piece its own product.

// The station of what is made by hand: its name is the page's "By hand".
const HAND = "hand";

// A piece the game keys as an item (a carrot planted, a dish on the serving
// tray) is the item set down, not its recipe: it stays out of the book.
const ITEM_KEYS = new Set([
  ...Object.keys(craftTree.items),
  ...crafting.gear.map((g) => g.key),
  ...materials.map((m) => m.key),
]);

// A station's or a tool's key by its English name, as `crafting.json` names
// them; the crafting stations first, so a name another piece shares (an item
// stand) never takes a station's place. A name with no piece stays its own key.
const STATION_KEY = new Map<string, string>();
for (const b of [...crafting.building].sort(
  (a, b) =>
    Number(b.page === "crafting-stations") -
    Number(a.page === "crafting-stations"),
)) {
  if (!STATION_KEY.has(b.name)) {
    STATION_KEY.set(b.name, b.key);
  }
}
const TOOL_KEY = new Map(crafting.gear.map((g) => [g.name, g.key]));
const stationKey = (name: string) => STATION_KEY.get(name) ?? name;
const toolKey = (name: string) => TOOL_KEY.get(name) ?? name;

// Every key's English name; a creature's drops name what only a converter makes
// (the Frost Foundry's Intricate Key), which no other table lists.
const ENGLISH = new Map<string, string>([
  ...creatures.flatMap((c) => c.drops.map((d) => [d.key, d.name] as const)),
  ...Object.entries(craftTree.items).map(([k, v]) => [k, v.name] as const),
  ...materials.map((m) => [m.key, m.name] as const),
  ...bosses.flatMap((b) =>
    b.summon?.name ? [[b.summon.item, b.summon.name] as const] : [],
  ),
  ...crafting.building.map((b) => [b.key, b.name] as const),
  ...crafting.gear.flatMap((g) => [
    [g.key, g.name] as const,
    ...(g.mead ? [[g.mead.key, g.mead.name] as const] : []),
  ]),
]);

type Resource = { key: string; amount: number };

type Line = {
  out: string;
  n: number;
  in: [string, number | null][];
  at: string;
  near?: string;
  level?: number;
  // Any one of the ingredients makes it (the Valheim generator's `oneOf`).
  oneOf?: boolean;
  // The station whose table on Tools → Recipes shows the line, by its English
  // name (null: By hand); undefined for a line no table shows.
  page?: string | null;
  // The biome the item belongs to (the Valheim generator's home biome).
  biome: string | null;
  // The season the game lets it be made in (`crafting.json` → `seasons`).
  season?: string | null;
  // Each step past the first craft: the quality, the station level, the cost.
  steps?: { quality: number; level: number; resources: Resource[] }[];
};

// What a recipe takes at quality 1; a material only an upgrade takes (amount
// 0) is not an ingredient.
const ingredients = (resources: Resource[]): Line["in"] =>
  resources.filter((r) => r.amount > 0).map((r) => [r.key, r.amount]);

const GEAR: Line[] = crafting.gear.map((g) => ({
  out: g.key,
  n: g.amount,
  in: ingredients(g.resources),
  at: g.station ? stationKey(g.station) : HAND,
  ...(g.station ? { level: g.level } : {}),
  ...(g.oneOf ? { oneOf: true } : {}),
  page: g.station,
  biome: g.biome,
  season: g.season,
  steps: g.upgrades,
}));

// What the fermenter makes of one base: six bottles (the Valheim generator's
// `mead.count`, the game's `producedItems`). Every other converter turns one
// item into one (the game's smelter, cooking station and windmill take no
// count).
const BOTTLES = new Map(
  crafting.gear.flatMap((g) => (g.mead ? [[g.key, g.mead.count]] : [])),
);
// Each converting station's fuel and how much of it one product burns
// (`craft-tree.json`); null where the game loads it per batch (the oven's
// wood, the Frost Foundry's frozen fuel), never a made-up number.
const FUEL = new Map(
  Object.values(craftTree.converters).map((c) => [
    c.station,
    { fuel: c.fuel, per: c.fuelPerProduct },
  ]),
);
// The input the Valheim generator prefers for a product two inputs give
// (copper from its ore before its scrap): that conversion comes first.
const PREFERRED = new Map(
  Object.entries(craftTree.converters).map(([to, c]) => [to, c.from]),
);

type Conversion = { from: string; to: string };
const CONVERSIONS: Line[] = crafting.building
  .flatMap((b) =>
    (b.uses as { use: string; conversions?: Conversion[] }[])
      .filter((u) => u.use === "converter")
      .flatMap((u) => u.conversions ?? [])
      // A station's list names some conversions twice.
      .filter(
        (c, i, all) =>
          all.findIndex((x) => x.from === c.from && x.to === c.to) === i,
      )
      .map((c): Line => {
        const fuel = FUEL.get(b.key);
        return {
          out: c.to,
          n: BOTTLES.get(c.from) ?? 1,
          in: [
            [c.from, 1],
            ...(fuel?.fuel ? [[fuel.fuel, fuel.per || null] as const] : []),
          ] as Line["in"],
          at: b.key,
          page: b.name,
          biome: null,
        };
      }),
  )
  .sort(
    (a, b) =>
      Number(PREFERRED.get(b.out) === b.in[0][0]) -
      Number(PREFERRED.get(a.out) === a.in[0][0]),
  );

const PIECES: Line[] = crafting.building
  .filter((b) => !ITEM_KEYS.has(b.key))
  .map((b) => ({
    out: b.key,
    n: 1,
    in: ingredients(b.resources),
    at: toolKey(b.tool),
    ...(b.station ? { near: stationKey(b.station) } : {}),
    // A piece stands in the table of the station it needs near (By hand
    // without one); the hammer's own modes and pieces the Database draws no
    // row for stand in none.
    ...(b.page && !HAMMER_MODES.includes(b.key) ? { page: b.station } : {}),
    biome: b.biome,
    season: b.season,
  }));

// An item's own recipe first, then the conversions, then the pieces: the
// first recipe of an item is the one its tree follows (`lib/crafting.ts`).
const LINES = [...GEAR, ...CONVERSIONS, ...PIECES];

const MADE_BY = new Map<string, Line[]>();
for (const l of LINES) {
  MADE_BY.set(l.out, [...(MADE_BY.get(l.out) ?? []), l]);
}

// Whether a recipe gives this item.
export const isMade = (key: string) => MADE_BY.has(key);

// The keys under these, down to what you gather: each key, every
// ingredient of every recipe that makes it, and theirs.
export function below(keys: Iterable<string>): Set<string> {
  const out = new Set<string>();
  const walk = (key: string) => {
    if (out.has(key)) {
      return;
    }
    out.add(key);
    for (const l of MADE_BY.get(key) ?? []) {
      l.in.forEach(([k]) => walk(k));
    }
  };
  [...keys].forEach(walk);
  return out;
}

const SHEETS = icons.sheets as Record<string, Record<string, number>>;
const SHEET_NAMES = Object.keys(SHEETS);
const SHEET_OF = new Map(
  SHEET_NAMES.flatMap((s, i) =>
    Object.keys(SHEETS[s]).map((key) => [key, i] as const),
  ),
);

// The archive's recipe book of a language (the portal's docs/crafting.md → The
// data), read only on the server: the recipe tools' endpoints cut it, a
// station or an item's card at a time, and the pages render their first view
// from the same cuts. `recipes[i]` is `LINES[i]`. An item is named in the
// language, pictured, linked to its row, and carries `sells`, what a trader
// pays; a recipe carries its `upgrades` and the facts the tables show: its
// `biome` and its `season`, already in words.
const BOOKS = new Map<string, Book>();
export function recipeBook(locale: string): Book {
  const known = BOOKS.get(locale);
  if (known) {
    return known;
  }
  const name = namesOf(locale);
  const intl = intlOf(locale);
  const items: Book["items"] = {};
  const made = new Set(LINES.map((l) => l.out));
  const item = (key: string) => {
    if (items[key]) {
      return;
    }
    const href = recipeHref(key);
    const sheet = SHEET_OF.get(key);
    const value = sellValue(key);
    items[key] = {
      name:
        key === HAND
          ? intl.format("pages.crafting.noStation")
          : name(ENGLISH.get(key) ?? key),
      ...(sheet !== undefined
        ? {
            icon: {
              sheet: SHEET_NAMES[sheet],
              tile: SHEETS[SHEET_NAMES[sheet]][key],
            },
          }
        : {}),
      ...(href ? { href: `${BASE_PATH}${localePath(locale, href)}` } : {}),
      ...(made.has(key) ? {} : { raw: true }),
      ...(value !== undefined ? { facts: { sells: value } } : {}),
    };
  };
  const part = ([key, n]: [string, number | null]): Option => {
    item(key);
    return { item: key, n };
  };
  const recipes = LINES.map((l): Recipe => {
    const options = l.in.map(part);
    item(l.out);
    item(l.at);
    if (l.near) {
      item(l.near);
    }
    const season = seasonNote(l.season, intl);
    return {
      out: [{ item: l.out, n: l.n }],
      // One ingredient of several choices, or one ingredient a choice.
      in: l.oneOf ? [{ any: options }] : options.map((o) => ({ any: [o] })),
      at: [l.at],
      ...(l.near ? { near: [l.near] } : {}),
      ...(l.level ? { level: l.level } : {}),
      ...(l.steps?.length
        ? {
            upgrades: l.steps.map((s) => ({
              quality: s.quality,
              level: s.level,
              in: ingredients(s.resources).map((x) => ({ any: [part(x)] })),
            })),
          }
        : {}),
      facts: {
        biome: l.biome ?? "elsewhere",
        ...(season ? { season } : {}),
      },
    };
  });
  const book: Book = {
    recipes,
    items,
    sheets: Object.fromEntries(
      SHEET_NAMES.map((s) => [
        s,
        { src: `/icons/${s}.png`, columns: icons.columns },
      ]),
    ),
  };
  BOOKS.set(locale, book);
  return book;
}

// The stations of a recipe page, as their slugs, in the page's order.
export const stationSlugs = (kind: RecipeKind) =>
  stationsOf(kind).map(stationSlug);

// Whether the section publishes this language: an endpoint answers no other.
const published = (locale: string) => PUBLISHED.some((l) => l === locale);

// One station's table of a recipe page: its recipes by the biome the item
// belongs to in the run's order, then by the item's English name, with only
// the items and sheets they name. Null for a station the page does not have
// or a language the section does not publish.
export function recipeSlice(
  kind: RecipeKind,
  slug: string,
  locale: string,
): Book | null {
  const station = stationsOf(kind).find((s) => stationSlug(s) === slug);
  if (station === undefined || !published(locale)) {
    return null;
  }
  const book = recipeBook(locale);
  const rows = LINES.flatMap((l, i) => (l.page === station ? [i] : [])).sort(
    (a, b) =>
      BIOMES.indexOf(biomeOf(LINES[a])) - BIOMES.indexOf(biomeOf(LINES[b])) ||
      (ENGLISH.get(LINES[a].out) ?? LINES[a].out).localeCompare(
        ENGLISH.get(LINES[b].out) ?? LINES[b].out,
      ),
  );
  return sliceOf(
    book,
    rows.map((i) => book.recipes[i]),
  );
}

// An item's card: its tree, its first makers and users, and how many more
// (`cardSlice` of the shared book module). Null for a key the book lacks or a
// language the section does not publish.
export function itemCard(id: string, locale: string): CardSlice | null {
  if (!published(locale)) {
    return null;
  }
  const book = recipeBook(locale);
  return book.items[id] ? cardSlice(book, id) : null;
}

// The book a page sends: every recipe (`only` keeps those that make the keys
// given and what lies under them, for a guide's figure, which opens no
// window), its items named in the page's language and linked to their rows.
// `rows` are the items the page's own rows draw; they come first.
export async function craftData(props: {
  rows: Iterable<string>;
  only?: boolean;
}): Promise<CraftData> {
  const name = await gameNames();
  const intl = await serverIntl();
  const locale = await lang();
  const down = below(props.rows);
  const lines = props.only ? LINES.filter((l) => down.has(l.out)) : LINES;
  const homes: string[] = [];
  const homeAt = (page: string) => {
    const path = `${BASE_PATH}${localePath(locale, page)}`;
    if (!homes.includes(path)) {
      homes.push(path);
    }
    return homes.indexOf(path);
  };
  const index = new Map<string, number>();
  const items: ItemRow[] = [];
  const at = (key: string) => {
    let i = index.get(key);
    if (i === undefined) {
      i = items.length;
      index.set(key, i);
      // A row's address is its page and its id (`recipes.ts`).
      const [page, row] = recipeHref(key)?.split("#") ?? [];
      const sheet = SHEET_OF.get(key);
      items.push([
        key,
        key === HAND
          ? intl.format("pages.crafting.noStation")
          : name(ENGLISH.get(key) ?? key),
        sheet ?? -1,
        sheet === undefined ? 0 : SHEETS[SHEET_NAMES[sheet]][key],
        page ? homeAt(page) : -1,
        row && row !== key.toLowerCase() ? row : "",
      ]);
    }
    return i;
  };
  // A page's own items come first, even one no recipe names (a boss's
  // summon).
  down.forEach(at);
  const recipes = lines.map((l): RecipeRow => [
    at(l.out),
    l.n,
    l.in.flatMap(([k, n]) => [at(k), n]),
    at(l.at),
    l.near ? at(l.near) : -1,
    l.level ?? 0,
    l.oneOf ? 1 : 0,
  ]);
  return {
    items,
    recipes,
    homes,
    sheets: SHEET_NAMES,
    columns: icons.columns,
  };
}
