import { defineConfig, devices } from "@playwright/test";

const API_URL = "http://localhost:3334";
const WEB_URL = "http://localhost:5174";

export default defineConfig({
  testDir: "./e2e",
  // The tests share one database, so they run one at a time.
  workers: 1,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: WEB_URL,
    trace: "retain-on-failure",
    timezoneId: "America/Sao_Paulo",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: "node e2e/start-api.mjs",
      url: `${API_URL}/summary`,
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      // Tests the production build, as deployed.
      command: "npx vite build && npx vite preview --port 5174 --strictPort",
      url: WEB_URL,
      reuseExistingServer: false,
      env: { VITE_API_URL: API_URL },
    },
  ],
});
