import type { PortfolioContent } from "./portfolio";

/** Text that marks content as not-yet-real. Matched case-insensitively. */
export const PLACEHOLDER_MARKERS = ["placeholder", "your name", "example.com", "your-handle"] as const;

/**
 * Walk every string in the content and report where a placeholder marker
 * appears, as readable paths like "projects[0].outcome".
 *
 * `unknown` (not `any`) forces us to narrow with typeof/Array.isArray before
 * touching the value, so the compiler checks each branch.
 */
export function findPlaceholders(content: PortfolioContent): string[] {
  const hits: string[] = [];

  const walk = (value: unknown, path: string): void => {
    if (typeof value === "string") {
      const lower = value.toLowerCase();
      if (PLACEHOLDER_MARKERS.some((m) => lower.includes(m))) hits.push(path);
    } else if (Array.isArray(value)) {
      value.forEach((item, i) => walk(item, `${path}[${i}]`));
    } else if (typeof value === "object" && value !== null) {
      for (const [key, child] of Object.entries(value)) {
        walk(child, path ? `${path}.${key}` : key);
      }
    }
  };

  walk(content, "");
  return hits;
}

/**
 * Throw if a *production deploy* would publish placeholder content.
 * Gated on Vercel's VERCEL_ENV (not NODE_ENV) so local builds and preview
 * deploys still work with placeholders while you fill content in.
 */
export function assertPublishable(content: PortfolioContent, vercelEnv: string | undefined): void {
  if (vercelEnv !== "production") return;
  const hits = findPlaceholders(content);
  if (hits.length > 0) {
    throw new Error(`Placeholder content in production deploy: ${hits.join(", ")}`);
  }
}
