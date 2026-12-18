import { describe, expect, it } from "vitest";
import { portfolio } from "@/content/portfolio";
import { allFiles, findFile, sectionFiles } from "./siteFiles";

describe("siteFiles", () => {
  const files = allFiles(portfolio);

  it("lists sections first, then projects by uppercased slug", () => {
    expect(files.map((f) => f.name)).toEqual([
      "ABOUT",
      "PROJECTS",
      "SKILLS",
      "EXPERIENCE",
      "SITE-CRAWLER",
      "CWV-MONITOR",
      "SCHEMA-GENERATOR",
    ]);
  });

  it("gives every section non-empty text (so block sizes are real)", () => {
    for (const f of sectionFiles(portfolio)) expect(f.text.length).toBeGreaterThan(0);
  });

  describe("findFile", () => {
    it("matches names case-insensitively", () => {
      expect(findFile(files, "skills")?.href).toBe("/skills");
    });

    it("supports a trailing * prefix wildcard", () => {
      expect(findFile(files, "SITE*")?.href).toBe("/projects/site-crawler");
      expect(findFile(files, "*")?.name).toBe("ABOUT");
    });

    it("returns undefined when nothing matches", () => {
      expect(findFile(files, "NOPE")).toBeUndefined();
      expect(findFile(files, "ZZ*")).toBeUndefined();
    });
  });
});
