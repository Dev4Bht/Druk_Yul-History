// Captures key pages (with the persistent WebGL world behind them) at chosen scroll positions.
import { chromium } from "playwright";
import fs from "node:fs";
const out = process.argv[2] ?? "./page-frames"; fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = [];
p.on("pageerror", (e) => errs.push(String(e))); p.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 200)));
const shot = async (name, path, ys = [0], wait = 3500) => { await p.goto("http://localhost:59000" + path); await p.waitForTimeout(wait);
  for (const y of ys) { await p.evaluate((yy) => scrollTo(0, yy), y); await p.waitForTimeout(2500); await p.screenshot({ path: `${out}/${name}${ys.length > 1 ? "-" + y : ""}.png` }); } };
await shot("home", "/", [0], 6000);
await shot("timeline", "/timeline", [0, 1500, 4200]);
await shot("archive", "/archive", [0, 700]);
await shot("dzongkhags", "/dzongkhags", [0, 800]);
await shot("museum-exhibit", "/museum/punakha-dzong", [0, 900]);
await shot("about", "/about", [0, 1300]);
await shot("methodology", "/methodology", [900]);
await shot("era-chapter", "/journey/early-kingdoms-and-buddhism", [0, 700]);
await p.goto("http://localhost:59000/archive"); await p.waitForTimeout(2500); await p.getByRole("button", { name: "Menu" }).click(); await p.waitForTimeout(1500); await p.screenshot({ path: `${out}/menu.png` });
console.log(JSON.stringify({ errs: [...new Set(errs)].map((e) => e.slice(0, 300)).slice(0, 6) })); await b.close();
