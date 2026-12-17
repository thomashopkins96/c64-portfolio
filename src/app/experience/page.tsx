import { Breadcrumbs } from "@/components/Breadcrumbs/Breadcrumbs";
import { portfolio } from "@/content/portfolio";
import { routes } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Experience",
  description: `Work history of ${portfolio.name}, ${portfolio.headline}.`,
  path: routes.experience,
});

export default function ExperiencePage() {
  return (
    <>
      <Breadcrumbs
        crumbs={[
          { name: "Home", path: routes.home },
          { name: "Experience", path: routes.experience },
        ]}
      />
      <h1>Experience</h1>
      {portfolio.experience.map((job) => (
        <section key={`${job.company}-${job.period}`}>
          <h2>
            {job.role}, {job.company}
          </h2>
          <p>{job.period}</p>
          <ul>
            {job.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
