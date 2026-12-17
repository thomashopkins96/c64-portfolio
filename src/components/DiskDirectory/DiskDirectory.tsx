import Link from "next/link";
import type { Directory } from "@/lib/disk";
import styles from "./DiskDirectory.module.css";

interface DiskDirectoryProps {
  directory: Directory;
  /** Accessible name for the list, e.g. "Site sections". */
  label: string;
}

/**
 * Renders a disk listing as a real navigation list. Block counts, quotes and
 * padding are decorative (aria-hidden), so screen readers hear
 * "Projects, link" rather than `3 spaces quote Projects quote PRG`.
 */
export function DiskDirectory({ directory, label }: DiskDirectoryProps) {
  return (
    <nav aria-label={label} className={styles.directory}>
      <p className={styles.header} aria-hidden="true">
        {directory.header}
      </p>
      <ul>
        {directory.rows.map((row) => (
          <li key={row.href}>
            <span aria-hidden="true">{row.blocks}&quot;</span>
            <Link href={row.href}>{row.name}</Link>
            <span aria-hidden="true">
              &quot;{row.padding}
              {row.type}
            </span>
          </li>
        ))}
      </ul>
      <p aria-hidden="true">{directory.footer}</p>
    </nav>
  );
}
