// Captures the opening cinematic at fixed timestamps using Playwright's fake clock (deterministic).
// Usage: node tests/e2e/capture-opening.mjs [outDir]   (dev/prod server must run on :59000)
import { chromium } from "playwright";
import fs from "node:fs";
const out = process.argv[2] ?? "./opening-frames";
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on("response", (r) => r.status() >= 400 && errors.push(r.status() + " " + r.url()));
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await page.clock.install({ time: 0 });
await page.goto("http://localhost:59000/");
await page.waitForSelector("canvas");
let t = 0;
for (const target of [0.5, 3, 5, 7, 8.5, 9.5, 10.5, 12, 14.5]) {
  await page.clock.runFor((target - t) * 1000); t = target;
  await page.screenshot({ path: `${out}/t${String(target).replace(".", "_")}.png` });
}
const seen = await page.evaluate(() => localStorage.getItem("druk-intro-seen"));
const skipVisible = await page.getByRole("button", { name: "Skip intro" }).count();
console.log(JSON.stringify({ seenFlagAfterFinish: seen, skipButtonStillShown: skipVisible, errors }));
// Second visit must skip the intro (returning visitor)
await page.reload(); await page.waitForSelector("canvas");
console.log("returning visitor sees Skip button:", await page.getByRole("button", { name: "Skip intro" }).count());
console.log("title visible:", await page.getByRole("heading", { name: "DRUK YUL" }).isVisible());
await browser.close();
