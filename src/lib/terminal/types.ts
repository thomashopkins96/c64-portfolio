/**
 * Core contracts for the terminal engine.
 *
 * This layer is pure TypeScript: no React, no DOM. That keeps it trivially
 * testable and means the UI is just a "renderer" for these data shapes.
 */
import type { PortfolioContent } from "@/content/portfolio";

/**
 * `as const` object + derived union type: the TS idiom for an enum.
 * Use `LineKind.Error` in code; the type `LineKind` is "input" | "output" | "error".
 */
export const LineKind = {
  Input: "input",
  Output: "output",
  Error: "error",
} as const;
export type LineKind = (typeof LineKind)[keyof typeof LineKind];

export interface OutputLine {
  kind: LineKind;
  text: string;
}

/** What the parser produces from a raw line like: LOAD "PROJECTS",8 */
export interface ParsedInput {
  /** Uppercased command name, e.g. "LOAD" */
  name: string;
  /** Arguments with quotes stripped, e.g. ["PROJECTS", "8"] */
  args: string[];
  /** The original, untouched input */
  raw: string;
}

/**
 * Side effects a command can REQUEST. Commands never touch the UI directly;
 * they return data describing what should happen and the UI decides how.
 *
 * This is a "discriminated union": the `type` field tells TS which shape
 * you have, so inside `if (effect.type === "setBorderColor")` TS knows
 * `effect.color` exists.
 */
export type CommandEffect =
  | { type: "clear" }
  | { type: "reboot" }
  | { type: "setBorderColor"; color: number };

export interface CommandResult {
  lines: OutputLine[];
  effects?: CommandEffect[];
}

/** Everything a command is allowed to depend on — injected, never imported. */
export interface CommandContext {
  content: PortfolioContent;
  commands: readonly Command[];
}

export interface Command {
  name: string;
  description: string;
  usage: string;
  run(args: string[], ctx: CommandContext): CommandResult;
}
