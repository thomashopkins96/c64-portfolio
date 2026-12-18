import type { MetadataRoute } from "next";
import { portfolio } from "@/content/portfolio";
import { listProjects } from "@/content/queries";
import { routes } from "@/lib/routes";
import { site } from "@/lib/site";

/**
 * Generated from the same content and route table as the pages, so a new
 * project shows up here automatically.
 *
 * No `lastModified`, `changeFrequency` or `priority`: Google ignores the
 * latter two, and a fake "now" lastModified on every build teaches crawlers
 * to distrust it. Add real per-project dates to content if you want it.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    routes.home,
    routes.about,
    routes.projects,
    ...listProjects(portfolio).map((p) => routes.project(p.slug)),
    routes.skills,
    routes.experience,
  ];
  return paths.map((path) => ({ url: new URL(path, site.url).href }));
}
