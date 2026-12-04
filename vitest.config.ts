import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  test: {
    environment: "node",
    server: { deps: { inline: ["next-auth"] } },
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    env: {
      SKIP_ENV_VALIDATION: "1",
      DATABASE_URL: "file::memory:",
      AUTH_SECRET: "test-secret",
    },
  },
});
