// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MenuGate } from "@/components/Menu/MenuGate";
import { menuStore } from "@/components/Menu/menuStore";
import { LOAD_DELAY_MS } from "@/lib/terminal/commands/load";
import { Terminal } from "./Terminal";

// vi.mock is hoisted above the imports, so the fake router it returns has
// to be created with vi.hoisted (which is hoisted too).
const router = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

function setup() {
  // Fake timers drive the LOAD delay. `delay: null` makes user-event type
  // without its own setTimeout pauses, which would never fire while the
  // clock is faked.
  const user = userEvent.setup({ delay: null, advanceTimers: vi.advanceTimersByTime });
  render(
    <>
      <MenuGate>
        <nav aria-label="Main">menu links</nav>
      </MenuGate>
      <Terminal />
    </>,
  );
  const prompt = screen.getByRole("textbox", { name: /BASIC command/ });
  const log = screen.getByRole("log");
  /** Type a command and press Enter. */
  const run = (command: string) => user.type(prompt, `${command}{Enter}`);
  // Each output line is one <p> in the log.
  const logLines = () => Array.from(log.querySelectorAll("p"), (p) => p.textContent);
  return { user, prompt, log, run, logLines };
}

beforeEach(() => {
  // jsdom doesn't implement layout, so scrollIntoView doesn't exist there.
  Element.prototype.scrollIntoView = vi.fn();
  // shouldAdvanceTime: the fake clock also follows real time. Testing
  // Library waits on a setTimeout(0) it can only fast-forward under Jest,
  // so a fully frozen clock would hang every user-event call.
  vi.useFakeTimers({ shouldAdvanceTime: true });
  router.push.mockReset();
  menuStore.setOpen(false);
});

afterEach(() => {
  cleanup(); // unmount between tests (Vitest globals are off, so RTL can't auto-clean)
  vi.useRealTimers();
});

describe("Terminal", () => {
  it("starts with READY.", () => {
    const { logLines } = setup();
    expect(logLines()).toEqual(["READY."]);
  });

  it("runs a typed command and prints its output, then READY.", async () => {
    const { run, logLines, prompt } = setup();
    await run("HELP");
    expect(logLines()).toContain("COMMANDS:");
    expect(logLines()).toContain('LOAD "SKILLS",8');
    expect(logLines().at(-1)).toBe("READY.");
    expect(prompt).toHaveProperty("value", "");
  });

  it("prints ?SYNTAX  ERROR for unknown commands", async () => {
    const { run, log } = setup();
    await run("FROB");
    expect(log.textContent).toContain("?SYNTAX  ERROR");
  });

  it("navigates after the LOADING delay", async () => {
    const { run } = setup();
    await run('LOAD "SKILLS",8');
    expect(router.push).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(LOAD_DELAY_MS[8]));
    expect(router.push).toHaveBeenCalledWith("/skills");
  });

  it("cancels a pending LOAD when another command runs first", async () => {
    const { run } = setup();
    await run('LOAD "SKILLS"'); // tape: slow
    await run("HELP");
    act(() => vi.advanceTimersByTime(LOAD_DELAY_MS[1]));
    expect(router.push).not.toHaveBeenCalled();
  });

  it("CLR leaves an empty screen with READY.", async () => {
    const { run, logLines } = setup();
    await run("HELP");
    await run("CLR");
    expect(logLines()).toEqual(["READY."]);
  });

  it("recalls earlier commands with ↑ and returns to the draft with ↓", async () => {
    const { user, run, prompt } = setup();
    await run("HELP");
    await run("LIST");
    await user.type(prompt, "LO");
    await user.keyboard("{ArrowUp}");
    expect(prompt).toHaveProperty("value", "LIST");
    await user.keyboard("{ArrowUp}");
    expect(prompt).toHaveProperty("value", "HELP");
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(prompt).toHaveProperty("value", "LO");
  });

  it("MENU shows and hides the navigation", async () => {
    const { run } = setup();
    const nav = () => screen.queryByRole("navigation", { name: "Main" });
    expect(nav()).toBeNull(); // hidden elements aren't in the accessibility tree
    await run("MENU");
    expect(nav()).not.toBeNull();
    await run("MENU OFF");
    expect(nav()).toBeNull();
  });

  it("the hint points to HELP and offers a menu button", () => {
    setup();
    expect(screen.getByText(/type help for commands/i)).toBeTruthy();
    expect(screen.getByRole("button", { name: "show the menu" })).toBeTruthy();
  });

  it("the hint button toggles the menu silently", async () => {
    const { user, logLines } = setup();
    const hint = screen.getByRole("button", { name: /show the menu/i });
    expect(hint.getAttribute("aria-expanded")).toBe("false");
    await user.click(hint);
    expect(hint.getAttribute("aria-expanded")).toBe("true");
    expect(hint.textContent).toMatch(/hide the menu/i);
    expect(logLines()).toEqual(["READY."]); // no MENU / READY. lines added
  });

  it("sends typing to the prompt when focus is elsewhere", async () => {
    const { user, prompt } = setup();
    await user.click(screen.getByRole("button", { name: /menu/i }));
    await user.keyboard("HELP");
    expect(prompt).toHaveProperty("value", "HELP");
    expect(document.activeElement).toBe(prompt);
  });
});
