import Link from "next/link";
import { routes, sections } from "@/lib/routes";
import styles from "./SiteNav.module.css";

/** Primary navigation, rendered on the server into every page. */
export function SiteNav() {
  return (
    <nav aria-label="Main" className={styles.nav}>
      <ul>
        <li>
          <Link href={routes.home}>Home</Link>
        </li>
        {sections.map((section) => (
          <li key={section.href}>
            <Link href={section.href}>{section.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
