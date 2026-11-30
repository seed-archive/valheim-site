// What a break at the Forge of Potential gives back (Valheim 1.0.30 on, the
// game's `InventoryGui`): of each material, `Mathf.RoundToInt` of the sum of
// its amount at every level from 1 to the item's level, times the idols'
// `m_breakReturnIngreientsAmount`, the 32-bit float 0.65.

import { expect, it } from "vitest";

import { breakReturn, breakSum } from "@/lib/valheim/forge";

it.each([
  // 20 to craft, 10 a level: 20, 10, 20, 40 at levels 1–4 (the step is 4 at
  // level 4), 90 in all; 90 × 0.65 = 58.5 by hand, 58.499… in the game's
  // float, so 58.
  [{ amount: 20, perLevel: 10 }, 4, 90, 58],
  // 10 and 20: 30 in all at level 2; 19.5 in the game's float too, and a half
  // rounds to the even 20 (the old rule gave ceil(30 × 0.35) = 11).
  [{ amount: 10, perLevel: 20 }, 2, 30, 20],
  // A forge level counts by the workbench's rule: level 5's step is 4.5, so
  // 20 + 10 + 20 + 40 + 45 = 135; × 0.65 = 87.75, so 88.
  [{ amount: 20, perLevel: 10 }, 5, 135, 88],
])(
  "an item at %j, level %i, counts %i and gives back %i",
  (r, level, sum, back) => {
    const counted = breakSum(r, level);
    const returned = breakReturn(r, level);
    expect(counted).toEqual(sum);
    expect(returned).toEqual(back);
  },
);
