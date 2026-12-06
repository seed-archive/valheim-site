// An item's count for its slot's badge: shown only above one, never "1" (the
// portal's docs/crafting.md → The recipe tool, rule 5); none where the game
// gives no number. The game's counts stay under a thousand, which every
// language of the section writes the same way.
export const count = (n: number | null) =>
  n !== null && n > 1 ? String(n) : undefined;
