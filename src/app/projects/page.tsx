import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs/Breadcrumbs";
import { portfolio, projectCategoryLabels } from "@/content/portfolio";
import { listProjects } from "@/content/queries";
import { routes } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Projects",
  description: `SEO tools and software built by ${portfolio.name}: crawlers, performance monitoring and structured-data automation.`,
  path: routes.projects,
});

export default function ProjectsPage() {
  return (
    <>
      <Breadcrumbs
        crumbs={[
          { name: "Home", path: routes.home },
          { name: "Projects", path: routes.projects },
        ]}
      />
      <h1>Projects</h1>
      {listProjects(portfolio).map((project) => (
        <article key={project.slug}>
          <h2>
            <Link href={routes.project(project.slug)}>{project.title}</Link>
          </h2>
          <p>
            {projectCategoryLabels[project.category]} · {project.tech.join(", ")}
          </p>
          <p>{project.summary}</p>
        </article>
      ))}
    </>
  );
}
