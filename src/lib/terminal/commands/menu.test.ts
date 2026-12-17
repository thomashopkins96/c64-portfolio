import { describe, expect, it } from "vitest";
import { portfolio } from "@/content/portfolio";
import { C64Error } from "../messages";
import { EffectType, type CommandContext } from "../types";
import { menuCommand } from "./menu";

const ctx = (menuOpen: boolean): CommandContext => ({ content: portfolio, commands: [], menuOpen });

describe("MENU", () => {
  it("toggles the menu open when it is closed", () => {
    expect(menuCommand.run([], ctx(false))).toEqual({
      lines: [{ kind: "output", text: "MENU ON" }],
      effects: [{ type: EffectType.SetMenu, open: true }],
    });
  });

  it("toggles the menu closed when it is open", () => {
    expect(menuCommand.run([], ctx(true)).effects).toEqual([{ type: EffectType.SetMenu, open: false }]);
  });

  it("accepts explicit ON / OFF in any case, regardless of current state", () => {
    expect(menuCommand.run(["on"], ctx(true)).effects).toEqual([{ type: EffectType.SetMenu, open: true }]);
    expect(menuCommand.run(["OFF"], ctx(false)).effects).toEqual([{ type: EffectType.SetMenu, open: false }]);
  });

  it("rejects other arguments with a syntax error and no effect", () => {
    const result = menuCommand.run(["MAYBE"], ctx(false));
    expect(result.lines.map((l) => l.text)).toEqual([C64Error.Syntax]);
    expect(result.effects).toBeUndefined();
  });
});
