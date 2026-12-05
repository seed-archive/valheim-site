import { MessagesProvider } from "@seed-archive/ui/localization";

import { MenuIndex } from "@/components/archive/MenuIndex";
import { indexLines } from "@/lib/guides";
import { messagesOf } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/metadata";

export function generateMetadata() {
  return pageMetadata("pages.guides.meta.index", "/guides");
}

// The guides' index: their groups as headings, every guide in a sentence.
export default async function GuidesPage() {
  return (
    <MessagesProvider messages={await messagesOf(indexLines("/guides"))}>
      <MenuIndex href="/guides" />
    </MessagesProvider>
  );
}
