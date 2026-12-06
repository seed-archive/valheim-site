import { Suspense } from "react";
import { MessagesProvider } from "@seed-archive/ui/localization";

import { MapScreen } from "@/components/valheim/MapScreen";
import { messagesOf } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/metadata";
import { LOOT_NAMES } from "@/lib/valheim/loot-names";

export function generateMetadata() {
  return pageMetadata("pages.map.meta", "/tools/map");
}

export default async function MapPage() {
  // The map reads its seed from the address, which is known only in the
  // browser.
  return (
    <MessagesProvider messages={await messagesOf(["pages.map"])}>
      <Suspense>
        <MapScreen lootNames={LOOT_NAMES} />
      </Suspense>
    </MessagesProvider>
  );
}
