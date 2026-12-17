import { describe, expect, it } from "vitest";
import {
  emptyHistory,
  HISTORY_LIMIT,
  historyDown,
  historyUp,
  pushHistory,
  type HistoryState,
} from "./history";

const withEntries = (...entries: string[]): HistoryState =>
  entries.reduce(pushHistory, emptyHistory);

describe("pushHistory", () => {
  it("records commands oldest first", () => {
    expect(withEntries("HELP", "LIST").entries).toEqual(["HELP", "LIST"]);
  });

  it("skips blank lines and immediate repeats", () => {
    expect(withEntries("HELP", "  ", "HELP", "LIST", "HELP").entries).toEqual(["HELP", "LIST", "HELP"]);
  });

  it(`keeps only the last ${HISTORY_LIMIT} commands`, () => {
    const many = Array.from({ length: HISTORY_LIMIT + 5 }, (_, i) => `CMD${i}`);
    const { entries } = withEntries(...many);
    expect(entries).toHaveLength(HISTORY_LIMIT);
    expect(entries[0]).toBe("CMD5");
  });
});

describe("historyUp / historyDown", () => {
  it("does nothing with no history", () => {
    expect(historyUp(emptyHistory, "typed").value).toBe("typed");
    expect(historyDown(emptyHistory, "typed").value).toBe("typed");
  });

  it("walks back with ↑ and stops at the oldest", () => {
    let step = historyUp(withEntries("A", "B", "C"), "");
    expect(step.value).toBe("C");
    step = historyUp(step.state, step.value);
    expect(step.value).toBe("B");
    step = historyUp(step.state, step.value);
    step = historyUp(step.state, step.value);
    expect(step.value).toBe("A");
  });

  it("walks forward with ↓ and restores the draft past the newest", () => {
    let step = historyUp(withEntries("A", "B"), "half-typed");
    step = historyUp(step.state, step.value); // A
    step = historyDown(step.state, step.value);
    expect(step.value).toBe("B");
    step = historyDown(step.state, step.value);
    expect(step.value).toBe("half-typed");
    expect(step.state.cursor).toBeNull();
  });

  it("stops browsing after a new command is pushed", () => {
    const step = historyUp(withEntries("A"), "");
    const after = pushHistory(step.state, "B");
    expect(after.cursor).toBeNull();
    expect(historyUp(after, "").value).toBe("B");
  });
});
