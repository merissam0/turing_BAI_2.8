"use client";

import { useSyncExternalStore } from "react";
import { getItems, subscribe } from "./storage";
import type { Item } from "./items";

// null while rendering on the server / before hydration, so callers can show
// "Loading" instead of flashing the empty or not-found state.
export function useItems(): Item[] | null {
  return useSyncExternalStore(subscribe, getItems, () => null);
}
