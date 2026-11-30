import { MenuIndex } from "@/components/archive/MenuIndex";
import { pageMetadata } from "@/lib/metadata";

export function generateMetadata() {
  return pageMetadata("pages.tools.meta", "/tools");
}

// The tools' index: every tool of the section in a sentence.
export default function ToolsPage() {
  return <MenuIndex href="/tools" />;
}
