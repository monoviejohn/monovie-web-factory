import { defineConfig } from "@playwright/test";

// Used by `npm run test:a11y`. Set A11Y_BASE_URL to test an already-running or
// deployed site instead of building and starting one locally.
const external = process.env.A11Y_BASE_URL;

export default defineConfig({
  testDir: "./tests",
  timeout: 60_000,
  use: { baseURL: external ?? "http://localhost:3000" },
  webServer: external
    ? undefined
    : {
        command: "npm run build && npm run start",
        url: "http://localhost:3000",
        reuseExistingServer: true,
        timeout: 180_000,
        env: { NEXT_PUBLIC_SITE_URL: "http://localhost:3000" }
      }
});
