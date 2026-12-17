import { describe, expect, it } from "vitest";
import { createRegistry } from "./registry";
import type { Command } from "./types";

// A tiny factory for fake commands — tests don't need real ones.
const fake = (name: string): Command => ({
  name,
  description: "",
  usage: name,
  run: () => ({ lines: [] }),
});

describe("createRegistry", () => {
  it("resolves commands case-insensitively", () => {
    const registry = createRegistry([fake("HELP")]);
    expect(registry.resolve("help")?.name).toBe("HELP");
  });

  it("returns undefined for unknown commands", () => {
    expect(createRegistry([]).resolve("NOPE")).toBeUndefined();
  });

  it("lists commands sorted by name", () => {
    const names = createRegistry([fake("RUN"), fake("HELP")]).list().map((c) => c.name);
    expect(names).toEqual(["HELP", "RUN"]);
  });

  it("throws on duplicate names", () => {
    expect(() => createRegistry([fake("HELP"), fake("help")])).toThrow();
  });
});
