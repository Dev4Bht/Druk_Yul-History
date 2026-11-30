// Progress tracking + next-chapter hook + "continue where you left off".
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome" }); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on("pageerror", (e) => errs.push(String(e)));
await p.goto("http://localhost:59000/journey/early-kingdoms-and-buddhism"); await p.waitForTimeout(2500);
await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(1500);
const r = {}; r.progressLabel = await p.locator('[aria-label^="Explored"]').first().getAttribute("aria-label");
r.nextLink = await p.locator('nav[aria-label="Chapters"] a').first().getAttribute("href");
await p.locator('nav[aria-label="Chapters"] a').first().click(); await p.waitForTimeout(2500);
await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(1000);
r.after = await p.locator('[aria-label^="Explored"]').first().getAttribute("aria-label");
await p.getByRole("link",{name:"Archive"}).first().click(); await p.waitForTimeout(2000); await p.goto("http://localhost:59000/"); await p.waitForTimeout(1500); await p.getByRole("button", { name: "Menu" }).click(); await p.waitForTimeout(800);
r.continue = await p.getByText("Continue where you left off").count();
r.bar = await p.evaluate(() => !!document.querySelector('div[style*="scaleX"]'));
console.log(JSON.stringify({ ...r, errs })); await b.close();
