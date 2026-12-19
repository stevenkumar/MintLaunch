"use client";

import { useSyncExternalStore } from "react";

/**
 * Live `navigator.onLine`, SSR-safe.
 *
 * `useSyncExternalStore` is the React-blessed way to read an external store:
 * no setState inside an effect (which `react-hooks/set-state-in-effect`
 * rejects), and `getServerSnapshot` keeps the first server render stable.
 */

function subscribe(onStoreChange: () => void): () => void {
  window.addEventListener("online", onStoreChange);
  window.addEventListener("offline", onStoreChange);
  return () => {
    window.removeEventListener("online", onStoreChange);
    window.removeEventListener("offline", onStoreChange);
  };
}

function getSnapshot(): boolean {
  return navigator.onLine;
}

function getServerSnapshot(): boolean {
  return true;
}

export function useOnline(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
