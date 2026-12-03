import path from "node:path";
import { defineConfig } from "vitest/config";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";

// Three groups of tests, run together with `npm test`:
// - unit: plain functions and the API route, in Node
// - components: React components with React Testing Library, in a fake browser (jsdom)
// - storybook: every story renders in real Chromium and is checked with axe
export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname) },
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          environment: "node",
          include: ["{lib,app}/**/*.test.ts"],
          // a fixed time zone, so date tests give the same result on any computer
          env: { TIMEZONE: "Europe/Ljubljana" },
        },
      },
      {
        extends: true,
        test: {
          name: "components",
          environment: "jsdom",
          include: ["{components,app}/**/*.test.tsx"],
          setupFiles: ["./vitest.setup.ts"],
          env: { TIMEZONE: "Europe/Ljubljana" },
        },
      },
      {
        extends: true,
        plugins: [storybookTest({ configDir: path.join(import.meta.dirname, ".storybook") })],
        test: {
          name: "storybook",
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
  },
});
