import { notFound } from "next/navigation";
import { portfolio, projectCategoryLabels } from "@/content/portfolio";
import { getProjectBySlug, listProjects } from "@/content/queries";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from "@/lib/seo/og-card";

// Per-project card, so shared project links show the project's own title.
export const alt = "Project card";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export function generateStaticParams() {
  return listProjects(portfolio).map((project) => ({ slug: project.slug }));
}

export const dynamicParams = false;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProjectBySlug(portfolio, slug);
  if (!project) notFound();
  return renderOgCard({
    title: project.title,
    subtitle: `${projectCategoryLabels[project.category]} by ${portfolio.name}`,
  });
}
