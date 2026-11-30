import { MenuIndex } from "@/components/archive/MenuIndex";
import { pageMetadata } from "@/lib/metadata";

export function generateMetadata() {
  return pageMetadata("pages.catalog.group.food.meta", "/database/food");
}

// The Food and drink group's contents page: its pages, each in a sentence.
export default function FoodGroupPage() {
  return <MenuIndex href="/database/food" />;
}
