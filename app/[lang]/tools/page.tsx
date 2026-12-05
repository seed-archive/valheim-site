import { MessagesProvider } from "@seed-archive/ui/localization";

import { MenuIndex } from "@/components/archive/MenuIndex";
import { indexLines } from "@/lib/guides";
import { messagesOf } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/metadata";

export function generateMetadata() {
  return pageMetadata("pages.tools.meta", "/tools");
}

// The tools' index: their groups as headings, every tool in a sentence.
export default async function ToolsPage() {
  return (
    <MessagesProvider messages={await messagesOf(indexLines("/tools"))}>
      <MenuIndex href="/tools" />
    </MessagesProvider>
  );
}
