import { SlotsFigure } from "@/components/guides/CraftFigure";
import { gameNames } from "@/lib/i18n/names";
import bosses from "@/lib/valheim/bosses.json";
import { craftData } from "@/lib/valheim/craft-book";

// What the Queen's gate takes is the Sealbreaker the fragments are made into;
// the Valheim generator records her offering as the fragments, the Sealbreaker's
// recipe, so her slot shows the Sealbreaker (the game's `DvergrKey`).
const MADE_INTO: Record<string, string> = { DvergrKeyFragment: "DvergrKey" };

// What each boss's altar takes, one slot a boss in the run's order, without the
// recipes under it (the owner, 2026-11-23: the page is about the keys, not
// the crafting).
export async function SummonTrees() {
  const name = await gameNames();
  const slots = bosses.flatMap((b) => {
    const s = b.summon;
    if (!s) {
      return [];
    }
    const item = MADE_INTO[s.item] ?? s.item;
    return [
      { item, n: MADE_INTO[s.item] ? 1 : s.count, title: name(b.name) },
    ];
  });
  const data = await craftData({
    rows: slots.map((s) => s.item),
    only: true,
  });
  return <SlotsFigure data={data} slots={slots} />;
}
