import type { Metadata } from "next";
import { portfolio } from "@/content/portfolio";
import { site } from "@/lib/site";

/** Title used on the home page and as the fallback everywhere else. */
export const siteTitle = `${portfolio.name} | ${portfolio.headline}`;

/**
 * Social card images are always passed explicitly. A page's `openGraph`
 * replaces the inherited one (image included), and once a page sets
 * `images` in config, that also wins over an opengraph-image file in the
 * same segment. Explicit beats relying on either precedence rule.
 */
const DEFAULT_IMAGE_PATH = "/opengraph-image"; // app/opengraph-image.tsx

export interface PageSeo {
  /** Page-specific title; omit on the home page to use `siteTitle`. */
  title?: string;
  description: string;
  /** Path relative to the site root, e.g. "/projects/site-crawler". */
  path: string;
  /** Open Graph type: profile for the home page, article for detail pages. */
  type?: "website" | "profile" | "article";
  /** Path of this page's social card; defaults to the site-wide card. */
  imagePath?: string;
}

/**
 * Build a page's Metadata with a canonical URL and complete Open Graph tags.
 *
 * Why rebuild openGraph every time? Next.js merges metadata *shallowly*: a
 * page that sets `openGraph` replaces the layout's whole openGraph object,
 * so fields like siteName would silently disappear if only set in the layout.
 *
 * Relative URLs ("/projects") are resolved against `metadataBase`, which the
 * root layout sets from `site.url`.
 */
export function pageMetadata({
  title,
  description,
  path,
  type = "website",
  imagePath = DEFAULT_IMAGE_PATH,
}: PageSeo): Metadata {
  // <title> gets the layout's "%s | Name" template; social titles don't,
  // so build the full string for them here.
  const socialTitle = title ? `${title} | ${portfolio.name}` : siteTitle;
  const image = { url: imagePath, width: 1200, height: 630, alt: socialTitle };
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      url: path,
      siteName: portfolio.name,
      locale: site.locale,
      title: socialTitle,
      description,
      images: [image],
    },
    twitter: { card: "summary_large_image", title: socialTitle, description, images: [image] },
  };
}
