import type { Command } from "./types";

export interface CommandRegistry {
  /** Case-insensitive lookup. Returns undefined for unknown commands. */
  resolve(name: string): Command | undefined;
  /** All commands, sorted by name (used by HELP and tab-completion). */
  list(): readonly Command[];
}

/**
 * Build a registry from an injected list of commands.
 *
 * Why inject instead of importing every command here? Tests can build a
 * registry with fake commands, and adding a command never edits this file.
 * Duplicate names throw: failing at startup beats silently shadowing one.
 */
export function createRegistry(commands: readonly Command[]): CommandRegistry {
  const byName = new Map<string, Command>();
  for (const cmd of commands) {
    const key = cmd.name.toUpperCase();
    if (byName.has(key)) throw new Error(`Duplicate command name: ${key}`);
    byName.set(key, cmd);
  }

  // Sorted once up front; the registry is immutable after creation.
  const sorted = [...byName.values()].sort((a, b) => a.name.localeCompare(b.name));

  return {
    resolve: (name) => byName.get(name.toUpperCase()),
    list: () => sorted,
  };
}
