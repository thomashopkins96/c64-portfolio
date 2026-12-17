import { portfolio } from "@/content/portfolio";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from "@/lib/seo/og-card";

// File convention: Next.js turns this into /opengraph-image and adds the
// og:image / twitter:image tags to every route without its own image.
export const alt = `${portfolio.name}, ${portfolio.headline}`;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOgCard({ title: portfolio.name, subtitle: portfolio.headline });
}
