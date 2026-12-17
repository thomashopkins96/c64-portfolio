import { describe, expect, it, vi } from "vitest";
import { createMenuStore, type KeyValueStorage } from "./menuStore";

const fakeStorage = (initial: Record<string, string> = {}): KeyValueStorage => {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
  };
};

describe("createMenuStore", () => {
  it("starts closed when nothing is stored", () => {
    expect(createMenuStore(() => fakeStorage()).getSnapshot()).toBe(false);
  });

  it("restores an open menu from storage", () => {
    const store = createMenuStore(() => fakeStorage({ "c64:menu-open": "1" }));
    expect(store.getSnapshot()).toBe(true);
  });

  it("persists changes and notifies subscribers", () => {
    const storage = fakeStorage();
    const store = createMenuStore(() => storage);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    store.setOpen(true);
    expect(store.getSnapshot()).toBe(true);
    expect(storage.getItem("c64:menu-open")).toBe("1");
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    store.setOpen(false);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("falls back to closed and in-memory state when storage throws", () => {
    const broken: KeyValueStorage = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("denied");
      },
    };
    const store = createMenuStore(() => broken);
    expect(store.getSnapshot()).toBe(false);
    store.setOpen(true);
    expect(store.getSnapshot()).toBe(true);
  });

  it("works with no storage at all (server)", () => {
    const store = createMenuStore(() => null);
    store.setOpen(true);
    expect(store.getSnapshot()).toBe(true);
  });
});
