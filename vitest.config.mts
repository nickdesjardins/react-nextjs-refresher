/**
 * Vitest config, based on node_modules/next/dist/docs/app/guides/testing/vitest.md.
 *
 * - resolve.tsconfigPaths: resolves the "@/..." import alias from tsconfig.json.
 *   (The Next.js guide uses the vite-tsconfig-paths plugin; Vite 8 does this
 *   natively and warns that the plugin is redundant.)
 * - react(): JSX transform for .tsx test files.
 * - jsdom: a browser-like DOM for React Testing Library.
 *
 * - alias "server-only": Next.js resolves `import "server-only"` itself, so the
 *   package isn't installed (installing it is optional, per
 *   docs/app/getting-started/server-and-client-components.md). Tests have no
 *   client bundle to protect, so it maps to the no-op build Next ships.
 *
 * Scope: unit tests for Client Components, hooks and plain functions.
 * Async Server Components are not supported by Vitest (see the guide); they
 * are exercised by `next build`, which prerenders every page.
 */
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
    alias: {
      "server-only": fileURLToPath(
        new URL("./node_modules/next/dist/compiled/server-only/empty.js", import.meta.url),
      ),
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    include: ["**/*.test.{ts,tsx}"],
    exclude: ["node_modules/**", ".next/**"],
  },
});
