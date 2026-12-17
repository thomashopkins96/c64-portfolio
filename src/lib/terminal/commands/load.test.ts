import { describe, expect, it } from "vitest";
import { portfolio } from "@/content/portfolio";
import { C64Error } from "../messages";
import { EffectType, LineKind, type CommandContext } from "../types";
import { LOAD_DELAY_MS, loadCommand } from "./load";

const ctx: CommandContext = { content: portfolio, commands: [], menuOpen: false };
const run = (...args: string[]) => loadCommand.run(args, ctx);
const texts = (...args: string[]) => run(...args).lines.map((l) => l.text);

describe("LOAD from disk (,8)", () => {
  it("loads a section and navigates after the disk delay", () => {
    const result = run("SKILLS", "8");
    expect(result.lines.map((l) => l.text)).toEqual(["SEARCHING FOR SKILLS", "LOADING"]);
    expect(result.effects).toEqual([
      { type: EffectType.Navigate, href: "/skills", delayMs: LOAD_DELAY_MS[8] },
    ]);
  });

  it("loads a project by slug, case-insensitively", () => {
    expect(run("site-crawler", "8").effects?.[0]).toMatchObject({ href: "/projects/site-crawler" });
  });

  it("accepts a secondary address (,8,1)", () => {
    expect(run("SKILLS", "8", "1").effects?.[0]).toMatchObject({ href: "/skills" });
  });

  it('lists the directory for LOAD "$",8 without navigating', () => {
    const result = run("$", "8");
    expect(result.effects).toBeUndefined();
    expect(result.lines[0].text).toMatch(/^0 ".*" 64 2A$/);
    expect(result.lines.some((l) => l.text.includes('"SITE-CRAWLER"'))).toBe(true);
    expect(result.lines.at(-1)?.text).toMatch(/BLOCKS FREE\.$/);
  });

  it("reports unknown files and an empty name", () => {
    expect(texts("NOPE", "8")).toEqual(["SEARCHING FOR NOPE", C64Error.FileNotFound]);
    expect(texts("", "8")).toEqual([C64Error.MissingFileName]);
  });
});

describe("LOAD from tape (no device, or ,1)", () => {
  it("asks you to PRESS PLAY ON TAPE, then loads slowly", () => {
    const result = run("SKILLS");
    expect(result.lines.map((l) => l.text)).toEqual([
      "PRESS PLAY ON TAPE",
      "OK",
      "SEARCHING FOR SKILLS",
      "FOUND SKILLS",
      "LOADING",
    ]);
    expect(result.effects).toEqual([
      { type: EffectType.Navigate, href: "/skills", delayMs: LOAD_DELAY_MS[1] },
    ]);
  });

  it("treats an explicit ,1 the same as no device", () => {
    expect(texts("SKILLS", "1")).toEqual(texts("SKILLS"));
  });

  it("loads the first file when no name is given", () => {
    const result = run();
    expect(result.lines.map((l) => l.text)).toContain("SEARCHING");
    expect(result.lines.map((l) => l.text)).toContain("FOUND PROJECTS");
  });

  it("reports a missing file after the tape prompt", () => {
    expect(texts("NOPE").at(-1)).toBe(C64Error.FileNotFound);
  });
});

describe("LOAD device errors", () => {
  it("reports devices that aren't plugged in", () => {
    const result = run("SKILLS", "9");
    expect(result.lines).toEqual([{ kind: LineKind.Error, text: C64Error.DeviceNotPresent }]);
    expect(result.effects).toBeUndefined();
  });

  it("treats a non-numeric device as a syntax error", () => {
    expect(texts("SKILLS", "X")).toEqual([C64Error.Syntax]);
    expect(texts("SKILLS", "8.5")).toEqual([C64Error.Syntax]);
  });
});
