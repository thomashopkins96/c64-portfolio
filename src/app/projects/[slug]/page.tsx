import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd/JsonLd";
import { portfolio, projectCategoryLabels } from "@/content/portfolio";
import { getProjectBySlug, listProjects } from "@/content/queries";
import { routes } from "@/lib/routes";
import { projectJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { site } from "@/lib/site";

/**
 * Tells Next.js every slug at build time, so each project page is
 * prerendered to static HTML (best for crawlers and speed).
 */
export function generateStaticParams() {
  return listProjects(portfolio).map((project) => ({ slug: project.slug }));
}

// Only the slugs above exist: any other slug is a 404 at the routing level,
// with a real 404 status (see next.config.ts for why this needs
// cacheComponents off).
export const dynamicParams = false;

// Next 16: `params` is a Promise, so these functions are async and await it.
// PageProps<"/projects/[slug]"> is a global helper type generated from routes.
export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(portfolio, slug);
  if (!project) return {};
  return pageMetadata({
    title: project.title,
    description: project.summary,
    path: routes.project(project.slug),
    type: "article",
    imagePath: `${routes.project(project.slug)}/opengraph-image`,
  });
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = getProjectBySlug(portfolio, slug);
  // notFound() throws, so TS knows `project` is defined below this line.
  if (!project) notFound();

  return (
    <article>
      <Breadcrumbs
        crumbs={[
          { name: "Home", path: routes.home },
          { name: "Projects", path: routes.projects },
          { name: project.title, path: routes.project(project.slug) },
        ]}
      />
      <JsonLd data={projectJsonLd(project, site.url)} />

      <h1>{project.title}</h1>
      <p>{projectCategoryLabels[project.category]}</p>
      <p>{project.summary}</p>

      <h2>Problem</h2>
      <p>{project.problem}</p>
      <h2>Solution</h2>
      <p>{project.solution}</p>
      <h2>Outcome</h2>
      <p>{project.outcome}</p>

      <h2>Tech</h2>
      <ul>
        {project.tech.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>

      {(project.repoUrl || project.liveUrl) && (
        <>
          <h2>Links</h2>
          <ul>
            {project.repoUrl && (
              <li>
                <a href={project.repoUrl}>Source code</a>
              </li>
            )}
            {project.liveUrl && (
              <li>
                <a href={project.liveUrl}>Live site</a>
              </li>
            )}
          </ul>
        </>
      )}
    </article>
  );
}
