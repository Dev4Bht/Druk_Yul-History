# PERFORMANCE BUDGET

| Metric | Budget |
|---|---|
| Initial JS (route `/journey`, `/archive`) | ≤ 150 KB gz, no 3D |
| Opening scene chunk | dynamic import, ≤ 60 KB gz (Canvas2D/GLSL, no three.js) |
| LCP (mobile, 4G) | ≤ 2.5 s |
| CLS | ≤ 0.1 |
| INP | ≤ 200 ms |
| Scroll/animation | 60 fps capable devices; rAF paused when off-screen or tab hidden |
| 3D models (Phase 7) | ≤ 3 MB each (Meshopt+KTX2), LODs |
Profiles: ultra / balanced / lite (see ARCHITECTURE). Lite must work with zero WebGL.
Measure with Lighthouse in Phase 9; numbers recorded here.

## Measured (2026-11-30, `apps/web/tests/e2e/measure-journey.mjs`)
Full journey scrolled programmatically over 6 s in desktop Chrome (headless, Apple-silicon Mac, dev server):
| Profile / viewport | fps | p95 frame | worst frame |
|---|---|---|---|
| Ultra 1440×900 | 60.2 | 16.7 ms | 16.8 ms |
| Balanced 1440×900 | 60.2 | 16.8 ms | 16.8 ms |
| Balanced 390×844 | 60.2 | 16.8 ms | 16.8 ms |
**Caveats:** this machine is fast and the run is vsync-capped, so it shows *no dropped frames here*, not headroom. Not tested: mid/low-end Android, throttled CPU, battery, Safari/Firefox. Next: repeat with Chrome CPU throttling 4×/6× and on a real mid-range phone. Lighthouse not yet run.
## Profiles (implemented)
Auto picks from `hardwareConcurrency`, `deviceMemory`, viewport width, `saveData`; manual override persists (`localStorage druk-profile`). Ultra: DPR≤1.5, 70 motes, 2 mist puffs/ridge. Balanced: DPR 1, 30 motes, 1 puff. Lite: no canvas — the readable contents list. Reduced-motion → Lite behaviour.
