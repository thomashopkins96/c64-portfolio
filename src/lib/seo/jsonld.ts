/**
 * Pure builders for schema.org JSON-LD. Each takes content + the site URL and
 * returns plain data, so they're unit-testable without rendering anything.
 *
 * The types are deliberately small (only the properties we emit) rather than
 * pulling in a full schema.org type package.
 */
import type { PortfolioContent, Project } from "@/content/portfolio";
import { routes } from "@/lib/routes";

const CONTEXT = "https://schema.org";

/** `@id`s let separate JSON-LD blocks refer to the same entity. */
const personId = (siteUrl: URL) => new URL("/#person", siteUrl).href;

export interface PersonLd {
  "@context": typeof CONTEXT;
  "@type": "Person";
  "@id": string;
  name: string;
  jobTitle: string;
  description: string;
  url: string;
  email: string;
  sameAs: string[];
  knowsAbout: string[];
  hasCredential: { "@type": "EducationalOccupationalCredential"; name: string; recognizedBy: { "@type": "Organization"; name: string } }[];
}

export function personJsonLd(content: PortfolioContent, siteUrl: URL): PersonLd {
  // `filter` with a type predicate narrows (string | undefined)[] to string[].
  const sameAs = [content.contact.github, content.contact.linkedin].filter(
    (url): url is string => url !== undefined,
  );
  return {
    "@context": CONTEXT,
    "@type": "Person",
    "@id": personId(siteUrl),
    name: content.name,
    jobTitle: content.headline,
    description: content.tagline,
    url: siteUrl.href,
    email: `mailto:${content.contact.email}`,
    sameAs,
    knowsAbout: content.skills.flatMap((group) => group.items),
    hasCredential: content.certifications.map((cert) => ({
      "@type": "EducationalOccupationalCredential",
      name: cert.name,
      recognizedBy: { "@type": "Organization", name: cert.issuer },
    })),
  };
}

export interface SoftwareSourceCodeLd {
  "@context": typeof CONTEXT;
  "@type": "SoftwareSourceCode";
  name: string;
  description: string;
  url: string;
  author: { "@id": string };
  programmingLanguage: string[];
  codeRepository?: string;
}

export function projectJsonLd(project: Project, siteUrl: URL): SoftwareSourceCodeLd {
  return {
    "@context": CONTEXT,
    "@type": "SoftwareSourceCode",
    name: project.title,
    description: project.summary,
    url: new URL(routes.project(project.slug), siteUrl).href,
    author: { "@id": personId(siteUrl) },
    programmingLanguage: [...project.tech],
    // Spread an empty object when absent so the key is omitted, not `undefined`.
    ...(project.repoUrl ? { codeRepository: project.repoUrl } : {}),
  };
}

export interface Crumb {
  name: string;
  path: string;
}

export interface BreadcrumbListLd {
  "@context": typeof CONTEXT;
  "@type": "BreadcrumbList";
  itemListElement: { "@type": "ListItem"; position: number; name: string; item: string }[];
}

export function breadcrumbJsonLd(crumbs: readonly Crumb[], siteUrl: URL): BreadcrumbListLd {
  return {
    "@context": CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1, // schema.org positions are 1-based
      name: crumb.name,
      item: new URL(crumb.path, siteUrl).href,
    })),
  };
}

/**
 * Serialize for a <script type="application/ld+json"> tag. JSON.stringify
 * doesn't escape "<", so content containing "</script>" could break out of
 * the tag (XSS). Escaping "<" as < is still valid JSON.
 */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
