import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// The `@/` imports the site's code uses (tsconfig `paths`), and
// `next/root-params`, which only the Next.js compiler provides.
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL(".", import.meta.url)),
      "next/root-params": fileURLToPath(
        new URL("./test/stubs/root-params.ts", import.meta.url),
      ),
    },
  },
});
