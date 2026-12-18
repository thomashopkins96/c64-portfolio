import { portfolio } from "@/content/portfolio";
import { routes } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  description: portfolio.tagline,
  path: routes.home,
});

/**
 * The home page is just the C64 screen: the banner and READY. prompt come
 * from the layout. The heading is visually hidden so screen readers and
 * search engines still get a page topic; the content lives on /about.
 */
export default function Home() {
  return (
    <h1 className="visually-hidden">
      {portfolio.name}: {portfolio.headline}
    </h1>
  );
}
