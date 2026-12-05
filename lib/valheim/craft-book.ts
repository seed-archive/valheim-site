import { lang } from "next/root-params";

import type { CraftData, ItemRow, RecipeRow } from "@/lib/crafting";
import { localePath } from "@/lib/i18n/locales";
import { gameNames } from "@/lib/i18n/names";
import { serverIntl } from "@/lib/i18n/server";
import { BASE_PATH } from "@/lib/site";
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

type Line = {
  out: string;
  n: number;
  in: [string, number | null][];
  at: string;
  near?: string;
  level?: number;
  // Any one of the ingredients makes it (the Valheim generator's `oneOf`).
  oneOf?: boolean;
};

type Resource = { key: string; amount: number };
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
