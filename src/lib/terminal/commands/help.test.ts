import { describe, expect, it } from "vitest";
import { portfolio } from "@/content/portfolio";
import { allFiles } from "@/lib/siteFiles";
import type { CommandContext } from "../types";
import { helpCommand } from "./help";
import { loadCommand } from "./load";
import { menuCommand } from "./menu";

const ctx: CommandContext = {
  content: portfolio,
  commands: [helpCommand, loadCommand, menuCommand],
  menuOpen: false,
};
const texts = () => helpCommand.run([], ctx).lines.map((l) => l.text);

describe("HELP", () => {
  it("lists every command's usage and description", () => {
    expect(texts()).toContain(`${'LOAD "NAME",8'.padEnd(16)} LOAD A PAGE`);
    expect(texts()).toContain(`${"MENU [ON|OFF]".padEnd(16)} SHOW OR HIDE THE MENU`);
  });

  it("lists every page as a ready-to-type LOAD line", () => {
    const pages = texts().slice(texts().indexOf("PAGES:") + 1);
    expect(pages).toEqual(allFiles(portfolio).map((f) => `LOAD "${f.name}",8`));
  });

  it("advertises only pages that LOAD can actually open", () => {
    const pages = texts().slice(texts().indexOf("PAGES:") + 1);
    for (const line of pages) {
      const name = line.match(/"(.+)"/)?.[1] ?? "";
      expect(loadCommand.run([name, "8"], ctx).effects?.[0]).toMatchObject({ type: "navigate" });
    }
  });
});
