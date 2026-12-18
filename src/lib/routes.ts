/**
 * The one place URL paths are defined. Pages, navigation, the sitemap,
 * JSON-LD and (Phase 3) the terminal's LOAD command all build links from
 * here, so renaming a route is a one-line change.
 */
export const routes = {
  home: "/",
  about: "/about",
  projects: "/projects",
  project: (slug: string) => `/projects/${slug}`,
  skills: "/skills",
  experience: "/experience",
} as const;

export interface Section {
  /** Terminal "file name", e.g. LOAD "SKILLS",8 */
  name: string;
  label: string;
  href: string;
}

/** Top-level sections, in display order. */
export const sections: readonly Section[] = [
  { name: "ABOUT", label: "About", href: routes.about },
  { name: "PROJECTS", label: "Projects", href: routes.projects },
  { name: "SKILLS", label: "Skills & certifications", href: routes.skills },
  { name: "EXPERIENCE", label: "Experience", href: routes.experience },
];
