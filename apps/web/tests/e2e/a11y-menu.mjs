// Keyboard checks for the full-screen menu: focus moves in, Tab is trapped, Esc closes and returns focus.
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome" }); const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
await p.goto("http://localhost:59000/archive"); await p.waitForTimeout(2500);
const btn = p.getByRole("button", { name: "Menu" }); await btn.focus(); await p.keyboard.press("Enter"); await p.waitForTimeout(600);
const res = {};
res.focusInMenu = await p.evaluate(() => !!document.activeElement?.closest("#site-menu"));
res.mainInert = await p.evaluate(() => document.getElementById("main").hasAttribute("inert"));
const seen = new Set(); for (let i = 0; i < 14; i++) { await p.keyboard.press("Tab"); seen.add(await p.evaluate(() => document.activeElement?.textContent?.trim().slice(0, 20) + "|" + !!document.activeElement?.closest("#site-menu, header"))); }
res.tabStaysInside = [...seen].every((x) => x.endsWith("true")); res.seen = [...seen];
await p.keyboard.press("Escape"); await p.waitForTimeout(400);
res.closed = await p.evaluate(() => document.getElementById("site-menu").hidden);
res.focusReturned = await p.evaluate(() => document.activeElement?.textContent?.trim());
res.mainInertAfter = await p.evaluate(() => document.getElementById("main").hasAttribute("inert"));
console.log(JSON.stringify(res)); await b.close();
