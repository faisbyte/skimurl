import { defineConfig, devices } from "@playwright/test";

const PORT = 3210;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  reporter: "list",
  // A production server answers in milliseconds; this is headroom for slow CI machines.
  expect: { timeout: 10_000 },
  use: {
    baseURL: `http://localhost:${PORT}`,
    // A regular desktop browser: the headless default looks like a bot and
    // bots are deliberately not counted as clicks.
    userAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    // A production build, not `next dev`: dev compiles each page on first
    // visit, which made the first assertions time out on slow CI runners.
    command: `rm -f e2e.sqlite && drizzle-kit migrate && next build && next start --port ${PORT}`,
    url: `http://localhost:${PORT}/login`,
    timeout: 300_000,
    reuseExistingServer: false,
    env: {
      DATABASE_URL: "file:./e2e.sqlite",
      AUTH_SECRET: "e2e-secret",
      NEXT_DIST_DIR: ".next-e2e",
    },
  },
});
