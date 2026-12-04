import Box from "@mui/material/Box";
import type { ReactNode } from "react";

import { SlotTile, type SlotTileProps } from "@seed-archive/ui/slot-tile";

import { BASE_PATH } from "@/lib/site";
import icons from "@/lib/valheim/icons.json";

// One sheet a group, the Valheim generator's (buildings with buildings,
// weapons with weapons, resources with resources): an icon is drawn from its
// group's sheet, so a page makes the browser fetch only the sheets it uses.
const SHEETS = icons.sheets as Record<string, Record<string, number>>;
const GROUP_OF = new Map(
  Object.entries(SHEETS).flatMap(([group, tiles]) =>
    Object.keys(tiles).map((key) => [key, group] as const),
  ),
);

// An item's count for its slot's badge: shown only above one, never "1" (the
// portal's docs/crafting.md → The recipe tool, rule 5). The game's counts stay
// under a thousand, which every language of the section writes the same way.
export const count = (n: number) => (n > 1 ? String(n) : undefined);

// An item's slot: its tile on its group's sheet, and the badge's amount.
export function slotOf(item: string, amount?: string): SlotTileProps {
  const group = GROUP_OF.get(item);
  return {
    basePath: BASE_PATH,
    tile: group ? SHEETS[group][item] : undefined,
    sprite: {
      src: `/icons/${group ?? "materials"}.png`,
      columns: icons.columns,
    },
    amount,
  };
}

// An item or a piece with its inventory slot before its name, in one row; an
// amount stands on the slot's badge, never after the name.
export function ItemIcon(props: {
  item: string;
  amount?: string;
  children?: ReactNode;
}) {
  return (
    <Box
      component="span"
      sx={{ display: "inline-flex", alignItems: "center", gap: 1, mr: 1.5 }}
    >
      <SlotTile {...slotOf(props.item, props.amount)} />
      <span>{props.children}</span>
    </Box>
  );
}
