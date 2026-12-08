import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
      "@content": path.resolve(__dirname, "content"),
    },
  },
  test: {
    include: ["tests/unit/**/*.test.{ts,mjs}"],
    environment: "node",
    coverage: {
      provider: "v8",
      include: ["src/lib/**", "src/i18n/routing.ts", "scripts/postbuild.mjs"],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});
