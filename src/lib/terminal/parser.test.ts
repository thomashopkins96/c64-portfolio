import { describe, expect, it } from "vitest";
import { parseInput } from "./parser";

describe("parseInput", () => {
  it("returns null for blank input", () => {
    expect(parseInput("")).toBeNull();
    expect(parseInput("   ")).toBeNull();
  });

  it("uppercases the command name", () => {
    expect(parseInput("help")).toEqual({ name: "HELP", args: [], raw: "help" });
  });

  it("trims surrounding whitespace but keeps raw untouched", () => {
    expect(parseInput("  list ")).toEqual({ name: "LIST", args: [], raw: "  list " });
  });

  it("splits comma-separated args and strips quotes", () => {
    expect(parseInput('LOAD "PROJECTS",8')?.args).toEqual(["PROJECTS", "8"]);
  });

  it("keeps spaces inside quoted args", () => {
    expect(parseInput('LOAD "MY PROJECT", 8')?.args).toEqual(["MY PROJECT", "8"]);
  });

  it("handles whitespace-separated args", () => {
    expect(parseInput("POKE 53280 0")?.args).toEqual(["53280", "0"]);
  });

  // Edge cases: these pin down deliberate choices so a refactor can't
  // change them silently.
  it("keeps an empty quoted string as an empty arg", () => {
    expect(parseInput('LOAD "",8')?.args).toEqual(["", "8"]);
  });

  it("runs an unterminated quote to the end of the line", () => {
    expect(parseInput('LOAD "MY PROJECT')?.args).toEqual(["MY PROJECT"]);
  });

  it("joins quoted and unquoted text with no separator into one arg", () => {
    expect(parseInput('LOAD "AB"CD')?.args).toEqual(["ABCD"]);
  });

  it("splits the command name from a quote with no space", () => {
    expect(parseInput('LOAD"SKILLS",8')).toEqual({
      name: "LOAD",
      args: ["SKILLS", "8"],
      raw: 'LOAD"SKILLS",8',
    });
  });

  it("ignores repeated separators instead of producing empty args", () => {
    expect(parseInput("POKE 53280,, 0")?.args).toEqual(["53280", "0"]);
  });
});
