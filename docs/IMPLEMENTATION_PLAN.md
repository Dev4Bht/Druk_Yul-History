# IMPLEMENTATION PLAN & CHECKLIST

Status legend: ✅ done · 🟡 started / partial · ⬜ not started

## Honest scope statement
The master brief describes many person-years of work (full 3D reconstructions, 20-dzongkhag histories, reviewed Dzongkha, licensed archive photography, expert editorial review). This repository delivers a **working, verifiable foundation** plus a flagship first slice. Everything not yet done is listed below and in `HISTORICAL_RESEARCH_PLAN.md` (gaps). Nothing is hidden behind decorative UI.

## Phase checklist
| Phase | Scope | Status |
|---|---|---|
| 1 Discovery & architecture (redone 2026-11-27) | 9 planning docs rewritten to match the classical design direction and imported artwork; asset library inventoried, safety-scanned and checksummed (28 SVGs); district coverage gap list | ✅ |
| 2 Research foundation | Registry, schema + validator, safe fetcher, discovery stage **run live** (50 IA candidates, `docs/RESEARCH_LOG.md`), dates/sanitise/promotion gate; 16 Python tests | 🟡 no text extraction/OCR/entity extraction on real documents yet; no candidate has passed permission review |
| 3 Visual foundation | Design tokens, typography, layout, nav, era palettes; B&W theme for Eras I–V | 🟡 no ornament components yet |
| 4 Flagship cinematic | Opening scene verified frame-by-frame with Playwright (`pnpm --filter @druk-yul/web e2e:opening`, fake clock, 9 timestamps): soft layered ridges, drifting mist, sunrise, supplied Druk sweeping in then settling upper-right, dzong plate, title lockup, skip/returning-visitor logic confirmed. Era IV is a text chapter + plate | 🟡 mural/map/monarchy sequences not started; wind audio untested (needs a user gesture) |
| 5 Journey engine | **Rebuilt as real WebGL (Active-Theory-style, 2026-11-30):** `/journey` flies a camera through a 3D procedural Himalayan valley (GLSL shaders: 260k-particle terrain + solid ground, river, sky/stars/sun, mist sheets), scroll drives the camera path, cursor ripples the land, bloom + film grain + chromatic aberration that reacts to scroll speed, supplied dzongs rise from the ground in-world, the Druk flies through the valley, word-masked headings. Earlier Canvas2D version superseded. Previous notes: a full-screen scroll-driven experience. GSAP ScrollTrigger is the single controller; one canvas renders sky/sun/stars, 6 parallax ridges with rim light, mist, river (Eras IV–V), motes; DOM layers: depth-blurred era panels, dzongs that rise from the ground, dragon crossing into Eras IV and VI, prayer flags in Era VIII, era rail. Eras I–V monochrome, colour blooms at VI. Reduced-motion / save-data / no-JS get the readable contents list. Verified by Playwright frames at 11 scroll positions + phone viewport; engine maths unit-tested | 🟡 no audio; Eras I–III/VII/IX have landscape only (no sourced art); no modern-Bhutan transition; scenes not yet lazy-split; no WebGL/shaders (Canvas2D) |
| 6 Archive & atlas | Archive keyword search built; MapLibre atlas (20 present-day dzongkhags, 6 places, time slider, place cards) built, no basemap/terrain/routes/historical borders; Postgres FTS not started | 🟡 |
| 7 3D museum | `/museum` + `/museum/[slug]`: React Three Fiber viewer (orbit/zoom/auto-rotate, accessible DOM hotspots, lazy-loaded, 2D-plate fallback without WebGL2/Lite) with 3 provisional parametric dzong models (Punakha, Trongsa, Simtokha); each exhibit page has background, location, construction period, developments, features, sources, accuracy statement, credits. Verified in Chrome via Playwright (render, drag, hotspot, no console errors) | 🟡 only 3 of ~22 exhibits; models are generic massing, NOT measured; no LODs/GLB/KTX2/Draco pipeline; no architectural-expert review |
| 8 Editorial platform | Protected `/admin` console (login, dashboard, records, per-record review, citation page-ref verification, notes, revision history, public-submission triage, research-candidate triage) + public `/contribute` portal. RBAC (contributor/editor/historian/admin); enforced workflow gate (review needs verified page refs; publish needs historian/admin, ≥2 sources or primary evidence, and a different person than the reviewer; demotion needs a reason). 11 unit tests + 17 Playwright checks incl. forged cookie, forced skip-step POST, honeypot, XSS probe | 🟡 file-backed store (JSON + `content/_editorial/log.jsonl`) — not Postgres; no user-management UI (users via env); no translation-review/asset-approval/duplicate-detection screens; in-memory rate limiter (single instance); no 2FA |
| 9 Optimisation & deploy | Lighthouse, a11y, security, deploy | ⬜ |

## Rules for progress
- A phase is ✅ only when its code runs, tests pass, and gaps are documented.
- Update this table after each phase.

## Dependencies chosen (verified on npm 2026-11-27)
next 16.4.6 · three 0.187.0 · gsap 3.15.1 · maplibre-gl 6.19.0 · @react-three/fiber 9.8.2 · zod 4.6.7 · drizzle-orm 0.45.4 · tailwindcss 4.3.5.
Licences to confirm at install: GSAP (free incl. ScrollTrigger under current GSAP licence — re-verify), Three (MIT), MapLibre (BSD-3), R3F (MIT).

