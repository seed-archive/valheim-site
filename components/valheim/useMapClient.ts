"use client";

import { useState, useSyncExternalStore } from "react";

import { MapClient } from "@seed-archive/map/client";
import { moduleUrl } from "@/lib/site";

// The Valheim generator's workers for one component: started when it mounts,
// closed when it unmounts, null on the server and before the first mount.
// What the workers answer lives in TanStack queries, not here: the client is
// the browser's own resource, not server data.
export function useMapClient(workers?: number): MapClient | null {
  const [store] = useState(() => {
    let client: MapClient | null = null;
    return {
      subscribe(notify: () => void) {
        client = new MapClient(moduleUrl(), workers);
        notify();
        return () => {
          client!.close();
          client = null;
        };
      },
      get: () => client,
    };
  });
  return useSyncExternalStore(store.subscribe, store.get, () => null);
}
