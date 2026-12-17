import { allFiles } from "@/lib/siteFiles";
import { output } from "../messages";
import type { Command, OutputLine } from "../types";

const USAGE_WIDTH = 16;

/**
 * HELP: the visitor's map. Lists every command, then every page as a
 * ready-to-type LOAD line, so someone new to command lines can copy what
 * they see. Pages come from the same file table LOAD uses, so HELP can
 * never advertise a page that LOAD can't open.
 */
export const helpCommand: Command = {
  name: "HELP",
  description: "LIST COMMANDS AND PAGES",
  usage: "HELP",
  run(_args, ctx) {
    const commandLines: OutputLine[] = ctx.commands.map((cmd) =>
      output(`${cmd.usage.padEnd(USAGE_WIDTH)} ${cmd.description}`),
    );
    const pageLines: OutputLine[] = allFiles(ctx.content).map((file) =>
      output(`LOAD "${file.name}",8`),
    );
    return {
      lines: [output("COMMANDS:"), ...commandLines, output(""), output("PAGES:"), ...pageLines],
    };
  },
};