## Phase 1 redo — what changed
- Design direction: dark "editorial" look replaced by classical printed-book system; old eras monochrome.
- Assets: 28 supplied SVGs organised under `assets/svg/{dragons,dzongs,dzongs-bw,backgrounds}` with `assets/manifest.json`; unsafe-content scanner added.
- Excluded on purpose: Chinese-style dragons, 3D models, people portraits (see ASSET_MANIFEST).
- Open: Bhutanese artist review of artwork; Dzongkha reviewer. (Artwork licence confirmed CC BY 4.0 by the owner, 2026-11-30.)

## Update — dzongkhag directory & era plates
- `/dzongkhags` and `/dzongkhags/[slug]` (20 pages): principal dzong per the owner's `district-checklist.csv`, B&W study where one exists (13/20), explicit "history not yet researched", links to related draft records. Monochrome theme.
- Era IV and V chapters carry a B&W plate (Punakha, Trongsa) with a "not surveyed" caption.
- Atlas label fixed: Natural Earth's "Chirang" → Tsirang.
- Still open: district histories (need sourced research), artwork for 7 districts, licence confirmation.

## Update — Phase 4 verification
Found and fixed with captured frames: spiky random mountains, rectangular mist slabs, crude block dzong overlapping the tagline, dragon reappearing over the title at the end. Added favicon (was 404).

## Update — immersive journey (user feedback: 'no animation, not immersive')
Accepted: earlier work was a styled reading site. `/journey` rebuilt as the scroll-driven cinematic. Scripts: `pnpm --filter @druk-yul/web e2e:journey` (needs dev server on :59000). Old contents list lives at `/journey/contents`.

## Update — audio + profiles
- Journey ambience (synthesised wind + river water, opt-in, off by default; river level follows the on-screen river). Sound toggle + Quality selector (Auto/Ultra/Balanced/Lite) with auto-recommendation; Lite and reduced-motion show the readable list, with a way back.
- Verified by Playwright: sound toggles, Lite↔immersive switch round-trips, 60 fps / no long frames on this machine (see PERFORMANCE_BUDGET caveats).
- Not verified: actual audio output quality (headless has no speakers); low-end devices.

## Update — 3D museum
- Remaining brief exhibits not started: Tashichho, Paro Rinpung, Wangdue Phodrang, Jakar, Trashigang, Lhuentse, Gasa dzongs; Paro Taktsang; Kyichu/Jambay/Kurjey Lhakhang; Memorial Chorten; houses, bridges, artefacts, instruments, manuscripts, textiles, tools. Artefact categories need real, licensed object data.
- Bug fixed during build: drei `<Html>` throws a React 19 "unmount while rendering" error every frame → replaced by projected plain DOM buttons.
- `pnpm` script: `node tests/e2e/capture-museum.mjs` (needs dev server on :59000).

## Update — Phase 8 editorial platform
- Run: set `DRUK_SESSION_SECRET` and `DRUK_ADMIN_USERS` in `apps/web/.env.local` (see `.env.example`; hash with `node scripts/hash-password.mjs`). No default accounts exist.
- Found & fixed: password hashes with `$` separators were silently mangled by dotenv variable expansion → format is now `scrypt:salt:hex`.
- Tests: `node tests/e2e/admin-flow.mjs <credsfile>` against a THROWAWAY content copy (`DRUK_CONTENT_ROOT`, `next start -p 59100`). Never run it against real content: it publishes a record with placeholder page numbers.
- Seed content remains 100% draft; no real page references have been verified by a human.

## Update — WebGL journey (Active Theory reference)
- Stack: three + @react-three/fiber + @react-three/postprocessing; GSAP still the only scroll controller (`state.p`).
- Bugs found by frame capture (kept here so they are not repeated):
  1. R3F JSX `uniforms={U}` does NOT share live uniform objects between materials: numeric uniforms (uSat, uCamX/Z) froze at 0 → land stayed grey and terrain stopped following the camera. Fix: build every ShaderMaterial imperatively with the shared `U`.
  2. Camera now stays at the origin; world is rendered camera-relative (noise samples a virtual world position) — robust to large travel distances.
  3. Bright palettes washed out (bloom/fog) → exposure uniform + darker fog; walls need a minimum height so a canyon is always present.
- Active Theory's own site refused to run in headless Chrome ("Not Supported"), so it could not be captured; the technique list is from knowledge of such sites, not a copy of any asset.
- Perf: NOT meaningfully measured — headless uses SwiftShader (software GL). Real-GPU fps, mobile and low-end testing still required. Balanced profile = 90k points, no CA/noise; Lite = reading list.
- Still missing: sound reacts to scenes only crudely; Eras I–III/VII/IX have landscape only; no modern-Bhutan elements; text-mask reveals only on headings.

## Update — every page immersive, each with its own world (owner: "not the same immersive figure at all")
- Rejected approach: one shared valley behind every page. Now the valley belongs to `/journey` only; all other routes use `components/backdrop` (9 distinct fragment-shader worlds, one lightweight renderer, cross-faded by route, reacts to scroll + cursor; 0.75/0.5 resolution scale by profile).
- Shared storytelling kit `components/story.tsx` (Reveal, WordTitle, ScrubText, Counter, Tilt, PageHero) + sticky-year TimelineStory + full-screen Menu + page transitions.
- Bugs found by frame capture: solid world wrapper hid backdrops; `gsap.from` + React dev double-mount left titles stuck hidden (use `fromTo`); lamp glows clipped at cell edges; **MapLibre 6 worker never loaded so the atlas map had never rendered** (worker `.mjs` + shared chunk now served from `/public/vendor/maplibre`).
- Photo credits manifest rebuilt from discovery data (9 photos, all credited). Wikimedia still returns 429 on media downloads; crawler now identifies itself by the public repo URL. Retry later, slowly.
- Not yet done: frame-rate measurement on a real GPU/phone for the new backdrops; accessibility audit of the new menu/overlays; mobile pass on every page.
