import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Mirror the "@/*" path alias from tsconfig.json so tests can use it too.
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    // .test.tsx files are component tests; each opts into a simulated
    // browser with a `// @vitest-environment jsdom` comment at the top, so
    // the pure .test.ts suites keep running in fast plain Node.
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
