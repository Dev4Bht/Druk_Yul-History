// Measures frame pacing while scrolling the entire journey, per quality profile; checks sound + quality controls.
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome" });
const run = async (profile, vp) => {
  const c = await b.newContext({ viewport: vp }); const p = await c.newPage();
  await p.addInitScript((pr) => localStorage.setItem("druk-profile", pr), profile);
  await p.goto("http://localhost:59000/journey"); await p.waitForSelector("canvas"); await p.waitForTimeout(800);
  const r = await p.evaluate(async () => {
    const wrap = document.querySelector("canvas").closest(".relative"), total = wrap.offsetHeight - innerHeight, start = wrap.offsetTop;
    const ts = []; let on = true; const tick = (t) => { ts.push(t); on && requestAnimationFrame(tick); }; requestAnimationFrame(tick);
    const dur = 6000, t0 = performance.now();
    await new Promise((res) => { const step = () => { const k = Math.min(1, (performance.now() - t0) / dur); scrollTo(0, start + k * total); k < 1 ? requestAnimationFrame(step) : res(); }; step(); });
    on = false; const d = ts.slice(1).map((t, i) => t - ts[i]).sort((a, b) => a - b);
    return { frames: ts.length, fps: +(ts.length / (dur / 1000)).toFixed(1), p50ms: +d[d.length >> 1].toFixed(1), p95ms: +d[Math.floor(d.length * 0.95)].toFixed(1), worstMs: +d[d.length - 1].toFixed(1) };
  });
  await c.close(); return r;
};
console.log("ultra   desktop", JSON.stringify(await run("ultra", { width: 1440, height: 900 })));
console.log("balanced desktop", JSON.stringify(await run("balanced", { width: 1440, height: 900 })));
console.log("balanced phone  ", JSON.stringify(await run("balanced", { width: 390, height: 844 })));
// controls
const c = await b.newContext({ viewport: { width: 1280, height: 800 } }); const p = await c.newPage();
await p.goto("http://localhost:59000/journey"); await p.waitForSelector("canvas");
await p.getByRole("button", { name: /Sound: off/ }).click();
console.log("sound toggled on:", await p.getByRole("button", { name: /Sound: on/ }).count() === 1);
await Promise.all([p.waitForNavigation(), p.selectOption("select", "lite")]); await p.waitForTimeout(1000);
console.log("lite -> reading view, canvas:", await p.locator("canvas").count(), "contents items:", await p.locator("ol > li").count());
await b.close();

