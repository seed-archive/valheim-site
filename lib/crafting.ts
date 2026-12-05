import type { Book, Item, Recipe, Sheet } from "@seed-archive/ui/crafting";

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
// (0 for none); 1 when any one of the ingredients makes it (the game's
// `m_requireOnlyOneIngredient`: any fish at the food preparation table), else 0.
export type RecipeRow = [
  out: number,
  n: number,
  ins: (number | null)[],
  at: number,
  near: number,
  level: number,
  oneOf: number,
];

export type CraftData = {
  items: ItemRow[];
  recipes: RecipeRow[];
  // The full addresses of the pages that hold the rows.
  homes: string[];
  // The Valheim generator's picture sheets, one a group (`icons.json`).
  sheets: string[];
  columns: number;
};

const NONE = -1;

const recipeOf = (row: RecipeRow, key: (i: number) => string): Recipe => {
  const [out, n, ins, at, near, level, oneOf] = row;
  const options: Recipe["in"][number]["any"] = [];
  for (let i = 0; i < ins.length; i += 2) {
    options.push({ item: key(ins[i] as number), n: ins[i + 1] });
  }
  // One ingredient of several choices, or one ingredient a choice.
  const parts: Recipe["in"] = oneOf
    ? [{ any: options }]
    : options.map((o) => ({ any: [o] }));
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
      ...(sheet !== NONE ? { icon: { sheet: data.sheets[sheet], tile } } : {}),
      ...(home !== NONE
        ? { href: `${data.homes[home]}#${row || id.toLowerCase()}` }
        : {}),
      ...(made.has(i) ? {} : { raw: true }),
    };
  });
  return { recipes, items };
}

// Every picture sheet of the Valheim generator: a sheet is a CSS background,
// fetched only when a picture on it is drawn, so what an item goes into loads
// when its card opens. The tree takes an item's first recipe, so the book
// lists an item's own recipe first, then the conversion the Valheim generator
// prefers (copper from its ore before its scrap).
export function sheetsOf(data: CraftData): Record<string, Sheet> {
  return Object.fromEntries(
    data.sheets.map((s) => [
      s,
      { src: `/icons/${s}.png`, columns: data.columns },
    ]),
  );
}
