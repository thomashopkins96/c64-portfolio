import type { Metadata } from "next";
import localFont from "next/font/local";
import { C64Screen } from "@/components/C64Screen/C64Screen";
import { MenuGate } from "@/components/Menu/MenuGate";
import { SiteNav } from "@/components/SiteNav/SiteNav";
import { Terminal } from "@/components/Terminal/Terminal";
import { portfolio } from "@/content/portfolio";
import { assertPublishable } from "@/content/validate";
import { siteTitle } from "@/lib/seo/metadata";
import { site } from "@/lib/site";
import "./globals.css";

// Runs at build time (every page uses this layout), so a production deploy
// with placeholder content fails the build instead of going live.
assertPublishable(portfolio, process.env.VERCEL_ENV);

// `variable` defines the --font-c64 custom property that the CSS modules read.
const c64 = localFont({
  src: "./fonts/Commodore-64-v6.3.woff2",
  variable: "--font-c64",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: site.url,
  title: {
    default: siteTitle,
    template: `%s | ${portfolio.name}`,
  },
  description: portfolio.tagline,
  // No `alternates.canonical` here on purpose: a layout canonical would be
  // inherited by every page that forgets its own (including 404s), pointing
  // them all at "/". Each page sets its canonical via pageMetadata().
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={c64.variable}>
      <body>
        {/*
          SiteNav stays a Server Component (its links are in the HTML for
          crawlers); the client-side MenuGate only decides if it's shown.
        */}
        <C64Screen
          nav={
            <MenuGate>
              <SiteNav />
            </MenuGate>
          }
          footer={<Terminal />}
        >
          {children}
        </C64Screen>
      </body>
    </html>
  );
}
