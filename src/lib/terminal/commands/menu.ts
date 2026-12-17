import { C64Error, error, output } from "../messages";
import { EffectType, type Command } from "../types";

const Switch = { On: "ON", Off: "OFF" } as const;

/**
 * MENU [ON|OFF]: show or hide the navigation menu. With no argument it
 * toggles, which is why the current state comes in through the context:
 * the command stays pure and just *requests* the new state.
 */
export const menuCommand: Command = {
  name: "MENU",
  description: "SHOW OR HIDE THE MENU",
  usage: "MENU [ON|OFF]",
  run(args, ctx) {
    const [arg] = args;
    let open: boolean;
    if (arg === undefined) open = !ctx.menuOpen;
    else if (arg.toUpperCase() === Switch.On) open = true;
    else if (arg.toUpperCase() === Switch.Off) open = false;
    else return { lines: [error(C64Error.Syntax)] };

    return {
      lines: [output(open ? "MENU ON" : "MENU OFF")],
      effects: [{ type: EffectType.SetMenu, open }],
    };
  },
};
