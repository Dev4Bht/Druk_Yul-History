# ARCHITECTURE

```
 Sources ──► research-engine (Python) ──► candidate claims (JSON, status=extracted)
                                              │  human review (admin, Phase 8)
                                              ▼
                                    content/*.json  (status draft→reviewed→published)
                                              │ validated by @druk-yul/historical-schema (Zod)
                                              ▼
                       apps/web (Next.js, SSR/SSG)  ──► Postgres (later) + FTS/trigram
```

## Principles
- **Content-first, JS-optional.** Pages render historical text server-side. Cinematic layers are progressive enhancement.
- **Single source of truth**: `/content` JSON validated in CI. Postgres + Drizzle is introduced in Phase 6/8 for search and editorial workflow; the JSON remains the import format.
- **Provenance**: every record → `citations[]` → `sourceId` in `content/sources/registry.json`.
- **Security**: crawler uses allow-listed hosts, blocks private/link-local IPs after DNS resolution, enforces robots.txt, rate limits, size/time caps, content-type allow-list. Crawled text is data only.

## Rendering profiles
`ultra | balanced | lite` chosen from `deviceMemory`, `hardwareConcurrency`, `prefers-reduced-motion`, `saveData`, WebGL2 probe; user override in localStorage (Zustand store). Lite = static SVG/CSS scenes.

## Animation control
GSAP (+ScrollTrigger) owns scroll progress → exposes a single `progress` value; WebGL scenes read it, they do not own scroll. No Lenis initially.

## Search plan
Phase 6: Postgres `tsvector` + `pg_trgm`. Dzongkha: tokenise on tsheg/shad (་ ། ) with a dedicated test corpus before trusting ranking; Meilisearch only if needed.

## Packages
`historical-schema` (Zod, validator) · `design-system` (tokens) · others reserved (ui, animation-engine, scene-engine, search) — created empty on purpose, populated as phases land.

## Asset pipeline
`assets/svg/**` (source) → `scripts/build_asset_manifest.py` (safety scan + checksums → `assets/manifest.json`) → copied to `apps/web/public/art/`. SVGs are used via `<img>` (never inlined) so embedded content can't execute. Planned: build step to copy instead of manual `cp`.

## Visual layers
`globals.css` semantic tokens (`--bg --fg --rubric --rule`) are switched by scope classes: default paper, `.stage` (dark opening), `.theme-mono` (Eras I–V greyscale). Masthead is a client component reading the path to pick scope.
