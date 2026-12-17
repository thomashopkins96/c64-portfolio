import { describe, expect, it } from "vitest";
import { portfolio } from "@/content/portfolio";
import { pageMetadata, siteTitle } from "./metadata";

// Narrow helper: Metadata's openGraph/twitter types are wide unions, so read
// the fields we assert on through a small structural type.
interface Social {
  title?: unknown;
  siteName?: unknown;
  images?: unknown;
}
const social = (value: unknown) => value as Social;

describe("pageMetadata", () => {
  const meta = pageMetadata({ title: "Projects", description: "d", path: "/projects" });

  it("sets a per-page canonical", () => {
    expect(meta.alternates?.canonical).toBe("/projects");
  });

  it("rebuilds the full openGraph object (shallow-merge safe)", () => {
    const og = social(meta.openGraph);
    expect(og.siteName).toBe(portfolio.name);
    expect(og.title).toBe(`Projects | ${portfolio.name}`);
  });

  it("always includes the default social image", () => {
    expect(social(meta.openGraph).images).toEqual([
      expect.objectContaining({ url: "/opengraph-image" }),
    ]);
    expect(social(meta.twitter).images).toEqual([
      expect.objectContaining({ url: "/opengraph-image" }),
    ]);
  });

  it("uses a page-specific image when given", () => {
    const project = pageMetadata({
      title: "X",
      description: "d",
      path: "/projects/x",
      imagePath: "/projects/x/opengraph-image",
    });
    expect(social(project.openGraph).images).toEqual([
      expect.objectContaining({ url: "/projects/x/opengraph-image" }),
    ]);
  });

  it("uses the site title when no page title is given", () => {
    const home = pageMetadata({ description: "d", path: "/" });
    expect(home.title).toBeUndefined(); // falls through to the layout default
    expect(social(home.openGraph).title).toBe(siteTitle);
  });
});
