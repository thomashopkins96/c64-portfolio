import type { ParsedInput } from "./types";

/**
 * Parse one line of C64-style input into a command name and arguments.
 *
 * Rules (see parser.test.ts for the exact spec):
 *  - Blank / whitespace-only input returns `null`.
 *  - The command name is the first token, uppercased.
 *  - Arguments are separated by commas and/or whitespace.
 *  - Double-quoted strings are a single argument, quotes removed.
 *      LOAD "MY PROJECT",8  ->  { name: "LOAD", args: ["MY PROJECT", "8"] }
 */
export function parseInput(raw: string): ParsedInput | null {
  const [name, ...args] = tokenize(raw.trim());
  if (name === undefined) return null;
  return { name: name.toUpperCase(), args, raw };
}

const isSeparator = (ch: string): boolean => ch === "," || /\s/.test(ch);

/**
 * Split on commas/whitespace, treating "double quoted" runs as one token.
 * A character loop with an `inQuotes` flag is clearer than a regex once
 * quotes are allowed to contain separators. An unterminated quote simply
 * runs to the end of the line (forgiving, like the real C64).
 */
function tokenize(line: string): string[] {
  const tokens: string[] = [];
  let current = "";
  let inQuotes = false;
  let hasToken = false; // distinguishes `""` (empty arg) from "no token yet"

  const flush = () => {
    if (hasToken) tokens.push(current);
    current = "";
    hasToken = false;
  };

  for (const ch of line) {
    if (ch === '"') {
      // An opening quote starts a new token, so LOAD"X",8 (no space, as
      // C64 users usually typed it) parses like LOAD "X",8.
      if (!inQuotes && current !== "") flush();
      inQuotes = !inQuotes;
      hasToken = true;
    } else if (!inQuotes && isSeparator(ch)) {
      flush();
    } else {
      current += ch;
      hasToken = true;
    }
  }
  flush();
  return tokens;
}
