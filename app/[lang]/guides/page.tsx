import { MenuIndex } from "@/components/archive/MenuIndex";
import { pageMetadata } from "@/lib/metadata";

export function generateMetadata() {
  return pageMetadata("pages.guides.meta.index", "/guides");
}

// The guides' index: their sections, each a link to its own page, and every
// guide in a sentence.
export default function GuidesPage() {
  return <MenuIndex href="/guides" />;
}
