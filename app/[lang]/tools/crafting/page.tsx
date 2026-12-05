import { RecipesPage } from "@/components/tools/recipes/RecipesPage";
import { pageMetadata } from "@/lib/metadata";
import { RecipeKind } from "@/lib/valheim/stations";

export function generateMetadata() {
  return pageMetadata("pages.recipes.crafting.meta", "/tools/crafting");
}

export default function CraftingPage() {
  return <RecipesPage kind={RecipeKind.CRAFTING} />;
}
