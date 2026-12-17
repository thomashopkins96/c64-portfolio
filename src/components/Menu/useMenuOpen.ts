"use client";

import { useSyncExternalStore } from "react";
import { menuStore } from "./menuStore";

/**
 * Subscribe a component to the menu's open state.
 *
 * The third argument is the server snapshot: the server always renders the
 * menu closed, and React switches to the stored value after hydration
 * without a hydration-mismatch error.
 */
export function useMenuOpen(): boolean {
  return useSyncExternalStore(menuStore.subscribe, menuStore.getSnapshot, () => false);
}
