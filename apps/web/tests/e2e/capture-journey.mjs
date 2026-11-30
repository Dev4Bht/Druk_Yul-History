// Scrolls the immersive journey and captures a frame at chosen era positions (era float e = progress * 9).
import { chromium } from "playwright";
import fs from "node:fs";
const out = process.argv[2] ?? "./journey-frames", W = +(process.argv[3] ?? 1280), H = +(process.argv[4] ?? 800);
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: W, height: H } });
const errs = []; p.on("pageerror", (e) => errs.push(String(e))); p.on("response", (r) => r.status() >= 400 && errs.push(r.status() + " " + r.url()));
await p.goto("http://localhost:59000/journey"); await p.waitForSelector("canvas", { timeout: 30000 }); await p.waitForTimeout(4000);
const N = 9, total = await p.evaluate(() => { const w = document.querySelector("canvas").closest(".relative"); return w.offsetHeight - innerHeight; }); const base = await p.evaluate(() => document.querySelector("canvas").closest(".relative").offsetTop);
for (const e of [0.5, 1.5, 2.5, 3.1, 3.5, 4.5, 5.0, 5.5, 6.5, 7.5, 8.5]) {
  await p.evaluate((y) => window.scrollTo(0, y), base + (e / N) * total); await p.waitForTimeout(3500);
  await p.screenshot({ path: `${out}/e${String(e).replace(".", "_")}.png` });
}
const state = await p.evaluate(() => ({ h1s: [...document.querySelectorAll("h2")].length, opaque: [...document.querySelectorAll("section[aria-labelledby]")].map((s) => +s.parentElement.style.opacity).filter((o) => o > 0.5).length }));
console.log(JSON.stringify({ total, ...state, errs }));
await b.close();
