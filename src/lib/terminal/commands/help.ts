import { LineKind, type Command } from "../types";

/**
 * WORKED EXAMPLE — the one command implemented for you.
 * Copy this shape for LIST, LOAD, RUN, POKE, etc.
 *
 * Note it never touches React or the DOM: input in, data out.
 */
export const helpCommand: Command = {
  name: "HELP",
  description: "LIST AVAILABLE COMMANDS",
  usage: "HELP",
  run(_args, ctx) {
    const lines = ctx.commands.map((cmd) => ({
      kind: LineKind.Output,
      text: `${cmd.usage.padEnd(16)} ${cmd.description}`,
    }));
    return { lines };
  },
};
