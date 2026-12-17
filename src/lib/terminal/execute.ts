import type { PortfolioContent } from "@/content/portfolio";
import { C64Error, error, output, READY } from "./messages";
import { parseInput } from "./parser";
import type { CommandRegistry } from "./registry";
import { LineKind, type CommandResult } from "./types";

/** What `execute` needs from the outside world, injected by the caller. */
export interface ExecuteEnv {
  content: PortfolioContent;
  menuOpen: boolean;
}

/**
 * Run one line of input end to end: echo it, parse, dispatch, and finish
 * with READY. like the real machine. Pure: the Terminal component only
 * renders the lines and applies the effects.
 */
export function execute(raw: string, registry: CommandRegistry, env: ExecuteEnv): CommandResult {
  const echo = { kind: LineKind.Input, text: raw };

  const parsed = parseInput(raw);
  // A blank line just moves the cursor down, with no READY.
  if (!parsed) return { lines: [echo] };

  const command = registry.resolve(parsed.name);
  if (!command) return { lines: [echo, error(C64Error.Syntax), output(READY)] };

  const result = command.run(parsed.args, { ...env, commands: registry.list() });
  return {
    lines: [echo, ...result.lines, output(READY)],
    ...(result.effects ? { effects: result.effects } : {}),
  };
}
