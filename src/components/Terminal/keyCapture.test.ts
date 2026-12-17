import { describe, expect, it } from "vitest";
import { shouldCaptureKey, TargetKind, type KeyLike } from "./keyCapture";

const key = (k: string, mods: Partial<KeyLike> = {}): KeyLike => ({
  key: k,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  ...mods,
});

describe("shouldCaptureKey", () => {
  it("captures printable keys typed with focus on the page", () => {
    expect(shouldCaptureKey(key("h"), TargetKind.Other)).toBe(true);
    expect(shouldCaptureKey(key('"'), TargetKind.Other)).toBe(true);
    expect(shouldCaptureKey(key(" "), TargetKind.Other)).toBe(true);
  });

  it("captures letters typed with focus on a button (e.g. after clicking the menu hint)", () => {
    expect(shouldCaptureKey(key("M"), TargetKind.Interactive)).toBe(true);
  });

  it("leaves Space and Enter to activate links and buttons", () => {
    expect(shouldCaptureKey(key(" "), TargetKind.Interactive)).toBe(false);
    expect(shouldCaptureKey(key("Enter"), TargetKind.Interactive)).toBe(false);
  });

  it("ignores keys already going to the prompt or another text field", () => {
    expect(shouldCaptureKey(key("a"), TargetKind.Prompt)).toBe(false);
    expect(shouldCaptureKey(key("a"), TargetKind.TextField)).toBe(false);
  });

  it("ignores shortcuts and named keys", () => {
    expect(shouldCaptureKey(key("c", { ctrlKey: true }), TargetKind.Other)).toBe(false);
    expect(shouldCaptureKey(key("f", { metaKey: true }), TargetKind.Other)).toBe(false);
    expect(shouldCaptureKey(key("Tab"), TargetKind.Other)).toBe(false);
    expect(shouldCaptureKey(key("ArrowDown"), TargetKind.Other)).toBe(false);
  });
});
