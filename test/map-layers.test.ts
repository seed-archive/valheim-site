// The map's layers as a visitor switches them: every layer has its label and
// tooltip in every language, and the Deep North villages and the Charred
// Fortresses are layers of their own, each one checkbox (the owner,
// 2026-12-03), while the buildings layer keeps the Fuling and Draugr villages.

import { expect, it } from "vitest";

import { MESSAGES } from "@/lib/i18n";
import { MAP_SWITCHES } from "@/lib/valheim/switches";
import { flattenMessages } from "@seed-archive/ui/localization";

const OWN_LAYERS = ["northVillages", "charredFortresses"];
const LOCALES = Object.keys(MESSAGES) as (keyof typeof MESSAGES)[];

function layerSwitch(id: string) {
  return MAP_SWITCHES.find((s) => s.id === id);
}

const LABELS = MAP_SWITCHES.flatMap((s) => [
  `pages.map.layers.${s.id}`,
  `pages.map.layerHints.${s.id}`,
]);

for (const locale of LOCALES) {
  const messages = flattenMessages(MESSAGES[locale]);
  it.each(LABELS)(`${locale} has %s`, (id) => {
    expect(typeof messages[id]).toEqual("string");
  });
}

it.each(OWN_LAYERS)("%s is a layer of its own, on, with no switches", (id) => {
  const found = layerSwitch(id);
  expect(found?.id).toEqual(id);
  expect(found?.on).toEqual(undefined);
  expect(found?.children).toEqual(undefined);
});

it("the buildings layer holds the Fuling and Draugr villages alone", () => {
  const children = layerSwitch("buildings")?.children?.map((c) => c.id);
  expect(children).toEqual(["fulingVillages", "draugrVillages"]);
});
