import { createRegistry } from "../registry";
import { clrCommand } from "./clr";
import { helpCommand } from "./help";
import { listCommand } from "./list";
import { loadCommand } from "./load";
import { menuCommand } from "./menu";

/**
 * The one place commands are registered. Adding a command = one import and
 * one array entry; registry, parser and Terminal never change.
 */
export const registry = createRegistry([
  helpCommand,
  loadCommand,
  listCommand,
  clrCommand,
  menuCommand,
]);
