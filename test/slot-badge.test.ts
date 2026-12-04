// An amount stands on the slot's badge only above one (the portal's
// docs/crafting.md → The recipe tool, rule 5): "1" never shows.

import { expect, it } from "vitest";

import { count } from "@/components/catalog/ItemIcon";

it.each([
  [1, undefined],
  [2, "2"],
  [20, "20"],
])("writes a count of %i on the badge as %s", (n, badge) => {
  const shown = count(n);
  expect(shown).toEqual(badge);
});
