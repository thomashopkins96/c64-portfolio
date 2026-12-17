import { EffectType, type Command } from "../types";

/**
 * CLR: clear the screen. (On a real C64, CLR clears BASIC variables and
 * SHIFT+CLR/HOME clears the screen; one short command is friendlier here.)
 * The Terminal handles the Clear effect by leaving only READY.
 */
export const clrCommand: Command = {
  name: "CLR",
  description: "CLEAR THE SCREEN",
  usage: "CLR",
  run() {
    return { lines: [], effects: [{ type: EffectType.Clear }] };
  },
};
