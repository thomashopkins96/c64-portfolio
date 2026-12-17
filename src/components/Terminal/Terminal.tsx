// "use client" marks this as a Client Component: it runs in the browser and
// may use state, effects, and event handlers. Everything without it renders
// on the server by default.
"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { portfolio } from "@/content/portfolio";
import { registry } from "@/lib/terminal/commands";
import { execute } from "@/lib/terminal/execute";
import { READY } from "@/lib/terminal/messages";
import { EffectType, LineKind, type CommandEffect, type OutputLine } from "@/lib/terminal/types";
import styles from "./Terminal.module.css";

const INITIAL_LINES: OutputLine[] = [{ kind: LineKind.Output, text: READY }];

/**
 * The C64 prompt, mounted once in the root layout so its output survives
 * page navigation. A thin renderer: `execute` (pure, tested) decides what
 * happens; this component only shows lines and applies effects.
 */
export function Terminal() {
  const router = useRouter();
  const [lines, setLines] = useState<OutputLine[]>(INITIAL_LINES);
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  // A pending LOAD navigation. Kept in a ref (not state) because changing
  // it shouldn't re-render; cleared if another command runs first.
  const pendingNav = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelPendingNav = () => {
    if (pendingNav.current) clearTimeout(pendingNav.current);
    pendingNav.current = null;
  };

  // Clean up a pending timer if the component ever unmounts.
  useEffect(() => cancelPendingNav, []);

  // Keep the prompt in view as output grows.
  useEffect(() => {
    inputRef.current?.scrollIntoView({ block: "nearest" });
  }, [lines]);

  function applyEffect(effect: CommandEffect) {
    switch (effect.type) {
      case EffectType.Clear:
        setLines([]);
        return;
      case EffectType.Navigate:
        pendingNav.current = setTimeout(() => {
          pendingNav.current = null;
          router.push(effect.href);
        }, effect.delayMs);
        return;
      default: {
        // Exhaustiveness check: if a new effect type is added to the union
        // and not handled above, this line stops compiling.
        const unhandled: never = effect;
        throw new Error(`Unhandled effect: ${JSON.stringify(unhandled)}`);
      }
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key !== "Enter") return;
    e.preventDefault();
    cancelPendingNav();

    const result = execute(input, registry, portfolio);
    setLines((prev) => [...prev, ...result.lines]);
    setInput("");
    result.effects?.forEach(applyEffect);
  }

  return (
    <div className={styles.terminal} onClick={() => inputRef.current?.focus()}>
      {/* role="log" + aria-live: screen readers announce new output lines. */}
      <div role="log" aria-live="polite" aria-label="Terminal output">
        {/* Index keys are safe: lines are only ever appended or cleared. */}
        {lines.map((line, i) => (
          <p key={i}>{line.text}</p>
        ))}
      </div>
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
        aria-label={'BASIC command, for example LOAD "SKILLS",8'}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        enterKeyHint="go"
      />
    </div>
  );
}
