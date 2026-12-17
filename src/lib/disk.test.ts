import { describe, expect, it } from "vitest";
import { buildDirectory, DISK_BLOCKS, toBlocks } from "./disk";

describe("toBlocks", () => {
  it("rounds up to whole 254-byte blocks, minimum 1", () => {
    expect(toBlocks("")).toBe(1);
    expect(toBlocks("a".repeat(254))).toBe(1);
    expect(toBlocks("a".repeat(255))).toBe(2);
  });

  it("counts UTF-8 bytes, not characters", () => {
    expect(toBlocks("é".repeat(127))).toBe(1); // 254 bytes
    expect(toBlocks("é".repeat(128))).toBe(2); // 256 bytes
  });
});

describe("buildDirectory", () => {
  const dir = buildDirectory("Your Name", [
    { name: "projects", href: "/projects", text: "a".repeat(300) },
    { name: "a-very-long-file-name-indeed", href: "/x", text: "" },
  ]);

  it("formats the header with a 16-char padded disk name", () => {
    expect(dir.header).toBe('0 "YOUR NAME       " 64 2A');
  });

  it("uppercases and truncates names to 16 characters", () => {
    expect(dir.rows.map((r) => r.name)).toEqual(["PROJECTS", "A-VERY-LONG-FILE"]);
  });

  it("pads columns so rows line up", () => {
    expect(dir.rows[0].blocks).toBe("2    ");
    // "PROJECTS" (8 chars) + 9 spaces = the 16-char name column + 1 gap
    expect(dir.rows[0].padding).toBe(" ".repeat(9));
    expect(dir.rows[1].padding).toBe(" ");
  });

  it("subtracts used blocks from the disk total", () => {
    expect(dir.footer).toBe(`${DISK_BLOCKS - 3} BLOCKS FREE.`);
  });
});
