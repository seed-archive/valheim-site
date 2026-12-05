import { MessagesProvider } from "@seed-archive/ui/localization";

import { MenuIndex } from "@/components/archive/MenuIndex";
import { indexLines } from "@/lib/guides";
import { messagesOf } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/metadata";

export function generateMetadata() {
  return pageMetadata("pages.catalog.meta", "/database");
}

// The database's index: its groups as headings, every page in a sentence.
export default async function CatalogPage() {
  return (
    <MessagesProvider messages={await messagesOf(indexLines("/database"))}>
      <MenuIndex href="/database" />
    </MessagesProvider>
  );
}
