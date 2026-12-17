import { describe, expect, it } from "vitest";
import { resolveSiteUrl } from "./site";

describe("resolveSiteUrl", () => {
  it("prefers NEXT_PUBLIC_SITE_URL and strips paths", () => {
    const url = resolveSiteUrl({
      NEXT_PUBLIC_SITE_URL: "https://me.dev/some/path/",
      VERCEL_PROJECT_PRODUCTION_URL: "ignored.vercel.app",
    });
    expect(url.href).toBe("https://me.dev/");
  });

  it("falls back to the Vercel production URL with https", () => {
    expect(resolveSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: "p.vercel.app" }).href).toBe(
      "https://p.vercel.app/",
    );
  });

  it("falls back to localhost outside production", () => {
    expect(resolveSiteUrl({}).href).toBe("http://localhost:3000/");
    expect(resolveSiteUrl({ NODE_ENV: "development" }).href).toBe("http://localhost:3000/");
  });

  it("refuses to guess in production", () => {
    expect(() => resolveSiteUrl({ NODE_ENV: "production" })).toThrow(/must be set/);
  });

  it("throws on malformed or non-http values", () => {
    expect(() => resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "not a url" })).toThrow(/not a valid URL/);
    expect(() => resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "ftp://me.dev" })).toThrow(/http/);
  });
});
