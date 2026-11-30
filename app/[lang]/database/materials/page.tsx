import { MenuIndex } from "@/components/archive/MenuIndex";
import { pageMetadata } from "@/lib/metadata";

export function generateMetadata() {
  return pageMetadata(
    "pages.catalog.group.materials.meta",
    "/database/materials",
  );
}

// The Materials group's contents page: its pages, each in a sentence.
export default function MaterialsGroupPage() {
  return <MenuIndex href="/database/materials" />;
}
