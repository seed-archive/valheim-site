import { MenuIndex } from "@/components/archive/MenuIndex";
import { pageMetadata } from "@/lib/metadata";

export function generateMetadata() {
  return pageMetadata("pages.catalog.group.gear.meta", "/database/gear");
}

// The Gear group's contents page: its pages, each in a sentence.
export default function GearGroupPage() {
  return <MenuIndex href="/database/gear" />;
}
