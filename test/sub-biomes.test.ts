// The biome guides' sub-biome tables (valheim-site#40): every sub-biome the
// Valheim generator gives a share for has a name and a line in English (the
// translations test holds the other languages to it), and every share is a
// per cent.

import { expect, it } from "vitest";

import { MESSAGES } from "@/lib/i18n";
import subBiomes from "@/lib/valheim/sub-biomes.json";
import { flattenMessages } from "@seed-archive/ui/localization";

const EN = flattenMessages(MESSAGES.en);
const ROWS = Object.values(subBiomes).flat() as [string, number][];

it("names and describes every sub-biome", () => {
  const missing = ROWS.flatMap(([key]) =>
    [`name.${key}`, `what.${key}`]
      .map((id) => `pages.subBiomes.${id}`)
      .filter((id) => !(id in EN)),
  );
  expect(missing).toEqual([]);
});

it("keeps every share a per cent", () => {
  const wrong = ROWS.filter(([, share]) => share < 0 || share > 100);
  expect(wrong).toEqual([]);
});

// The six bosses whose guide draws the table.
it.each(["eikthyr", "theElder", "bonemass", "moder", "yagluth", "theQueen"])(
  "has the sub-biomes of %s",
  (boss) => {
    const rows = subBiomes[boss as keyof typeof subBiomes];
    expect(rows.length).toBeGreaterThan(2);
  },
);
