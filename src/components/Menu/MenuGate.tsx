"use client";

import type { ReactNode } from "react";
import { MENU_ID } from "./menuStore";
import { useMenuOpen } from "./useMenuOpen";

/**
 * Shows its children (the server-rendered SiteNav) only while the menu is
 * open. `hidden` keeps the links in the HTML, so crawlers still find them,
 * while removing them from view and from the accessibility tree; the
 * Terminal's hint button is the accessible way to open it.
 */
export function MenuGate({ children }: { children: ReactNode }) {
  const open = useMenuOpen();
  return (
    <div id={MENU_ID} hidden={!open}>
      {children}
    </div>
  );
}
