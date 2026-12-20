import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Every navigation entry plus representative detail pages: each must render a heading and no error state.
const ROUTES = ["/", "/overview", "/ecosystem", "/atlas", "/graph", "/cross-sector", "/industries", "/chemicals", "/fertilizer", "/segments/petrochemicals", "/segments/industrial-gases",
  "/segments/specialty-chemicals", "/segments/pharmaceutical-chemicals", "/segments/polymers-materials", "/facilities", "/organizations", "/supply-chain", "/raw-materials", "/statistics", "/trade", "/economy",
  "/environment", "/technology", "/cyber", "/cyber-defense", "/physical-security", "/process-safety", "/incidents", "/regulations", "/emergency", "/resilience", "/simulation", "/research",
  "/emerging-tech", "/academy", "/reports", "/data", "/assistant", "/assessment", "/account", "/admin", "/search?q=ammonia", "/browse/security",
  "/industries/3253", "/chemicals/ammonia", "/regulations/cfats", "/cyber-defense/network-segmentation", "/incidents/bp-texas-city-2005", "/process-safety/pha", "/academy/introduction-to-critical-infrastructure"];

for (const route of ROUTES) {
  test(`renders ${route}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const res = await page.goto(route);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page.getByText("Something went wrong")).toHaveCount(0);
    await expect(page.getByText("data service is not reachable")).toHaveCount(0);
    expect(errors, errors.join("\n")).toEqual([]);
  });
}

test("unknown records show a not-found page, not an error", async ({ page }) => {
  await page.goto("/chemicals/not-a-real-chemical");
  await expect(page.getByText(/not found|could not be found|doesn’t exist|does not exist/i).first()).toBeVisible();
});

for (const route of ["/overview", "/chemicals/ammonia", "/cyber-defense", "/regulations/cfats", "/assessment", "/academy/introduction-to-critical-infrastructure", "/data", "/atlas"]) {
  for (const theme of ["light", "dark"] as const) {
    test(`no serious accessibility violations on ${route} (${theme})`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem("atlas.theme", t), theme);
      await page.goto(route);
      await expect(page.locator("h1").first()).toBeVisible();
      await page.waitForTimeout(1200);                       // let charts and the map finish their first paint
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).exclude(".maplibregl-map").exclude("[data-nextjs-dev-overlay]").exclude("nextjs-portal").analyze();
      const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious.map((v) => `${v.id}: ${v.nodes.length} × ${v.nodes[0]?.html.slice(0, 160)}`)).toEqual([]);
    });
  }
}
