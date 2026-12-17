/**
 * Whether the navigation menu is open, shared by the Terminal (which toggles
 * it) and MenuGate (which shows/hides it). They sit in different parts of
 * the tree, so instead of lifting state into a context provider, this is a
 * tiny "external store" read with React's useSyncExternalStore.
 *
 * Persisted in sessionStorage: the menu stays open across page changes
 * until it's hidden again, and resets when the browser session ends.
 */

/** id of the menu container, for the hint button's aria-controls. */
export const MENU_ID = "site-menu";
const STORAGE_KEY = "c64:menu-open";

/** The slice of the Web Storage API we use, so tests can pass a fake. */
export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface MenuStore {
  getSnapshot(): boolean;
  subscribe(listener: () => void): () => void;
  setOpen(open: boolean): void;
}

/**
 * `getStorage` is a function (not a value) so the store can be created at
 * import time on the server, where `window` doesn't exist. Storage access
 * is wrapped in try/catch: it throws in some privacy modes, and a broken
 * storage should mean "menu starts closed", not a crashed page.
 */
export function createMenuStore(getStorage: () => KeyValueStorage | null): MenuStore {
  let open: boolean | null = null; // null = not read from storage yet
  const listeners = new Set<() => void>();

  return {
    getSnapshot() {
      if (open === null) {
        try {
          open = getStorage()?.getItem(STORAGE_KEY) === "1";
        } catch {
          open = false;
        }
      }
      return open;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    setOpen(next) {
      open = next;
      try {
        getStorage()?.setItem(STORAGE_KEY, next ? "1" : "0");
      } catch {
        // Not persisted; the in-memory value still works for this page.
      }
      listeners.forEach((listener) => listener());
    },
  };
}

export const menuStore = createMenuStore(() =>
  typeof window === "undefined" ? null : window.sessionStorage,
);
