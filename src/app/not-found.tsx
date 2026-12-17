import type { Metadata } from "next";
import Link from "next/link";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: "File not found",
  robots: { index: false },
};

/** Shown for unknown URLs and whenever a page calls notFound(). */
export default function NotFound() {
  return (
    <>
      <h1>?File not found error</h1>
      <p>That file isn&apos;t on this disk.</p>
      <p>
        <Link href={routes.home}>Return to the directory</Link>
      </p>
    </>
  );
}
