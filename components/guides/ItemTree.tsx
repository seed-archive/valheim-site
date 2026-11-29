import { ItemTreeFigure } from "@/components/guides/CraftFigure";
import { craftData } from "@/lib/valheim/craft-book";

// One item's recipe tree as a guide's figure, down to what you gather, with
// the raw total under it: the Mistlands' two tools for the cliffs, the feather
// cape or the grappling hook (the owner, 2026-11-23: one figure each, with its
// own sentence, so the two read as two recipes), a mead's base.
export async function ItemTree(props: { item: string }) {
  const data = await craftData({ rows: [props.item], only: true });
  return <ItemTreeFigure data={data} item={props.item} />;
}
