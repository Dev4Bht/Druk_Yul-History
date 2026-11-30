// Mobile (390x844) captures + horizontal-overflow and tap-target audit.
import { chromium } from "playwright";
import fs from "node:fs";
const out = process.argv[2] ?? "./mobile-frames"; fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
const p = await ctx.newPage(); const errs = [];
p.on("pageerror", (e) => errs.push(String(e)));
const routes = ["/", "/journey", "/journey/contents", "/timeline", "/archive", "/archive/evt-founding-of-punakha-dzong", "/atlas", "/museum", "/dzongkhags", "/sources", "/methodology", "/about", "/contribute"];
const report = [];
for (const r of routes) {
  await p.goto("http://localhost:59000" + r); await p.waitForTimeout(r === "/" ? 5000 : 2500);
  await p.evaluate(() => scrollTo(0, 500)); await p.waitForTimeout(1500);
  const m = await p.evaluate(() => {
    const w = document.documentElement.scrollWidth, vw = innerWidth;
    const small = [...document.querySelectorAll("a,button,input,select,textarea")].filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && (b.height < 32) && !e.closest("[hidden]"); }).length;
    return { overflowX: w - vw, smallTargets: small };
  });
  report.push({ r, ...m });
  await p.screenshot({ path: `${out}/${r.replace(/\W+/g, "_") || "home"}.png` });
}
await p.goto("http://localhost:59000/archive"); await p.waitForTimeout(2000); await p.getByRole("button", { name: "Menu" }).click(); await p.waitForTimeout(1500); await p.screenshot({ path: `${out}/menu.png` });
console.log(JSON.stringify({ report, errs: [...new Set(errs)].slice(0, 5) }, null, 1)); await b.close();
