import { expect, test } from "@playwright/test";

const API_URL = "http://localhost:3000/api";

test.describe("Shared Server-Side Grid Contract (Identical on Angular & React)", () => {
  test.beforeEach(async ({ request }) => {
    const res = await request.post(`${API_URL}/grid/reset`);
    expect(res.ok()).toBeTruthy();
  });

  test("filters via URL query params and restores previous filter on browser Back", async ({ page }) => {
    await page.goto("/grid");
    await expect(page.getByTestId("grid-row").first()).toBeVisible();

    await page.getByTestId("grid-status").selectOption("blocked");
    await expect(page).toHaveURL(/status=blocked/);
    await expect(page.getByTestId("grid-row").first()).toContainText("blocked");

    await page.goBack();
    await expect(page).not.toHaveURL(/status=blocked/);
  });

  test("Latest Filter Wins: slow first response never overwrites faster second filter", async ({ page }) => {
    let seenFirst = false;
    await page.route("**/api/grid**", async (route) => {
      const url = route.request().url();
      if (!seenFirst && url.includes("status=blocked")) {
        seenFirst = true;
        await new Promise((r) => setTimeout(r, 700));
      }
      await route.continue();
    });

    await page.goto("/grid");
    await expect(page.getByTestId("grid-row").first()).toBeVisible();

    await page.getByTestId("grid-status").selectOption("blocked");
    await page.getByTestId("grid-status").selectOption("completed");

    await expect(page).toHaveURL(/status=completed/);
    // Wait long enough for delayed first request to arrive if it wasn't cancelled/ignored
    await page.waitForTimeout(900);
    const rows = page.getByTestId("grid-row");
    const count = await rows.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i += 1) {
      await expect(rows.nth(i)).toContainText("completed");
    }
  });
});
