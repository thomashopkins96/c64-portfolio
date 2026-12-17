/**
 * Site-wide configuration resolved from the environment.
 *
 * `resolveSiteUrl` is pure (env passed in) so it can be unit-tested; `site`
 * is the resolved config the app imports.
 */

const DEV_FALLBACK_URL = "http://localhost:3000";

export interface SiteEnv {
  NEXT_PUBLIC_SITE_URL?: string;
  /** Set automatically by Vercel, e.g. "my-portfolio.vercel.app" (no scheme). */
  VERCEL_PROJECT_PRODUCTION_URL?: string;
  NODE_ENV?: string;
}

/**
 * Canonical origin used for metadataBase, canonical URLs, sitemap and JSON-LD.
 * Precedence: explicit NEXT_PUBLIC_SITE_URL > Vercel production URL > localhost.
 *
 * Fails loudly rather than guessing: a wrong canonical URL silently hurts SEO.
 *  - malformed values throw
 *  - a production build with no URL configured throws (no localhost fallback)
 */
export function resolveSiteUrl(env: SiteEnv): URL {
  const explicit = env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return parseOrigin(explicit, "NEXT_PUBLIC_SITE_URL");

  const vercel = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return parseOrigin(`https://${vercel}`, "VERCEL_PROJECT_PRODUCTION_URL");

  if (env.NODE_ENV === "production") {
    throw new Error(
      "NEXT_PUBLIC_SITE_URL must be set for production builds (see .env.example).",
    );
  }
  return new URL(DEV_FALLBACK_URL);
}

function parseOrigin(value: string, source: string): URL {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${source} is not a valid URL: "${value}"`);
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error(`${source} must be http(s): "${value}"`);
  }
  // Keep only the origin so "https://x.dev/path/" can't leak into canonicals.
  return new URL(url.origin);
}

export const site = {
  url: resolveSiteUrl({
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    VERCEL_PROJECT_PRODUCTION_URL: process.env.VERCEL_PROJECT_PRODUCTION_URL,
    NODE_ENV: process.env.NODE_ENV,
  }),
  locale: "en_US",
} as const;
