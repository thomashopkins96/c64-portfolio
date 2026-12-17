import type { PortfolioContent, Project } from "./portfolio";

/**
 * Pure lookups over content. They take content as a parameter (instead of
 * importing it) so tests and the terminal can pass in any data set.
 */

export function listProjects(content: PortfolioContent): readonly Project[] {
  return content.projects;
}

/** Case-insensitive so terminal input like LOAD "SITE-CRAWLER" also matches. */
export function getProjectBySlug(content: PortfolioContent, slug: string): Project | undefined {
  const wanted = slug.toLowerCase();
  return content.projects.find((p) => p.slug === wanted);
}
