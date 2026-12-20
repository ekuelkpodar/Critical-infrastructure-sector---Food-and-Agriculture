// Capture README screenshots from the locally running app:  node scripts/capture-screenshots.mjs
// Needs the API and the web app running. Uses the system Chrome, or the binary named in ATLAS_E2E_CHROME.
import { chromium } from "@playwright/test";

const BASE = process.env.ATLAS_E2E_URL ?? "http://localhost:3000";
const OUT = new URL("../docs/screenshots/", import.meta.url).pathname;
const SHOTS = [
  ["overview", "/overview", "dark"],
  ["overview-light", "/overview", "light"],
  ["atlas", "/atlas", "light"],
  ["commodity", "/crops/corn", "dark"],
  ["journey", "/journeys/bread-wheat-to-loaf", "light"],
  ["food-dollar", "/food-dollar", "dark"],
  ["graph", "/graph?path=from-gas-to-grain", "dark", async (page) => { await page.waitForTimeout(4000); }],
  ["supply-chain", "/supply-chain", "dark"],
  ["cyber-defense", "/cyber-defense", "light"],
  ["food-safety", "/food-safety", "dark"],
  ["simulation", "/simulation?model=supply-disruption&seed=42", "dark", async (page) => { await page.getByRole("button", { name: "Run simulation" }).click(); await page.getByText("Average service level").waitFor(); }],
  ["assessment", "/assessment", "light", async (page) => {
    await page.getByRole("button", { name: /^Governance/ }).click();
    const levels = [3, 2, 4, 1];
    for (let i = 0; i < 4; i++) await page.getByRole("radio", { name: new RegExp(`^${levels[i]} `) }).nth(i).click();
    await page.getByText(/4 of 56 practices rated/).waitFor();
  }, false],
  ["academy", "/academy", "light"],
  ["regulations", "/regulations", "dark"],
];

const chromePath = process.env.ATLAS_E2E_CHROME;            // a Chromium binary already on the machine
const browser = await chromium.launch(chromePath ? { executablePath: chromePath, args: ["--no-sandbox"] } : { channel: "chrome" });
for (const [name, path, theme, act, top = true] of SHOTS) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, colorScheme: theme });
  await ctx.addInitScript((t) => { localStorage.setItem("atlas.theme", t); localStorage.setItem("atlas.tour", "done"); }, theme);
  const page = await ctx.newPage();
  await page.goto(BASE + path, { waitUntil: "networkidle" });
  await page.locator("h1").first().waitFor();
  if (act) await act(page);
  await page.waitForTimeout(2500);                      // charts, map and graph layout settle
  await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });   // hide the framework's development badge
  if (top) await page.evaluate(() => { window.scrollTo(0, 0); document.querySelector("main")?.scrollTo?.(0, 0); });
  await page.screenshot({ path: `${OUT}${name}.png` });
  console.log("saved", name);
  await ctx.close();
}
await browser.close();
