import { describe, expect, it } from "vitest";
import { portfolio, ProjectCategory, type Project } from "@/content/portfolio";
import { breadcrumbJsonLd, personJsonLd, projectJsonLd, serializeJsonLd } from "./jsonld";

const siteUrl = new URL("https://me.dev");

const project: Project = {
  slug: "site-crawler",
  title: "Site Crawler",
  category: ProjectCategory.SeoTool,
  summary: "Crawls sites.",
  problem: "p",
  solution: "s",
  outcome: "o",
  tech: ["Go"],
};

describe("personJsonLd", () => {
  it("builds a Person with absolute URLs and only defined profiles", () => {
    const ld = personJsonLd(
      { ...portfolio, contact: { email: "a@me.dev", github: "https://github.com/me" } },
      siteUrl,
    );
    expect(ld["@id"]).toBe("https://me.dev/#person");
    expect(ld.url).toBe("https://me.dev/");
    expect(ld.sameAs).toEqual(["https://github.com/me"]);
    expect(ld.email).toBe("mailto:a@me.dev");
  });

  it("flattens skill groups into knowsAbout", () => {
    const ld = personJsonLd(portfolio, siteUrl);
    expect(ld.knowsAbout).toContain("Structured data");
    expect(ld.knowsAbout).toContain("Go");
  });
});

describe("projectJsonLd", () => {
  it("links the project to the person by @id", () => {
    const ld = projectJsonLd(project, siteUrl);
    expect(ld.url).toBe("https://me.dev/projects/site-crawler");
    expect(ld.author).toEqual({ "@id": "https://me.dev/#person" });
  });

  it("omits codeRepository when there is no repo", () => {
    expect("codeRepository" in projectJsonLd(project, siteUrl)).toBe(false);
    const withRepo = projectJsonLd({ ...project, repoUrl: "https://github.com/me/x" }, siteUrl);
    expect(withRepo.codeRepository).toBe("https://github.com/me/x");
  });
});

describe("breadcrumbJsonLd", () => {
  it("numbers items from 1 with absolute URLs", () => {
    const ld = breadcrumbJsonLd(
      [
        { name: "Home", path: "/" },
        { name: "Projects", path: "/projects" },
      ],
      siteUrl,
    );
    expect(ld.itemListElement.map((i) => [i.position, i.item])).toEqual([
      [1, "https://me.dev/"],
      [2, "https://me.dev/projects"],
    ]);
  });
});

describe("serializeJsonLd", () => {
  it("escapes < so content can't close the script tag", () => {
    const out = serializeJsonLd({ name: "</script><script>alert(1)</script>" });
    expect(out).not.toContain("<");
    expect(JSON.parse(out).name).toBe("</script><script>alert(1)</script>");
  });
});
