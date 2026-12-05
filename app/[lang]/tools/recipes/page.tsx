import { MenuIndex } from "@/components/archive/MenuIndex";
import { pageMetadata } from "@/lib/metadata";

export function generateMetadata() {
  return pageMetadata("pages.recipes.meta", "/tools/recipes");
}

// Tools → Recipes, the group over Crafting and Cooking (the portal's
// docs/crafting.md → The recipe tool, rule 1): the shared index page.
export default function RecipesIndex() {
  return <MenuIndex href="/tools/recipes" />;
}
