import Link from "next/link";
import { JsonLd } from "@/components/JsonLd/JsonLd";
import { site } from "@/lib/site";
import { breadcrumbJsonLd, type Crumb } from "@/lib/seo/jsonld";
import styles from "./Breadcrumbs.module.css";

/**
 * Visible breadcrumb trail + matching BreadcrumbList JSON-LD from one list,
 * so what users see and what search engines read can't drift apart.
 * The last crumb is the current page: plain text with aria-current.
 */
export function Breadcrumbs({ crumbs }: { crumbs: readonly Crumb[] }) {
  return (
    <>
      <nav aria-label="Breadcrumb" className={styles.breadcrumbs}>
        <ol>
          {crumbs.map((crumb, i) => (
            <li key={crumb.path}>
              {i === crumbs.length - 1 ? (
                <span aria-current="page">{crumb.name}</span>
              ) : (
                <Link href={crumb.path}>{crumb.name}</Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd data={breadcrumbJsonLd(crumbs, site.url)} />
    </>
  );
}
