import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Runs axe on every public page, in light and in dark mode.
// Any WCAG 2.1 A or AA problem fails the test.
const PAGES = [
  { name: "welcome", path: "/welcome" },
  { name: "setup guide", path: "/welcome/setup" },
  { name: "login", path: "/login" },
  { name: "login with a wrong password message", path: "/login?error=wrong" },
  { name: "login when locked", path: "/login?error=locked" },
];

async function checkA11y(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(results.violations).toEqual([]);
}

for (const { name, path } of PAGES) {
  test(`${name} has no accessibility problems in light mode`, async ({ page }) => {
    await page.goto(path);
    await checkA11y(page);
  });

  test(`${name} has no accessibility problems in dark mode`, async ({ page }) => {
    // the app reads the saved theme before the page paints
    await page.addInitScript(() => localStorage.setItem("theme", "dark"));
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await checkA11y(page);
  });
}
