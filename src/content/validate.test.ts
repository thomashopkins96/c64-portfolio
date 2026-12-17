import { describe, expect, it } from "vitest";
import { portfolio, type PortfolioContent } from "./portfolio";
import { assertPublishable, findPlaceholders } from "./validate";

// A minimal content object with no placeholders, built per test.
const realContent = (): PortfolioContent => ({
  name: "Ada Lovelace",
  headline: "Technical SEO Engineer",
  tagline: "Builds SEO tooling.",
  about: ["I build crawlers."],
  projects: [],
  skills: [],
  certifications: [],
  experience: [],
  contact: { email: "ada@ada.dev" },
});

describe("findPlaceholders", () => {
  it("reports nothing for real content", () => {
    expect(findPlaceholders(realContent())).toEqual([]);
  });

  it("reports readable paths into nested objects and arrays", () => {
    const content = { ...realContent(), about: ["Real.", "PLACEHOLDER: todo"] };
    content.contact = { email: "me@example.com" };
    expect(findPlaceholders(content)).toEqual(["about[1]", "contact.email"]);
  });

  it("flags the current placeholder data", () => {
    expect(findPlaceholders(portfolio)).toContain("name");
  });
});

describe("assertPublishable", () => {
  it("allows placeholders outside a production deploy", () => {
    expect(() => assertPublishable(portfolio, undefined)).not.toThrow();
    expect(() => assertPublishable(portfolio, "preview")).not.toThrow();
  });

  it("blocks placeholders in a production deploy", () => {
    expect(() => assertPublishable(portfolio, "production")).toThrow(/Placeholder content/);
    expect(() => assertPublishable(realContent(), "production")).not.toThrow();
  });
});
