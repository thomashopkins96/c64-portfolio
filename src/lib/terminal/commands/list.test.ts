import { describe, expect, it } from "vitest";
import { portfolio } from "@/content/portfolio";
import { EffectType, type CommandContext } from "../types";
import { clrCommand } from "./clr";
import { listCommand } from "./list";
import { loadCommand } from "./load";

const ctx: CommandContext = { content: portfolio, commands: [], menuOpen: false };

describe("LIST", () => {
  it('prints the same directory as LOAD "$",8, without navigating', () => {
    const list = listCommand.run([], ctx);
    expect(list).toEqual(loadCommand.run(["$", "8"], ctx));
    expect(list.effects).toBeUndefined();
    expect(list.lines.at(-1)?.text).toMatch(/BLOCKS FREE\.$/);
  });
});

describe("CLR", () => {
  it("prints nothing and requests a screen clear", () => {
    expect(clrCommand.run([], ctx)).toEqual({ lines: [], effects: [{ type: EffectType.Clear }] });
  });
});
