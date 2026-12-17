import { createRegistry } from "../registry";
import { helpCommand } from "./help";
import { loadCommand } from "./load";
import { menuCommand } from "./menu";

/**
 * The one place commands are registered. Adding a command = one import and
 * one array entry; registry, parser and Terminal never change.
 */
export const registry = createRegistry([helpCommand, loadCommand, menuCommand]);
