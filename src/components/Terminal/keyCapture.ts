/**
 * Decides whether a keystroke made outside the prompt should be redirected
 * to it, so typing "just works" like a real C64 wherever focus is.
 *
 * Split in two: `classifyTarget` needs the DOM; `shouldCaptureKey` is pure
 * and unit-tested.
 */

export const TargetKind = {
  /** The prompt itself: nothing to redirect. */
  Prompt: "prompt",
  /** Another text field: the user is typing there, leave it alone. */
  TextField: "text-field",
  /** Link or button: Space/Enter must still activate it. */
  Interactive: "interactive",
  Other: "other",
} as const;
export type TargetKind = (typeof TargetKind)[keyof typeof TargetKind];

export interface KeyLike {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
}

const ACTIVATION_KEYS = new Set([" ", "Enter"]);

export function shouldCaptureKey(event: KeyLike, target: TargetKind): boolean {
  // Ctrl/Cmd/Alt combos are browser and OS shortcuts (copy, find, tabs...).
  if (event.ctrlKey || event.metaKey || event.altKey) return false;
  if (target === TargetKind.Prompt || target === TargetKind.TextField) return false;
  if (target === TargetKind.Interactive && ACTIVATION_KEYS.has(event.key)) return false;
  // Printable characters have a one-character `key` ("a", "$", " ");
  // named keys like "Tab", "Escape" or "ArrowDown" keep their default jobs.
  return event.key.length === 1;
}

export function classifyTarget(target: EventTarget | null, prompt: HTMLElement | null): TargetKind {
  if (!(target instanceof HTMLElement)) return TargetKind.Other;
  if (target === prompt) return TargetKind.Prompt;
  if (
    target.isContentEditable ||
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  ) {
    return TargetKind.TextField;
  }
  if (target.closest("a[href], button, summary, [role='button']")) return TargetKind.Interactive;
  return TargetKind.Other;
}
