import { test, expect } from "@playwright/test";

const route = "/topics/01-js-ts-runtime-event-loop";
// Set FE01_CHECK_WORK=1 to run the fixed contract against your edits.
const checkWork = process.env.FE01_CHECK_WORK === "1";

for (const fixed of checkWork ? [true] : [false, true]) {
  const mode = checkWork ? "your implementation" : fixed ? "reference" : "starter";
  test(mode + " · sample readiness and replace a retrying filter", async ({ page }) => {
    await page.goto(route + (fixed && !checkWork ? "?reference" : ""));
    const field = (name: string) => page.getByTestId(name);
    await field("probe").click();
    await expect(field("trace")).toContainText("frame");
    await expect(field("trace")).toContainText("timer");
    const order = (await field("trace").innerText()).split(" → ");
    expect(order.indexOf("frame")).toBeGreaterThan(order.indexOf("promise"));
    expect(order.filter(event => event !== "frame")).toEqual(fixed
      ? ["stack", "promise", "timer", "ready"]
      : ["stack", "promise", "early", "timer"]);

    await field("blocked").click();
    await expect(field("lab-status")).toHaveText("Retry scheduled for blocked");
    await field("active").click();
    await expect(field("lab-status")).toHaveText(/^active · \d+ orders$/);
    await expect(field("pending")).toHaveText("0");
    await expect(field("attempts")).toHaveText(fixed ? "2" : "3");
    await expect(field("lab-status")).toHaveText(fixed ? /^active ·/ : /^blocked ·/);
    await field("clear").click();
    await expect(field("lab-status")).toHaveText("Choose a filter");
  });
}
