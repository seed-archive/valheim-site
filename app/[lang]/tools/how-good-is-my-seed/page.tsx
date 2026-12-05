import { Suspense } from "react";
import { MessagesProvider } from "@seed-archive/ui/localization";

import { SeedRating } from "@/components/tools/seed/SeedRating";
import { messagesOf } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/metadata";

export function generateMetadata() {
  return pageMetadata("pages.seedRating.meta", "/tools/how-good-is-my-seed");
}

export default async function SeedRatingPage() {
  // The seed is read from the address, which is known only in the browser.
  return (
    <MessagesProvider
      messages={await messagesOf(["pages.seedRating", "pages.map"])}
    >
      <Suspense>
        <SeedRating />
      </Suspense>
    </MessagesProvider>
  );
}
