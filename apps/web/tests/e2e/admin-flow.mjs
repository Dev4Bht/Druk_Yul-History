// End-to-end editorial workflow test against a THROWAWAY copy of content (DRUK_CONTENT_ROOT). Needs: next start on :59100 with that env.
import { chromium } from "playwright";
import fs from "node:fs";
const base = "http://localhost:59100", creds = Object.fromEntries(fs.readFileSync(process.argv[2], "utf8").trim().split("\n").map((l) => l.split(/\s+/)));
const b = await chromium.launch({ channel: "chrome" }); const results = []; const ok = (n, c) => { results.push([c ? "PASS" : "FAIL", n]); };
const login = async (ctx, u) => { const p = await ctx.newPage(); await p.goto(base + "/admin/login"); await p.fill("[name=user]", u); await p.fill("[name=password]", creds[u]); await Promise.all([p.waitForURL(/\/admin$/), p.click("button:has-text('Sign in')")]); return p; };
// 1 unauthenticated access is redirected
let c = await b.newContext(); let p = await c.newPage(); await p.goto(base + "/admin/records"); ok("unauthenticated /admin/records → login", p.url().includes("/admin/login"));
// 2 wrong password
await p.fill("[name=user]", "editor1"); await p.fill("[name=password]", "wrong-password-123"); await p.click("button:has-text('Sign in')"); await p.waitForTimeout(600); ok("wrong password rejected", (await p.content()).includes("Sign-in failed"));
// 3 forged cookie rejected
await c.addCookies([{ name: "druk_session", value: Buffer.from(JSON.stringify({ user: "x", role: "admin", exp: Date.now() + 1e6 })).toString("base64url") + ".AAAA", url: base }]);
await p.goto(base + "/admin"); ok("forged admin cookie rejected", p.url().includes("/admin/login"));
// 4 editor: cannot move draft→reviewed without page refs; can after verifying; cannot publish
const ed = await b.newContext(); const e = await login(ed, "editor1"); const id = "evt-zhabdrung-arrival-1616";
await e.goto(`${base}/admin/records/${id}`);
ok("editor: 'Move to reviewed' disabled while pages unverified", await e.locator("button:has-text('Move to reviewed')").isDisabled());
for (const i of [0, 1]) { await e.fill(`#pg${i}`, `${10 + i}-${12 + i}`); await Promise.all([e.waitForURL(/msg=/), e.locator(`form:has(#pg${i}) button`).click()]); }
ok("editor: page refs saved", (await e.content()).includes("Page reference saved"));
await e.locator("button:has-text('Move to reviewed')").waitFor(); ok("editor: reviewed now enabled", await e.waitForFunction(() => [...document.querySelectorAll("button")].some((b) => b.textContent.includes("Move to reviewed") && !b.disabled), null, { timeout: 5000 }).then(() => true).catch(() => false));
await Promise.all([e.waitForURL(/msg=Moved/), e.locator("button:has-text('Move to reviewed')").click()]);
ok("editor: moved to reviewed", (await e.content()).includes("draft → reviewed"));
ok("editor: cannot publish (button disabled)", await e.locator("button:has-text('Move to published')").isDisabled());
// 5 historian: four-eyes satisfied (different user) → publish works
const hi = await b.newContext(); const h = await login(hi, "historian1"); await h.goto(`${base}/admin/records/${id}`);
ok("historian: publish enabled (two sources, different reviewer)", await h.locator("button:has-text('Move to published')").isEnabled());
await Promise.all([h.waitForURL(/msg=Moved/), h.locator("button:has-text('Move to published')").click()]);
ok("historian: published", (await h.content()).includes("reviewed → published"));
ok("revision history lists both actors", (await h.content()).includes("editor1") && (await h.content()).includes("historian1"));
// 6 server-side enforcement: editor POSTs a publish directly (bypassing the disabled button)
await e.goto(`${base}/admin/records/evt-simtokha-dzong-1629`);
await e.evaluate(() => { const f = document.querySelector("form:has(input[name=to][value=published])"); if (f) { f.querySelector("button").disabled = false; } });
await e.evaluate(() => { const f = [...document.forms].find((x) => x.querySelector("input[name=to]")?.value === "reviewed"); const t = f.querySelector("input[name=to]"); t.value = "published"; f.querySelector("button").disabled = false; f.requestSubmit(); });
await e.waitForURL(/msg=/); ok("server blocks forced skip-step publish by editor", (await e.content()).includes("Blocked"));
// 7 public contribution: honeypot, validation, success, appears in queue
const pub = await b.newContext(); const q = await pub.newPage(); await q.goto(base + "/contribute");
await q.fill("[name=message]", "short"); await q.check("[name=consent]"); await q.evaluate(() => document.querySelector("form").noValidate = true); await q.click("button:has-text('Send')"); await q.waitForURL(/e=invalid/); ok("invalid contribution rejected", true);
await q.fill("[name=message]", "The Treaty of Sinchula date should be cross-checked against the Aris text; I can supply a page reference."); await q.fill("[name=contact]", "test@example.org"); await q.check("[name=consent]"); await q.click("button:has-text('Send')"); await q.waitForURL(/sent=1/); ok("valid contribution accepted", true);
await q.goto(base + "/contribute"); await q.evaluate(() => (document.querySelector("[name=website]").value = "bot")); await q.fill("[name=message]", "x".repeat(30)); await q.check("[name=consent]"); await q.click("button:has-text('Send')"); await q.waitForURL(/sent=1/);
await e.goto(base + "/admin/submissions"); const body = await e.content(); ok("submission visible to editor, bot one dropped", body.includes("Sinchula") && !body.includes("xxxxxxxx"));
// XSS probe: hostile markup submitted by the public must render as inert text
await q.goto(base + "/contribute"); await q.fill("[name=message]", `<img src=x onerror="window.__pwned=1"> <script>window.__pwned=1</script> probe text here`); await q.check("[name=consent]"); await q.click("button:has-text('Send')"); await q.waitForURL(/sent=1/);
await e.goto(base + "/admin/submissions"); await e.waitForTimeout(800);
ok("hostile markup rendered as inert text (no img element, no script ran)", (await e.evaluate(() => !document.querySelector("img[src='x']") && !window.__pwned)) && (await e.content()).includes("&lt;img src=x"));
// 8 contributors/public cannot see admin; no-store of secrets
const r = await (await pub.request.get(base + "/admin/submissions", { maxRedirects: 0 })).status(); ok("public GET /admin/submissions is a redirect (3xx/307)", r >= 300 && r < 400);
console.log(results.map((x) => x.join("  ")).join("\n")); console.log(results.some((x) => x[0] === "FAIL") ? "SOME FAILED" : "ALL PASSED");
await b.close();
