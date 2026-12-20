import { expect, test } from "@playwright/test";

for (const route of ["/", "/overview", "/atlas", "/crops/corn", "/journeys/milk-farm-to-fridge", "/food-dollar", "/cyber-defense", "/simulation", "/assessment", "/data"]) {
  test(`mobile layout has no horizontal overflow on ${route}`, async ({ page }) => {
    await page.goto(route);
    await expect(page.locator("h1").first()).toBeVisible();
    await page.waitForTimeout(800);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });
}

test("mobile navigation drawer opens, navigates and closes", async ({ page }) => {
  await page.goto("/overview");
  await page.getByRole("button", { name: "Open navigation" }).click();
  const drawer = page.getByRole("dialog", { name: "Navigation" });
  await expect(drawer).toBeVisible();
  const link = drawer.getByRole("link", { name: "Crops", exact: true });
  if (!(await link.isVisible())) await drawer.getByRole("button", { name: "Farms and Industry", exact: true }).click();     // groups other than the current one start collapsed
  await link.click();
  await expect(page).toHaveURL(/\/crops$/);
  await expect(drawer).toHaveCount(0);
});
