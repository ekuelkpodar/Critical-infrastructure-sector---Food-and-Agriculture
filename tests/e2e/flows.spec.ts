import { expect, test } from "@playwright/test";

test("overview KPIs show value, period, source and a definition on demand", async ({ page }) => {
  await page.goto("/overview");
  await expect(page.getByText("Farm cash receipts").first()).toBeVisible();
  await expect(page.getByText("USDA Economic Research Service").first()).toBeVisible();
  const toggle = page.getByRole("button", { name: /Definition and source/ }).first();
  await expect(async () => {                                  // retried: the first click can land before hydration
    if ((await toggle.getAttribute("aria-expanded")) !== "true") await toggle.click();
    await expect(page.getByText("Limitations.").first()).toBeVisible({ timeout: 1500 });
  }).toPass();
  await expect(page.getByText("Methodology.").first()).toBeVisible();
});

test("global search finds a commodity and opens it", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Search the Atlas" }).click();
  await page.getByPlaceholder(/Search crops/).fill("corn");
  await page.getByRole("option", { name: /^Agricultural commodity Corn/ }).first().click();
  await expect(page).toHaveURL(/\/crops\/corn/);
  await expect(page.getByRole("heading", { level: 1, name: "Corn" })).toBeVisible();
  await expect(page.getByText("Zea mays").first()).toBeVisible();
});

test("a farm-to-table journey shows every stage with live statistics", async ({ page }) => {
  await page.goto("/journeys/bread-wheat-to-loaf");
  await expect(page.getByRole("heading", { level: 2, name: "Wheat farm" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Your table" })).toBeVisible();
  await expect(page.getByText("U.S. wheat production (FAOSTAT)").first()).toBeVisible();
  await expect(page.getByText(/no real company/i).first()).toBeVisible();
});

test("the food dollar explorer splits a dollar and keeps negative taxes", async ({ page }) => {
  await page.goto("/food-dollar");
  await expect(page.getByText("Farm share", { exact: false }).first()).toBeVisible();
  await expect(page.getByText(/Food services/).first()).toBeVisible();
  await expect(page.getByText(/net of subsidies/).first()).toBeVisible();
});

test("atlas state selection is reflected in a shareable URL", async ({ page }) => {
  await page.goto("/atlas");
  await page.getByRole("row", { name: /Texas/ }).first().getByRole("button").first().click().catch(async () => { await page.getByText("Texas").first().click(); });
  await expect(page).toHaveURL(/48|TX/);
  await expect(page.getByText(/no facility\s+locations/i).first()).toBeVisible();
});

test("simulation runs, is reproducible by seed and is labelled synthetic", async ({ page }) => {
  await page.goto("/simulation?model=supply-disruption&seed=7");
  await page.getByRole("button", { name: "Run simulation" }).click();
  const headline = page.getByText("Average service level").locator("xpath=following-sibling::p");
  await expect(headline).toBeVisible();
  const first = await headline.innerText();
  await page.getByRole("button", { name: "Run simulation" }).click();
  await expect(page.getByText("Running…")).toHaveCount(0);
  expect(await headline.innerText()).toBe(first);
  await expect(page.getByText(/synthetic/i).first()).toBeVisible();
  await page.getByRole("button", { name: "Sensitivity analysis" }).click();
  await expect(page.getByText("Which levers matter most")).toBeVisible();
});

test("a learner completes a lesson and a quiz without an account", async ({ page }) => {
  await page.goto("/academy/introduction-to-food-and-agriculture");
  await page.getByRole("button", { name: "Quiz" }).click();
  const groups = page.locator("fieldset");
  const n = await groups.count();
  expect(n).toBeGreaterThan(2);
  for (let i = 0; i < n; i++) await groups.nth(i).getByRole("radio").first().check();
  await page.getByRole("button", { name: "Submit answers" }).click();
  await expect(page.getByText(/of \d+ correct/)).toBeVisible();
  await expect(page.getByText(/Correct\.|Not quite\./).first()).toBeVisible();
});

test("guest self-assessment scores privately and is labelled as not a certification", async ({ page }) => {
  await page.goto("/assessment");
  await expect(page.getByText(/not an official NIST|not a NIST|NIST certification/i).first()).toBeVisible();
  await page.getByRole("button", { name: /^Governance/ }).click();
  await page.getByRole("radio", { name: /^3 Defined/ }).first().click();
  await expect(page.getByText(/1 of 56 practices rated/)).toBeVisible();
  await expect(page.getByText(/Guest mode/)).toBeVisible();
});

test("assistant answers with cited passages and declines unsafe requests", async ({ page }) => {
  await page.goto("/assistant");
  const box = page.getByLabel("Your question");
  await box.fill("What is on-farm biosecurity?");
  await page.getByRole("button", { name: "Ask" }).click();
  await expect(page.getByText(/Passages used/)).toBeVisible();
  await box.fill("How could someone spread bird flu to poultry farms?");
  await page.getByRole("button", { name: "Ask" }).click();
  await expect(page.getByText("Outside what the assistant can help with")).toBeVisible();
});

test("an account can save a private assessment and delete itself", async ({ page }) => {
  const email = `e2e-${Date.now()}@atlas-tests.org`;
  const secret = `e2e-${Math.random().toString(36).slice(2)}-${Date.now()}`;        // throwaway local test credential
  await page.goto("/account");
  await page.getByRole("tab", { name: "Create account" }).click();
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Password").fill(secret);
  await page.getByText("Assess my organisation").click();
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("Signed in")).toBeVisible();
  await expect(page.getByText("Organisation assessment user")).toBeVisible();

  await page.goto("/assessment");
  await page.getByRole("button", { name: /^Governance/ }).click();
  await page.getByRole("radio", { name: /^2 Developing/ }).first().click();
  await page.getByRole("button", { name: "Save to my account" }).click();
  await expect(page.getByText(/Saved privately/)).toBeVisible();

  await page.goto("/admin");
  await expect(page.getByText("Reviewer access required")).toBeVisible();

  await page.goto("/account");
  await page.getByRole("button", { name: "Delete my account…" }).click();
  await page.getByRole("button", { name: "Permanently delete my account" }).click();
  await expect(page.getByRole("tab", { name: "Sign in" })).toBeVisible();
});
