import { MenuIndex } from "@/components/archive/MenuIndex";
import { pageMetadata } from "@/lib/metadata";

export function generateMetadata() {
  return pageMetadata("pages.catalog.group.world.meta", "/database/world");
}

// The World group's contents page: its pages, each in a sentence.
export default function WorldPage() {
  return <MenuIndex href="/database/world" />;
}
