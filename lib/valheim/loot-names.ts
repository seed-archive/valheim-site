import crafting from "@/lib/valheim/crafting.json";
import names from "@/lib/valheim/generator.json";
import materials from "@/lib/valheim/materials.json";

// The catalogue's English names of the items the generator's loot can hold:
// the materials and the crafted gear, by game key. The map's page reads them
// on the server and hands the loot panel this table alone, never the two
// catalogue files (#107). An item missing here is named by
// `pages.map.loot.items.<key>` in the messages, or keeps its game key.
const CATALOGUE = new Map<string, string>([
  ...crafting.gear.map((g) => [g.key, g.name] as [string, string]),
  ...(materials as { key: string; name: string }[]).map(
    (m) => [m.key, m.name] as [string, string],
  ),
]);

export const LOOT_NAMES: Record<string, string> = Object.fromEntries(
  names.lootItems.flatMap((key) => {
    const name = CATALOGUE.get(key);
    return name === undefined ? [] : [[key, name]];
  }),
);
