// "use client" marks this as a Client Component: it runs in the browser and
// may use state, effects, and event handlers. Everything without it renders
// on the server by default.
"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { MENU_ID, menuStore } from "@/components/Menu/menuStore";
import { useMenuOpen } from "@/components/Menu/useMenuOpen";
import { portfolio } from "@/content/portfolio";
import { registry } from "@/lib/terminal/commands";
import { execute } from "@/lib/terminal/execute";
import { emptyHistory, historyDown, historyUp, pushHistory } from "@/lib/terminal/history";
import { READY } from "@/lib/terminal/messages";
import { EffectType, LineKind, type CommandEffect, type OutputLine } from "@/lib/terminal/types";
import { classifyTarget, shouldCaptureKey } from "./keyCapture";
import styles from "./Terminal.module.css";

const INITIAL_LINES: OutputLine[] = [{ kind: LineKind.Output, text: READY }];
const MENU_COMMAND = "MENU";

/**
 * The C64 prompt, mounted once in the root layout (so command history
 * survives page navigation; the screen itself is cleared on each new page).
 * A thin renderer: `execute` (pure, tested) decides what
 * happens; this component only shows lines and applies effects.
 */
export function Terminal() {
  const router = useRouter();
  const pathname = usePathname();
  const menuOpen = useMenuOpen();
  const [lines, setLines] = useState<OutputLine[]>(INITIAL_LINES);
  // Landing on a new page clears the screen back to READY. This is React's
  // "adjust state when a value changes" pattern: compare with the last seen
  // path during render, instead of a useEffect that would first paint the
  // old lines and then render again.
  const [linesPath, setLinesPath] = useState(pathname);
  if (pathname !== linesPath) {
    setLinesPath(pathname);
    setLines(INITIAL_LINES);
  }
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  // A pending LOAD navigation. Kept in a ref (not state) because changing
  // it shouldn't re-render; cleared if another command runs first.
  const pendingNav = useRef<ReturnType<typeof setTimeout> | null>(null);
  // ↑/↓ history. A ref, not state: only the prompt text it produces is shown.
  const history = useRef(emptyHistory);
  // Set when a command adds output, so only that scrolls to the prompt.
  // Clearing the screen on a new page must not scroll away from its top.
  const scrollToPrompt = useRef(false);

  const cancelPendingNav = () => {
    if (pendingNav.current) clearTimeout(pendingNav.current);
    pendingNav.current = null;
  };

  // Clean up a pending timer if the component ever unmounts.
  useEffect(() => cancelPendingNav, []);

  // Like a real C64, typing always goes to the prompt: printable keys
  // pressed while focus is elsewhere (page body, the menu hint...) are
  // added to the input and focus moves there. See keyCapture.ts for the
  // exceptions (shortcuts, other text fields, Space/Enter on buttons).
  useEffect(() => {
    function captureKey(e: globalThis.KeyboardEvent) {
      const prompt = inputRef.current;
      if (!prompt || e.defaultPrevented) return;
      if (!shouldCaptureKey(e, classifyTarget(e.target, prompt))) return;
      e.preventDefault();
      setInput((prev) => prev + e.key);
      prompt.focus();
    }
    document.addEventListener("keydown", captureKey);
    return () => document.removeEventListener("keydown", captureKey);
  }, []);

  // Keep the prompt in view as command output grows.
  useEffect(() => {
    if (!scrollToPrompt.current) return;
    scrollToPrompt.current = false;
    inputRef.current?.scrollIntoView({ block: "nearest" });
  }, [lines]);

  function applyEffect(effect: CommandEffect) {
    switch (effect.type) {
      case EffectType.Clear:
        // Like the C64: an empty screen with READY. at the top.
        setLines(INITIAL_LINES);
        return;
      case EffectType.Navigate:
        pendingNav.current = setTimeout(() => {
          pendingNav.current = null;
          router.push(effect.href);
        }, effect.delayMs);
        return;
      case EffectType.SetMenu:
        menuStore.setOpen(effect.open);
        return;
      default: {
        // Exhaustiveness check: if a new effect type is added to the union
        // and not handled above, this line stops compiling.
        const unhandled: never = effect;
        throw new Error(`Unhandled effect: ${JSON.stringify(unhandled)}`);
      }
    }
  }

  /** Run a typed command: show its output in the log and apply effects. */
  function runCommand(raw: string) {
    cancelPendingNav();
    const result = execute(raw, registry, { content: portfolio, menuOpen });
    scrollToPrompt.current = true;
    setLines((prev) => [...prev, ...result.lines]);
    result.effects?.forEach(applyEffect);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    switch (e.key) {
      case "Enter":
        e.preventDefault();
        history.current = pushHistory(history.current, input);
        runCommand(input);
        setInput("");
        return;
      case "ArrowUp":
      case "ArrowDown": {
        // preventDefault stops the browser moving the caret to the start/end.
        e.preventDefault();
        const step = (e.key === "ArrowUp" ? historyUp : historyDown)(history.current, input);
        history.current = step.state;
        setInput(step.value);
        return;
      }
    }
  }

  function handleMenuHint(e: MouseEvent<HTMLButtonElement>) {
    // Don't let the click bubble to the screen's focus-the-input handler,
    // which would pop up the keyboard on phones.
    e.stopPropagation();
    // Same toggle logic as typing MENU, but silent: only the effects are
    // applied, so clicking doesn't fill the screen with MENU / READY. lines.
    // It also doesn't cancel a pending LOAD, unlike a typed command.
    const result = execute(MENU_COMMAND, registry, { content: portfolio, menuOpen });
    result.effects?.forEach(applyEffect);
  }

  return (
    <div className={styles.terminal} onClick={() => inputRef.current?.focus()}>
      {/*
        The hint teaches HELP; the button is the no-typing way in for people
        who don't use command lines. aria-expanded tells screen readers
        whether the menu it controls is open.
      */}
      <p className={styles.hint}>
        Type HELP for commands or{" "}
        <button
          type="button"
          className={styles.menuButton}
          onClick={handleMenuHint}
          aria-expanded={menuOpen}
          aria-controls={MENU_ID}
        >
          {menuOpen ? "hide" : "show"} the menu
        </button>
      </p>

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
        aria-label={'BASIC command, for example MENU or LOAD "SKILLS",8'}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        enterKeyHint="go"
      />
    </div>
  );
}
