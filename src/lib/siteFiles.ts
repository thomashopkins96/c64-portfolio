/**
 * The site as a C64 floppy disk: every page a visitor can LOAD is a "file".
 * Shared by the terminal's LIST, HELP and LOAD commands, so both always agree on names and sizes.
 */
import type { PortfolioContent } from "@/content/portfolio";
import { listProjects } from "@/content/queries";
import type { DiskFile } from "@/lib/disk";
import { routes, sections } from "@/lib/routes";

// Each section "file" is sized from the content it leads to, so the listing
// changes as real content is added.
function sectionText(content: PortfolioContent, name: string): string {
  switch (name) {
    case "ABOUT": {
      const { name, headline, tagline, about, contact } = content;
      return JSON.stringify([name, headline, tagline, about, contact]);
    }
    case "PROJECTS":
      return JSON.stringify(content.projects);
    case "SKILLS":
      return JSON.stringify([content.skills, content.certifications]);
    case "EXPERIENCE":
      return JSON.stringify(content.experience);
    default:
      return "";
  }
}

export function sectionFiles(content: PortfolioContent): DiskFile[] {
  return sections.map((s) => ({ name: s.name, href: s.href, text: sectionText(content, s.name) }));
}

export function projectFiles(content: PortfolioContent): DiskFile[] {
  return listProjects(content).map((p) => ({
    name: p.slug.toUpperCase(),
    href: routes.project(p.slug),
    text: JSON.stringify(p),
  }));
}

/** Everything on the disk, in directory order: sections, then projects. */
export function allFiles(content: PortfolioContent): DiskFile[] {
  return [...sectionFiles(content), ...projectFiles(content)];
}

/**
 * Find a file the way the C64 DOS does: case-insensitive exact name, or a
 * trailing `*` wildcard matching a prefix ("SITE*" finds SITE-CRAWLER, and
 * "*" alone finds the first file). Returns the first match.
 */
export function findFile(files: readonly DiskFile[], pattern: string): DiskFile | undefined {
  const wanted = pattern.toUpperCase();
  if (wanted.endsWith("*")) {
    const prefix = wanted.slice(0, -1);
    return files.find((f) => f.name.toUpperCase().startsWith(prefix));
  }
  return files.find((f) => f.name.toUpperCase() === wanted);
}
