/**
 * Portfolio content — the single source of truth for WHAT the site says.
 *
 * Server-rendered pages, SEO metadata/JSON-LD, and the C64 terminal all read
 * from here, so content never lives inside UI or command code.
 *
 * Write text in normal sentence case: the C64 look uppercases it with CSS,
 * while crawlers and screen readers still get readable mixed-case text.
 */

/** `as const` object + derived union type: the TS idiom for an enum. */
export const ProjectCategory = {
  SeoTool: "seo-tool",
  WebApp: "web-app",
  Automation: "automation",
} as const;
export type ProjectCategory = (typeof ProjectCategory)[keyof typeof ProjectCategory];

/** `Record<K, V>` forces a label for every category: add one, and TS errors here. */
export const projectCategoryLabels: Record<ProjectCategory, string> = {
  [ProjectCategory.SeoTool]: "SEO tool",
  [ProjectCategory.WebApp]: "Web app",
  [ProjectCategory.Automation]: "Automation",
};

export interface Project {
  /** URL segment and terminal "file name": /projects/<slug>, LOAD "<SLUG>",8 */
  slug: string;
  title: string;
  category: ProjectCategory;
  /** One sentence, reused as the meta description. Aim for 120–160 chars. */
  summary: string;
  problem: string;
  solution: string;
  outcome: string;
  tech: readonly string[];
  repoUrl?: string;
  liveUrl?: string;
}

export interface SkillGroup {
  category: string;
  items: readonly string[];
}

export interface Certification {
  name: string;
  issuer: string;
  year: number;
  url?: string;
}

export interface Job {
  company: string;
  role: string;
  period: string;
  highlights: readonly string[];
}

export interface PortfolioContent {
  name: string;
  headline: string;
  /** Used as the site-wide meta description. */
  tagline: string;
  about: readonly string[];
  projects: readonly Project[];
  skills: readonly SkillGroup[];
  certifications: readonly Certification[];
  experience: readonly Job[];
  contact: {
    email: string;
    github?: string;
    linkedin?: string;
  };
}

// PLACEHOLDER — replace with your real details.
export const portfolio: PortfolioContent = {
  name: "Your Name",
  headline: "Technical SEO Engineer",
  tagline:
    "Technical SEO engineer who builds crawlers, performance monitors and structured-data tooling to grow organic search.",
  about: [
    "I sit where search engines meet software: I diagnose crawl, render and indexation problems, then write the code that fixes them at scale.",
    "Most of my work is building internal SEO tooling in Python, Go and TypeScript, and shipping it as small cloud-native services.",
  ],
  projects: [
    {
      slug: "site-crawler",
      title: "Site Crawler",
      category: ProjectCategory.SeoTool,
      summary:
        "A concurrent Go crawler that audits status codes, canonicals, hreflang and internal links across sites with 500k+ URLs.",
      problem:
        "Desktop crawlers ran out of memory on large sites and couldn't run on a schedule.",
      solution:
        "Wrote a bounded worker-pool crawler in Go that streams results to BigQuery and runs nightly on Cloud Run Jobs.",
      outcome: "Placeholder: cut full-site audit time from 9 hours to 40 minutes.",
      tech: ["Go", "BigQuery", "Cloud Run Jobs"],
      repoUrl: "https://github.com/your-handle/site-crawler",
    },
    {
      slug: "cwv-monitor",
      title: "Core Web Vitals Monitor",
      category: ProjectCategory.SeoTool,
      summary:
        "A dashboard that tracks field Core Web Vitals from the CrUX API per page template and alerts on regressions.",
      problem:
        "Performance regressions shipped unnoticed until Search Console flagged them weeks later.",
      solution:
        "Pulled CrUX data daily per template, stored history, and posted Slack alerts when p75 LCP or INP crossed thresholds.",
      outcome: "Placeholder: caught 6 regressions before they reached Search Console.",
      tech: ["Python", "CrUX API", "Next.js"],
    },
    {
      slug: "schema-generator",
      title: "Schema Markup Generator",
      category: ProjectCategory.Automation,
      summary:
        "A typed generator that turns product and article data into validated JSON-LD for rich results at build time.",
      problem: "Hand-written structured data drifted from page content and failed validation.",
      solution:
        "Generated JSON-LD from the same typed data as the page, with validation in CI against schema.org types.",
      outcome: "Placeholder: rich-result eligible pages went from 30% to 95%.",
      tech: ["TypeScript", "schema.org", "GitHub Actions"],
    },
  ],
  skills: [
    {
      category: "Technical SEO",
      items: ["Crawl budget", "JavaScript SEO", "Structured data", "Core Web Vitals", "International SEO"],
    },
    {
      category: "Engineering",
      items: ["Python", "Go", "TypeScript", "Next.js", "SQL"],
    },
    {
      category: "Tools & Platforms",
      items: ["Google Search Console", "GA4", "Screaming Frog", "BigQuery", "Google Cloud"],
    },
  ],
  certifications: [
    { name: "Google Analytics Certification", issuer: "Google", year: 2025 },
    { name: "Associate Cloud Engineer", issuer: "Google Cloud", year: 2024 },
  ],
  experience: [
    {
      company: "Acme Corp",
      role: "Technical SEO Engineer",
      period: "2023 - Present",
      highlights: ["Placeholder: did a measurable thing.", "Placeholder: did another measurable thing."],
    },
  ],
  contact: {
    email: "you@example.com",
    github: "https://github.com/your-handle",
  },
};
