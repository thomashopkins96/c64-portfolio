import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // cacheComponents (and partialPrefetching, which requires it) are off on
  // purpose. The site is fully static, and with them on, unknown project
  // slugs stream a 200 "soft 404" because `dynamicParams = false` is
  // unavailable. Next 17 makes both always-on: when upgrading, move the
  // unknown-slug check into src/proxy.ts so it can return a real 404.
};

export default nextConfig;
