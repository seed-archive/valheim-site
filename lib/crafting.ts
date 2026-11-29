import type {
  Book,
  Choose,
  Item,
  Recipe,
  Sheet,
} from "@seed-archive/ui/crafting";

// Valheim's recipes in the archive's shared recipe shape
// (`@seed-archive/ui/crafting`, the portal's docs/crafting.md), built in the
// browser from the compact arrays a page sends (`lib/valheim/craft-book.ts`
// writes them on the server).

// An item: its key, its name in the page's language, its sheet (an index into
// `sheets`, −1 for none) and tile, the page of its row (an index into
// `homes`, −1 for none) and the row's id there ("" when it is the key in
// lower case, as almost every row's is).
export type ItemRow = [
  key: string,
  name: string,
  sheet: number,
  tile: number,
  home: number,
  row: string,
];

// A recipe, every item an index into `items`: the product and how many one
// craft gives; the ingredients as pairs of item and amount (null where the
// game does not say, a converter's fuel loaded per batch); the station or the
// tool; the station that must stand near (−1 for none); the station's level
// (0 for none).
export type RecipeRow = [
  out: number,
  n: number,
  ins: (number | null)[],
  at: number,
  near: number,
  level: number,
];

export type CraftData = {
  items: ItemRow[];
  recipes: RecipeRow[];
  // The full addresses of the pages that hold the rows.
  homes: string[];
  // The Valheim generator's picture sheets, one a group (`icons.json`).
  sheets: string[];
  columns: number;
  // The sheets the page's own rows draw: their items and everything under
  // them down to what you gather, never what they go into.
  down: number[];
};

// How deep a full tree goes: our own choice, deeper than the game's longest
// chain down to what you gather (eight steps, the portal's docs/crafting.md).
export const FULL_DEPTH = 10;

const NONE = -1;

const recipeOf = (row: RecipeRow, key: (i: number) => string): Recipe => {
  const [out, n, ins, at, near, level] = row;
  const parts: Recipe["in"] = [];
  for (let i = 0; i < ins.length; i += 2) {
    parts.push({ any: [{ item: key(ins[i] as number), n: ins[i + 1] }] });
  }
  return {
    out: [{ item: key(out), n }],
    in: parts,
    at: [key(at)],
    ...(near !== NONE ? { near: [key(near)] } : {}),
    ...(level ? { level } : {}),
  };
};

// The book of a page: every recipe and its items, named in the page's
// language, pictured from the Valheim generator's sheets, each linking to its
// row. What no recipe makes is gathered, dropped or bought: a tree stops.
export function toBook(data: CraftData): Book {
  const key = (i: number) => data.items[i][0];
  const recipes = data.recipes.map((row) => recipeOf(row, key));
  const made = new Set(data.recipes.map((row) => row[0]));
  const items: Record<string, Item> = {};
  data.items.forEach(([id, name, sheet, tile, home, row], i) => {
    items[id] = {
      name,
      ...(sheet !== NONE
        ? { icon: { sheet: data.sheets[sheet], tile } }
        : {}),
      ...(home !== NONE
        ? { href: `${data.homes[home]}#${row || id.toLowerCase()}` }
        : {}),
      ...(made.has(i) ? {} : { raw: true }),
    };
  });
  return { recipes, items };
}

// The sheets of a page's rows (down to what you gather), and of its item
// window, which also draws what an item goes into: a sheet is fetched only
// when a picture on it is drawn, so the step up loads when a window opens.
export function sheetsOf(data: CraftData): {
  page: Record<string, Sheet>;
  card: Record<string, Sheet>;
} {
  const sheet = (name: string): Sheet => ({
    src: `/icons/${name}.png`,
    columns: data.columns,
  });
  return {
    page: Object.fromEntries(
      data.down.map((i) => [data.sheets[i], sheet(data.sheets[i])]),
    ),
    card: Object.fromEntries(data.sheets.map((s) => [s, sheet(s)])),
  };
}

// Which recipe makes an item in a tree: Valheim has one for almost every item;
// the book lists an item's own recipe first, then the conversion the Valheim
// generator prefers (copper from its ore before its scrap).
export const choose: Choose = (_item, recipes) => recipes[0];
