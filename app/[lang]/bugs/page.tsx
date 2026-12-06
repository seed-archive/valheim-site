import { MessagesProvider } from "@seed-archive/ui/localization";

import { BugsPage } from "@/components/bugs/BugsPage";
import { messagesOf } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/metadata";

export function generateMetadata() {
  return pageMetadata("pages.bugs.meta", "/bugs");
}

export default async function Bugs() {
  return (
    <MessagesProvider messages={await messagesOf(["pages.bugs"])}>
      <BugsPage />
    </MessagesProvider>
  );
}
