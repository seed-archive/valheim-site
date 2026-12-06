import { DEFAULT_LOCALE, PUBLISHED } from "@/lib/i18n/locales";
import { itemCard, recipeBook } from "@/lib/valheim/craft-book";

// An item's card in a language (the portal's docs/crafting.md → The data):
// its tree, its first makers and users, and how many more. A static file an
// item, built with the site; every language holds the same items. Any other
// address reaches the handler, which answers 404 itself (the kit's site-code →
// Every endpoint of a site).
export const dynamic = "force-static";
export const dynamicParams = true;

export function generateStaticParams() {
  const ids = Object.keys(recipeBook(DEFAULT_LOCALE).items);
  return ids.flatMap((id) => PUBLISHED.map((lang) => ({ id, lang })));
}

export async function GET(
  _: Request,
  props: { params: Promise<{ id: string; lang: string }> },
) {
  const { id, lang } = await props.params;
  const card = itemCard(id, lang);
  return card ? Response.json(card) : new Response(null, { status: 404 });
}
