// The recipe tools' endpoints (the portal's docs/crafting.md → The data): a
// station's slice holds exactly the rows the data puts on that station, named
// in the asked language; an item's card is that item's; a station another
// page owns is not found; the static files cover every station and item.

import { describe, expect, it } from "vitest";

import {
  GET as cardGet,
  generateStaticParams as cardParams,
} from "@/app/api/recipes/item/[id]/[lang]/route";
import {
  GET as stationGet,
  generateStaticParams as stationParams,
} from "@/app/api/recipes/[page]/[station]/[lang]/route";
import { PUBLISHED } from "@/lib/i18n/locales";
import type { Book, CardSlice } from "@seed-archive/ui/crafting/book";
import {
  CONVERSIONS,
  GEAR,
  PIECES,
  RecipeKind,
  stationSlug,
  stationsOf,
} from "@/lib/valheim/stations";

// What each station's table shows, straight from the Valheim generator's
// crafting data: a made item at its station, a piece at the station it needs
// near, a conversion at its converter.
const ROWS: [string, string | null][] = [
  ...GEAR.map((g): [string, string | null] => [g.key, g.station]),
  ...PIECES.map((b): [string, string | null] => [b.key, b.station]),
  ...CONVERSIONS.map((c): [string, string | null] => [c.to, c.stationName]),
];

async function station(page: string, slug: string, lang: string) {
  const params = Promise.resolve({ page, station: slug, lang });
  return stationGet(new Request("http://site"), { params });
}

async function card(id: string, lang: string) {
  const params = Promise.resolve({ id, lang });
  return cardGet(new Request("http://site"), { params });
}

describe("a station's slice", () => {
  const cases = Object.values(RecipeKind).flatMap((kind) =>
    stationsOf(kind).map((s) => [kind, s] as const),
  );

  it.each(cases)("%s / %s holds exactly the data's rows", async (kind, s) => {
    const response = await station(kind, stationSlug(s), "en");
    const slice: Book = await response.json();
    const shown = new Set(slice.recipes.map((r) => r.out[0].item));
    const expected = new Set(ROWS.filter(([, at]) => at === s).map(([k]) => k));
    expect(shown).toEqual(expected);
  });

  it("gives a recipe its ingredients and upgrades as the data has them", async () => {
    const sword = GEAR.find((g) => g.key === "SwordBronze")!;
    const response = await station(
      RecipeKind.CRAFTING,
      stationSlug(sword.station),
      "en",
    );
    const slice: Book = await response.json();
    const recipe = slice.recipes.find((r) => r.out[0].item === sword.key)!;
    const ingredients = recipe.in.map((i) => [i.any[0].item, i.any[0].n]);
    const expected = sword.resources
      .filter((r) => r.amount > 0)
      .map((r) => [r.key, r.amount]);
    expect(ingredients).toEqual(expected);
    const qualities = recipe.upgrades!.map((u) => u.quality);
    expect(qualities).toEqual(sword.upgrades.map((u) => u.quality));
  });

  it("names its items in the asked language", async () => {
    const sword = GEAR.find((g) => g.key === "SwordBronze")!;
    const slug = stationSlug(sword.station);
    const en: Book = await (
      await station(RecipeKind.CRAFTING, slug, "en")
    ).json();
    const ru: Book = await (
      await station(RecipeKind.CRAFTING, slug, "ru")
    ).json();
    expect(en.items[sword.key].name).toEqual(sword.name);
    expect(ru.items[sword.key].name).not.toEqual(sword.name);
  });

  it("is not found in a language the section does not publish", async () => {
    const slug = stationSlug(stationsOf(RecipeKind.CRAFTING)[0]);
    const foreign = await station(RecipeKind.CRAFTING, slug, "xx");
    expect(foreign.status).toEqual(404);
    const own = await station(RecipeKind.CRAFTING, slug, "es");
    expect(own.status).toEqual(200);
  });

  it("is not found for a page the section does not have", async () => {
    const slug = stationSlug(stationsOf(RecipeKind.CRAFTING)[0]);
    const response = await station("nopage", slug, "en");
    expect(response.status).toEqual(404);
  });

  it("is not found on a page that does not own the station", async () => {
    const slug = stationSlug(stationsOf(RecipeKind.COOKING)[0]);
    const foreign = await station(RecipeKind.CRAFTING, slug, "en");
    expect(foreign.status).toEqual(404);
    const own = await station(RecipeKind.COOKING, slug, "en");
    expect(own.status).toEqual(200);
  });
});

describe("an item's card", () => {
  it("is that item's, with its makers and the count left out", async () => {
    const response = await card("Bronze", "en");
    const slice: CardSlice = await response.json();
    expect(slice.id).toEqual("Bronze");
    // What makes bronze in the data: its own recipe, then every conversion
    // into it (one each, though a station may list one twice).
    const bronze = GEAR.find((g) => g.key === "Bronze")!;
    const conversions = new Set(
      CONVERSIONS.filter((c) => c.to === "Bronze").map(
        (c) => c.station + c.from,
      ),
    );
    const makers = slice.recipes.filter((r) =>
      r.out.some((o) => o.item === "Bronze"),
    );
    expect(makers).toHaveLength(1 + conversions.size);
    const ingredients = makers[0].in.map((i) => i.any[0].item);
    expect(ingredients).toEqual(bronze.resources.map((r) => r.key));
    expect(slice.more.makers).toEqual(0);
  });

  it("is not found for a key the book lacks", async () => {
    const response = await card("NoSuchItem", "en");
    expect(response.status).toEqual(404);
  });

  it("is not found in a language the section does not publish", async () => {
    const foreign = await card("Bronze", "xx");
    expect(foreign.status).toEqual(404);
    const own = await card("Bronze", "de");
    expect(own.status).toEqual(200);
  });
});

describe("the static files", () => {
  it("cover every station of both pages in every language", () => {
    const params = stationParams();
    const expected = Object.values(RecipeKind).flatMap(
      (kind) => stationsOf(kind).length * PUBLISHED.length,
    );
    expect(params).toHaveLength(expected.reduce((a, b) => a + b, 0));
  });

  it("cover every item a table shows, in every language", () => {
    const params = cardParams();
    const ids = new Set(params.map((p) => p.id));
    const missing = ROWS.map(([k]) => k).filter((k) => !ids.has(k));
    expect(missing).toEqual([]);
    expect(params).toHaveLength(ids.size * PUBLISHED.length);
  });
});
