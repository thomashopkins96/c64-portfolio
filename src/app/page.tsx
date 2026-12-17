import { DiskDirectory } from "@/components/DiskDirectory/DiskDirectory";
import { JsonLd } from "@/components/JsonLd/JsonLd";
import { portfolio } from "@/content/portfolio";
import { buildDirectory } from "@/lib/disk";
import { sections } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo/metadata";
import { personJsonLd } from "@/lib/seo/jsonld";
import { site } from "@/lib/site";

export const metadata = pageMetadata({
  description: portfolio.tagline,
  path: "/",
  type: "profile",
});

// Each "file" is sized from the content it leads to, so the listing changes
// as real content is added.
const sectionText: Record<string, string> = {
  PROJECTS: JSON.stringify(portfolio.projects),
  SKILLS: JSON.stringify([portfolio.skills, portfolio.certifications]),
  EXPERIENCE: JSON.stringify(portfolio.experience),
};

const directory = buildDirectory(
  portfolio.name,
  sections.map((s) => ({ name: s.name, href: s.href, text: sectionText[s.name] ?? "" })),
);

// Server Component: rendered to static HTML at build time.
export default function Home() {
  const { contact } = portfolio;
  return (
    <>
      <JsonLd data={personJsonLd(portfolio, site.url)} />
      <h1>
        {portfolio.name}: {portfolio.headline}
      </h1>
      {portfolio.about.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}

      <h2>Directory</h2>
      <p aria-hidden="true">LOAD &quot;$&quot;,8</p>
      <DiskDirectory directory={directory} label="Site sections" />

      <h2>Contact</h2>
      <ul>
        <li>
          Email: <a href={`mailto:${contact.email}`}>{contact.email}</a>
        </li>
        {contact.github && (
          <li>
            <a href={contact.github} rel="me">
              GitHub
            </a>
          </li>
        )}
        {contact.linkedin && (
          <li>
            <a href={contact.linkedin} rel="me">
              LinkedIn
            </a>
          </li>
        )}
      </ul>
    </>
  );
}
