import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text"],
      include: ["app/**/*.{ts,tsx}", "api-url.ts"],
      // Next.js wiring that only composes or configures. The production build exercises it.
      exclude: ["**/*.test.{ts,tsx}", "app/layout.tsx", "app/page.tsx", "app/api/**"],
      thresholds: { 100: true },
    },
  },
});
