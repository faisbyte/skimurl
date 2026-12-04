/**
 * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation. This is especially useful
 * for Docker builds.
 */
import "./src/env.js";

/** @type {import("next").NextConfig} */
const config = {
  // Lets the end-to-end server build next to a running dev server.
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  // Pin the project root so a stray lockfile in a parent folder is ignored.
  outputFileTracingRoot: import.meta.dirname,
};

export default config;
