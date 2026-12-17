// "use client" marks this as a Client Component: it runs in the browser and
// may use state, effects, and event handlers. Everything without it renders
// on the server by default.
"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import styles from "./Terminal.module.css";

/**
 * The C64 prompt line, rendered inside C64Screen's footer slot. Stays a thin
 * renderer: it holds UI state and delegates command logic to src/lib/terminal.
 *
 * Phase 3 wires Enter -> parseInput -> registry -> command.run -> effects.
 */
export function Terminal() {
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key !== "Enter") return;
  }

  return (
    <div className={styles.terminal} onClick={() => inputRef.current?.focus()}>
      <p aria-hidden="true">Ready.</p>
      <p aria-hidden="true">
        {input}
        <span className={styles.cursor} />
      </p>
      <input
        ref={inputRef}
        className={styles.hiddenInput}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        aria-label="BASIC command"
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
      />
    </div>
  );
}
