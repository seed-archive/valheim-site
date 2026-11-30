import { MenuIndex } from "@/components/archive/MenuIndex";
import { pageMetadata } from "@/lib/metadata";

export function generateMetadata() {
  return pageMetadata("pages.guides.meta.basics", "/guides/basics");
}

// The Basics section's contents page: its guides, each in a sentence.
export default function BasicsPage() {
  return <MenuIndex href="/guides/basics" />;
}
