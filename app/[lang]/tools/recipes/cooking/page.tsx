import { RecipesPage } from "@/components/tools/recipes/RecipesPage";
import { pageMetadata } from "@/lib/metadata";
import { RecipeKind } from "@/lib/valheim/stations";

export function generateMetadata() {
  return pageMetadata("pages.recipes.cooking.meta", "/tools/recipes/cooking");
}

export default function CookingPage() {
  return <RecipesPage kind={RecipeKind.COOKING} />;
}
