/**
 * Command history for the ↑/↓ keys, as pure functions over an immutable
 * state value. Each step returns the next state plus the text to show in
 * the prompt, so the Terminal just stores the state and renders the text.
 *
 * Behaves like a shell: ↑ walks back through earlier commands, ↓ walks
 * forward, and stepping past the newest restores what you were typing.
 */

export const HISTORY_LIMIT = 50;

export interface HistoryState {
  /** Oldest first. */
  readonly entries: readonly string[];
  /** Index into `entries` while browsing; null when not browsing. */
  readonly cursor: number | null;
  /** What was in the prompt before browsing started, restored by ↓. */
  readonly draft: string;
}

export interface HistoryStep {
  state: HistoryState;
  value: string;
}

export const emptyHistory: HistoryState = { entries: [], cursor: null, draft: "" };

/** Record a submitted command. Blank lines and immediate repeats are skipped. */
export function pushHistory(state: HistoryState, command: string): HistoryState {
  const reset = { ...state, cursor: null, draft: "" };
  if (command.trim() === "" || state.entries.at(-1) === command) return reset;
  return { ...reset, entries: [...state.entries, command].slice(-HISTORY_LIMIT) };
}

/** ↑: step back to the previous command, remembering the current draft. */
export function historyUp(state: HistoryState, current: string): HistoryStep {
  if (state.entries.length === 0) return { state, value: current };
  if (state.cursor === null) {
    const cursor = state.entries.length - 1;
    return { state: { ...state, cursor, draft: current }, value: state.entries[cursor] };
  }
  const cursor = Math.max(0, state.cursor - 1);
  return { state: { ...state, cursor }, value: state.entries[cursor] };
}

/** ↓: step forward; past the newest entry, restore the draft. */
export function historyDown(state: HistoryState, current: string): HistoryStep {
  if (state.cursor === null) return { state, value: current };
  if (state.cursor < state.entries.length - 1) {
    const cursor = state.cursor + 1;
    return { state: { ...state, cursor }, value: state.entries[cursor] };
  }
  return { state: { ...state, cursor: null, draft: "" }, value: state.draft };
}
