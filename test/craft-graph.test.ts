// The craft tree's page sends the browser its data cut to what the graph
// reaches (#91): the graph built from the cut data must be the graph built
// from the whole file, and the cut must leave out what nothing reaches.

import { describe, expect, it } from "vitest";

import {
  type CraftGraph,
  craftGraph,
  forBrowser,
  offersOf,
} from "@/components/tools/craft/graph";
import tree from "@/lib/valheim/craft-tree.json";
import traders from "@/lib/valheim/traders.json";

const whole = craftGraph({ ...tree, offers: offersOf(traders) });
const cutData = forBrowser(tree, traders);
const cut = craftGraph(cutData);

// Every vertex on, each item at its highest quality.
const allOn = (g: CraftGraph) => {
  const on = new Set(g.GRAPH.keys());
  const quality = new Map(
    [...on].map((k) => [k, g.recipes[k]?.maxQuality ?? 1]),
  );
  return { on, quality };
};

// The graph as plain values, so two builds compare by value.
const vertices = (g: CraftGraph) =>
  Object.fromEntries(
    [...g.GRAPH.entries()].sort(([a], [b]) => a.localeCompare(b)),
  );
const groups = (g: CraftGraph) =>
  Object.fromEntries(
    [...g.GROUP_OF.entries()].map(([k, group]) => [k, group.id]).sort(),
  );

describe("the craft tree from the cut data", () => {
  it("has the same vertices, bands, depths and edges", () => {
    const expected = vertices(whole);
    const actual = vertices(cut);
    expect(actual).toEqual(expected);
  });

  it("groups the same gear", () => {
    const expected = groups(whole);
    const actual = groups(cut);
    expect(actual).toEqual(expected);
  });

  it("switches on the same vertices at first", () => {
    const expected = [...whole.DEFAULT_ON].sort();
    const actual = [...cut.DEFAULT_ON].sort();
    expect(actual).toEqual(expected);
  });

  it("sums the same raw materials with everything on at its highest quality", () => {
    const { on, quality } = allOn(whole);
    const expected = Object.fromEntries(whole.rawTotals(on, quality));
    const actual = Object.fromEntries(cut.rawTotals(on, quality));
    expect(actual).toEqual(expected);
  });

  it("reaches the same quality for every item with everything on", () => {
    const { on } = allOn(whole);
    const expected = [...on].map((k) => whole.maxQualityWith(k, on));
    const actual = [...on].map((k) => cut.maxQualityWith(k, on));
    expect(actual).toEqual(expected);
  });

  it("names every vertex and raw material the same", () => {
    const { on, quality } = allOn(whole);
    const keys = [...on, ...whole.rawTotals(on, quality).keys()];
    const expected = keys.map(whole.nameOf);
    const actual = keys.map(cut.nameOf);
    expect(actual).toEqual(expected);
  });
});

describe("the cut data", () => {
  it("leaves out pieces, recipes and items the graph never reaches", () => {
    const counts = (d: { pieces: object; recipes: object; items: object }) =>
      [d.pieces, d.recipes, d.items].map((x) => Object.keys(x).length);
    const [pieces, recipes, items] = counts(cutData);
    const [allPieces, allRecipes, allItems] = counts(tree);
    expect(pieces).toBeLessThan(allPieces);
    expect(recipes).toBeLessThan(allRecipes);
    expect(items).toBeLessThan(allItems);
  });

  it("keeps only the fields the graph reads", () => {
    const fields = Object.keys(Object.values(cutData.items)[0]).sort();
    expect(fields).toEqual(["biome", "name", "stack", "type", "weight"]);
  });
});
