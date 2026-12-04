// The compact arrays a page sends become the shared recipe shape: a smelter's
// fuel stays a second ingredient, a fuel loaded per batch keeps no number, what
// no recipe makes is raw, and a row's address is its page and its id.

import { rawTotal, tree } from "@seed-archive/ui/crafting";
import { expect, it } from "vitest";

import { type CraftData, toBook } from "@/lib/crafting";

const DATA: CraftData = {
  items: [
    ["Bronze", "Bronze", 0, 3, 0, ""],
    ["Copper", "Copper", 0, 1, 0, ""],
    ["Tin", "Tin", 0, 2, -1, ""],
    ["CopperOre", "Copper Ore", 0, 4, 0, ""],
    ["Coal", "Coal", 0, 5, 0, ""],
    ["forge", "Forge", -1, 0, 1, ""],
    ["smelter", "Smelter", -1, 0, 1, ""],
    ["BarleyWineBase", "Barley Wine Base", -1, 0, 2, "barleywine"],
    ["FishRaw", "Raw Fish", 0, 6, 0, ""],
    ["Fish1", "Perch", 0, 7, 0, ""],
    ["Fish2", "Pike", 0, 8, 0, ""],
    ["preptable", "Food Preparation Table", -1, 0, 1, ""],
  ],
  recipes: [
    [0, 2, [1, 2, 2, 1], 5, -1, 1, 0],
    [1, 1, [3, 1, 4, 2], 6, -1, 0, 0],
    // Any one fish gutted at the table gives raw fish.
    [8, 1, [9, 1, 10, 1], 11, -1, 0, 1],
  ],
  homes: ["/valheim/en/database/materials/materials", "/valheim/en/x", "/m"],
  sheets: ["materials"],
  columns: 32,
};

it("builds the book", () => {
  const book = toBook(DATA);
  expect(book.recipes[0]).toEqual({
    out: [{ item: "Bronze", n: 2 }],
    in: [{ any: [{ item: "Copper", n: 2 }] }, { any: [{ item: "Tin", n: 1 }] }],
    at: ["forge"],
    level: 1,
  });
  expect(book.items.Copper.raw).toBeUndefined();
  expect(book.items.Tin.raw).toBe(true);
  expect(book.items.Tin.href).toBeUndefined();
  expect(book.items.Copper.href).toBe(
    "/valheim/en/database/materials/materials#copper",
  );
  expect(book.items.BarleyWineBase.href).toBe("/m#barleywine");
});

it("puts a recipe of any one ingredient into one choice", () => {
  const fish = toBook(DATA).recipes[2];
  expect(fish.in).toEqual([
    {
      any: [
        { item: "Fish1", n: 1 },
        { item: "Fish2", n: 1 },
      ],
    },
  ]);
  const total = rawTotal(tree(toBook(DATA), "FishRaw")).raw;
  expect(total).toHaveLength(1);
});

it("keeps a smelter's fuel as its second ingredient", () => {
  expect(toBook(DATA).recipes[1].in[1]).toEqual({
    any: [{ item: "Coal", n: 2 }],
  });
});

it("counts one forge craft down to what you gather, the smelter's coal included", () => {
  const total = rawTotal(tree(toBook(DATA), "Bronze")).raw;
  const byItem = Object.fromEntries(total.map((t) => [t.item, t.n]));
  expect(byItem).toEqual({ CopperOre: 2, Coal: 4, Tin: 1 });
});
