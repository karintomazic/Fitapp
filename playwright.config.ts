import { defineConfig, devices } from "@playwright/test";

// Page tests for the public pages (welcome, setup guide, login), run against a
// real production build. They never log in, so they never touch the database.
// The app runs without a password here, so the login form stops before it
// would record a wrong password in the database.
const PORT = 3100;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    // Fitapp is mostly used on a phone
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: `npx next build && npx next start --port ${PORT}`,
    url: `http://localhost:${PORT}/welcome`,
    // reuse a server that is already running locally, start fresh in CI
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    // an empty password wins over the one in .env.local
    env: { APP_PASSWORD: "" },
  },
});
