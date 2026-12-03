import { expect, test } from "@playwright/test";

test.describe("logged out", () => {
  test("the app sends visitors to the welcome page", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/welcome$/);
  });

  test("the calendar is private too", async ({ page }) => {
    await page.goto("/calendar");
    await expect(page).toHaveURL(/\/welcome$/);
  });
});

test.describe("welcome page", () => {
  test("has one main heading and a link to the setup guide", async ({ page }) => {
    await page.goto("/welcome");

    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    // the first "Get your own Fitapp" scrolls down the page, the last one opens the guide
    await page.getByRole("link", { name: "Get your own Fitapp" }).last().click();
    await expect(page).toHaveURL(/\/welcome\/setup$/);
  });
});

test.describe("setup guide", () => {
  test("makes a sync key in the browser", async ({ page }) => {
    await page.goto("/welcome/setup");

    await page.getByRole("button", { name: "Make my sync key" }).click();
    await expect(page.getByText(/^[0-9a-f]{64}$/)).toBeVisible();
  });
});

test.describe("login", () => {
  test("the password field has a label and gets focus", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByLabel("Password")).toBeFocused();
  });

  test("a wrong password shows a message that screen readers announce", async ({ page }) => {
    await page.goto("/login");

    await page.getByLabel("Password").fill("definitely-not-the-password");
    await page.getByRole("button", { name: "Log in" }).click();

    await expect(page).toHaveURL(/error=wrong/);
    // Next.js has its own empty alert for page changes, so look for ours by its text
    const message = page.getByRole("alert").filter({ hasText: "password" });
    await expect(message).toHaveText("That password isn't right. Try again.");
  });
});

test.describe("Apple Watch sync", () => {
  test("rejects a request without the sync key", async ({ request }) => {
    const response = await request.post("/api/sync-health", {
      data: { date: "2026-11-14", activeKcal: 500, basalKcal: 1500 },
    });
    expect(response.status()).toBe(401);
  });
});
