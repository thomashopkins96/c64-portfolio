import { describe, expect, it } from "vitest";
import { portfolio } from "@/content/portfolio";
import { execute } from "./execute";
import { C64Error, READY } from "./messages";
import { createRegistry } from "./registry";
import { EffectType, LineKind, type Command } from "./types";

const echoCommand: Command = {
  name: "ECHO",
  description: "",
  usage: "ECHO",
  run: (args) => ({
    lines: [{ kind: LineKind.Output, text: args.join(" ") }],
    effects: [{ type: EffectType.Clear }],
  }),
};
const registry = createRegistry([echoCommand]);
const run = (raw: string) => execute(raw, registry, { content: portfolio, menuOpen: false });

describe("execute", () => {
  it("echoes the input, runs the command, then prints READY.", () => {
    expect(run("echo hi there").lines).toEqual([
      { kind: LineKind.Input, text: "echo hi there" },
      { kind: LineKind.Output, text: "hi there" },
      { kind: LineKind.Output, text: READY },
    ]);
  });

  it("passes the command's effects through", () => {
    expect(run("ECHO").effects).toEqual([{ type: EffectType.Clear }]);
  });

  it("prints ?SYNTAX  ERROR for unknown commands", () => {
    const result = run("FROB");
    expect(result.lines.map((l) => l.text)).toEqual(["FROB", C64Error.Syntax, READY]);
    expect(result.lines[1].kind).toBe(LineKind.Error);
    expect(result.effects).toBeUndefined();
  });

  it("only echoes a blank line", () => {
    expect(run("   ").lines).toEqual([{ kind: LineKind.Input, text: "   " }]);
  });
});
