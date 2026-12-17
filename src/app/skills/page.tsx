import { Breadcrumbs } from "@/components/Breadcrumbs/Breadcrumbs";
import { portfolio } from "@/content/portfolio";
import { routes } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Skills & certifications",
  description: `Technical SEO and engineering skills of ${portfolio.name}: ${portfolio.skills
    .flatMap((g) => g.items)
    .slice(0, 6)
    .join(", ")}, and more.`,
  path: routes.skills,
});

export default function SkillsPage() {
  return (
    <>
      <Breadcrumbs
        crumbs={[
          { name: "Home", path: routes.home },
          { name: "Skills & certifications", path: routes.skills },
        ]}
      />
      <h1>Skills &amp; certifications</h1>

      {portfolio.skills.map((group) => (
        <section key={group.category}>
          <h2>{group.category}</h2>
          <ul>
            {group.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}

      <h2>Certifications</h2>
      <ul>
        {portfolio.certifications.map((cert) => (
          <li key={cert.name}>
            {cert.url ? <a href={cert.url}>{cert.name}</a> : cert.name} ({cert.issuer}, {cert.year})
          </li>
        ))}
      </ul>
    </>
  );
}
