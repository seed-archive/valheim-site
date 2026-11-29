import type { ReactNode } from "react";

import { CraftingScope } from "@/components/catalog/Crafting";
import { materialFacts } from "@/components/catalog/MaterialFacts";
import { gameNames } from "@/lib/i18n/names";
import { below, craftData } from "@/lib/valheim/craft-book";

// A catalogue page's recipe book, read on the server and sent once: every
// recipe, so an item's window lists all it goes into; the page's pictures down
// to what you gather from its `rows`; and, for every raw material under them,
// where it is found.
export async function CraftingBook(props: {
  rows: string[];
  children: ReactNode;
}) {
  const name = await gameNames();
  const data = await craftData({ rows: props.rows });
  const facts = await materialFacts(below(props.rows), name);
  return (
    <CraftingScope data={data} facts={facts}>
      {props.children}
    </CraftingScope>
  );
}
