import { MenuIndex } from "@/components/archive/MenuIndex";
import { pageMetadata } from "@/lib/metadata";

export function generateMetadata() {
  return pageMetadata("pages.catalog.group.base.meta", "/database/base");
}

// The Your base group's contents page: its pages, each in a sentence.
export default function BaseGroupPage() {
  return <MenuIndex href="/database/base" />;
}
