// Run from the project root with npx vitest@4.1.0 run --config tests/vitest.config.mjs
import { fileURLToPath } from "node:url";

const config = {
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("../", import.meta.url)),
      // The blog loader runs on the server; use Next's server-side marker for these Node tests.
      "server-only": fileURLToPath(new URL("../node_modules/next/dist/compiled/server-only/empty.js", import.meta.url)),
    },
  },
  test: { include: ["tests/*.test.mjs"] },
};

export default config;
