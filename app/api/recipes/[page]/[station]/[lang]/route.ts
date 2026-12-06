import { PUBLISHED } from "@/lib/i18n/locales";
import { recipeSlice, stationSlugs } from "@/lib/valheim/craft-book";
import { RecipeKind } from "@/lib/valheim/stations";

// One station's table of a recipe page in a language (the portal's
// docs/crafting.md → The data): a static file a station, built with the site.
// Any other address reaches the handler, which answers 404 itself (the kit's
// site-code → Every endpoint of a site).
export const dynamic = "force-static";
export const dynamicParams = true;

export function generateStaticParams() {
  return Object.values(RecipeKind).flatMap((page) =>
    stationSlugs(page).flatMap((station) =>
      PUBLISHED.map((lang) => ({ page, station, lang })),
    ),
  );
}

export async function GET(
  _: Request,
  props: { params: Promise<{ page: string; station: string; lang: string }> },
) {
  const { page, station, lang } = await props.params;
  const kind = Object.values(RecipeKind).find((k) => k === page);
  const slice = kind ? recipeSlice(kind, station, lang) : null;
  return slice ? Response.json(slice) : new Response(null, { status: 404 });
}
