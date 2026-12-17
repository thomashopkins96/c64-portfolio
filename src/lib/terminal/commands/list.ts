import type { Command } from "../types";
import { directoryLines } from "./directory";

/**
 * LIST: on a real C64, `LOAD "$",8` then `LIST` is how you read a disk's
 * directory. Here there's no program memory, so LIST shows the directory
 * directly: same output as LOAD "$",8.
 */
export const listCommand: Command = {
  name: "LIST",
  description: "LIST THE DISK DIRECTORY",
  usage: "LIST",
  run(_args, ctx) {
    return { lines: directoryLines(ctx.content) };
  },
};
