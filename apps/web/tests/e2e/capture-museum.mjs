import { chromium } from "playwright";
import fs from "node:fs";
const out = process.argv[2] ?? "./museum-frames"; fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const p = await b.newPage({ viewport: { width: 1280, height: 900 } }); const errs = [];
p.on("pageerror", (e) => errs.push(String(e))); p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
for (const slug of ["punakha-dzong", "trongsa-dzong", "simtokha-dzong"]) {
  await p.goto(`http://localhost:59000/museum/${slug}`); await p.waitForSelector("canvas", { timeout: 20000 }); await p.waitForTimeout(2500);
  await p.screenshot({ path: `${out}/${slug}.png` });
}
// interact: open a hotspot, drag to rotate
await p.goto("http://localhost:59000/museum/punakha-dzong"); await p.waitForSelector("canvas"); await p.waitForTimeout(1500);
await p.getByRole("button", { name: /Auto-rotate/ }).click(); await p.waitForTimeout(500);
await p.getByRole("button", { name: /Utse/ }).click({ timeout: 8000 }).catch((e) => errs.push("hotspot click: " + e.message.split("\n")[0])); await p.waitForTimeout(400);
const box = await p.locator("canvas").boundingBox(); await p.mouse.move(box.x + 400, box.y + 250); await p.mouse.down(); await p.mouse.move(box.x + 700, box.y + 230, { steps: 12 }); await p.mouse.up(); await p.waitForTimeout(600);
await p.screenshot({ path: `${out}/punakha-interact.png` });
console.log(JSON.stringify({ hotspotCard: await p.locator("aside").count(), errs }));
await b.close();
