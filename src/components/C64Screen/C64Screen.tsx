import type { ReactNode } from "react";
import styles from "./C64Screen.module.css";

export const MAIN_CONTENT_ID = "main";

interface C64ScreenProps {
  children: ReactNode;
  /** Rendered above the page content, e.g. the main navigation. */
  nav?: ReactNode;
  /** Rendered below the page content, e.g. the interactive terminal prompt. */
  footer?: ReactNode;
}

/**
 * The C64 border + screen frame. A Server Component (no "use client"), so the
 * banner and every page's content arrive as plain HTML that crawlers can read.
 * The banner is decorative and hidden from assistive tech.
 */
export function C64Screen({ children, nav, footer }: C64ScreenProps) {
  return (
    <div className={styles.border}>
      <a className={styles.skipLink} href={`#${MAIN_CONTENT_ID}`}>
        Skip to content
      </a>
      <div className={styles.screen}>
        <div className={styles.banner} aria-hidden="true">
          <p>**** Commodore 64 Basic V2 ****</p>
          <p>64K RAM system 38911 basic bytes free</p>
        </div>
        {nav}
        <main id={MAIN_CONTENT_ID} className={styles.main}>
          {children}
        </main>
        {footer}
      </div>
    </div>
  );
}
