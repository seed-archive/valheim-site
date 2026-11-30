import { MenuIndex } from "@/components/archive/MenuIndex";
import { pageMetadata } from "@/lib/metadata";

export function generateMetadata() {
  return pageMetadata("pages.guides.meta.challenges", "/guides/challenges");
}

// The Challenges section's contents page: its guides, each in a sentence.
export default function ChallengesPage() {
  return <MenuIndex href="/guides/challenges" />;
}
