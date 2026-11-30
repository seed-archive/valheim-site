import { MenuIndex } from "@/components/archive/MenuIndex";
import { pageMetadata } from "@/lib/metadata";

export function generateMetadata() {
  return pageMetadata("pages.catalog.meta", "/database");
}

// The database's index: its groups, each a link to the group's own page, and
// every page in a sentence.
export default function CatalogPage() {
  return <MenuIndex href="/database" />;
}
