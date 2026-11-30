import { MenuIndex } from "@/components/archive/MenuIndex";
import { pageMetadata } from "@/lib/metadata";

export function generateMetadata() {
  return pageMetadata("pages.guides.meta.biomes", "/guides/biomes");
}

// The Biomes section's contents page: its guides, each in a sentence.
export default function BiomesPage() {
  return <MenuIndex href="/guides/biomes" />;
}
