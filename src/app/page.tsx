import { JsonLd } from "@/components/JsonLd/JsonLd";
import { portfolio } from "@/content/portfolio";
import { pageMetadata } from "@/lib/seo/metadata";
import { personJsonLd } from "@/lib/seo/jsonld";
import { site } from "@/lib/site";

export const metadata = pageMetadata({
  description: portfolio.tagline,
  path: "/",
  type: "profile",
});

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
