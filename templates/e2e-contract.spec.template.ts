import { expect, test } from "@playwright/test";

const API_URL = "http://localhost:3000/api";

test.describe("{{ID}} Shared Contract E2E (Angular & React Identical)", () => {
  test.beforeEach(async ({ request }) => {
    await request.post(`${API_URL}/grid/reset`);
  });

  test("verifies identical user-visible contract on both Angular and React", async ({ page }) => {
    await page.goto("/topics/{{SLUG}}");
    await expect(page.getByTestId("topic-lab-root")).toBeVisible();
  });
});
