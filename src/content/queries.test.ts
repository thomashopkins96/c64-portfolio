import { describe, expect, it } from "vitest";
import { portfolio } from "./portfolio";
import { getProjectBySlug, listProjects } from "./queries";

describe("content queries", () => {
  it("finds a project by slug case-insensitively", () => {
    expect(getProjectBySlug(portfolio, "SITE-CRAWLER")?.slug).toBe("site-crawler");
  });

  it("returns undefined for unknown slugs", () => {
    expect(getProjectBySlug(portfolio, "nope")).toBeUndefined();
  });

  it("has unique, URL-safe slugs", () => {
    const slugs = listProjects(portfolio).map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });
});
