# DRUK YUL — Through the Ages
**འབྲུག་ཡུལ།** · *The Land. The Legends. The Legacy.*

A living digital museum of Bhutanese history: an immersive scroll-driven WebGL journey, a searchable cited archive, an atlas, a provisional 3D heritage museum, and an editorial platform so Bhutanese historians can review and correct what is published.

> **Status: early research build — not ready for public release.**
> Every historical record is a **draft** awaiting expert review; no page reference has been verified by a human; Dzongkha beyond the title is unreviewed; the artwork has not been reviewed by a Bhutanese artist. See [What is and isn't done](#what-is-and-isnt-done).

---

## What's in it

| Area | Route | State |
|---|---|---|
| Page worlds | every page except `/` and `/journey` | Each page has its own full-screen shader world (not one shared scene): Archive = drifting manuscript folios, Timeline = falling years, Atlas = living contour map, Museum = spotlight stage, Districts = prayer-flag winds, Sources = constellation network, Methodology = marbled ink, About/chapters = dawn above clouds, Contribute = butter-lamp light. Scroll-revealed storytelling, masked titles, counters, full-screen menu, page transitions |
| Opening cinematic | `/` | The 3D valley flown automatically (slow glide, then endless drift, cursor stirs the land) with the title lockup; plays every visit; Canvas2D sunrise fallback when WebGL/3D is off; reduced-motion safe |
| Immersive journey | `/journey` | Real WebGL (three + R3F + GLSL): fly down a procedural Himalayan valley on scroll; particle terrain, river, sky, mist, bloom/grain/chromatic aberration; framed credited photographs; Eras I–V black-and-white, colour from Era VI |
| Journey as text | `/journey/contents`, `/journey/[era]` | Readable, server-rendered fallback and chapter pages |
| Timeline | `/timeline` | Dated records with precision shown |
| Archive | `/archive`, `/archive/[slug]` | 27 events, 10 people, 6 places, 14 sources; interim keyword search |
| Atlas | `/atlas` | MapLibre; 20 present-day dzongkhags (Natural Earth, public domain); time slider; no historical borders drawn |
| Dzongkhags | `/dzongkhags`, `/dzongkhags/[slug]` | 20 districts; principal dzong + study where one exists; histories **not yet researched** |
| Museum | `/museum`, `/museum/[slug]` | 3 provisional parametric dzong models (generic massing — **not measured**) |
| Editorial console | `/admin` | Login, dashboard, record review, citation verification, notes, revision history, submission & candidate triage |
| Contribute | `/contribute` | Public correction/source/translation form → editors' queue |
| Method & sources | `/methodology`, `/sources`, `/about` | Honest coverage numbers and source registry |

## Principles (non-negotiable)

1. **Never fabricate** dates, quotations, references, page numbers or translations.
2. Every record is **classified** (archaeological, documented, primary source, academic interpretation, religious tradition, oral history, legend, disputed, unverified, artistic reconstruction). Legends are never presented as established fact.
3. Nothing is **published** without a human editor. Publishing needs a historian/admin, ≥2 sources (or primary evidence), and a *different* person than the reviewer (four-eyes).
4. Crawled content is **untrusted data**. All fetching goes through one guarded fetcher (SSRF guard, robots.txt, rate limits).
5. No AI-generated imagery as historical evidence; no animated royal faces; no invented sacred symbols; illustrations are captioned as stylised, never as reconstructions.
6. Content stays readable with JavaScript, 3D and audio off.

## Repository layout

```
apps/web/                  Next.js 16 (App Router, TypeScript, Tailwind v4) — the site
  src/components/journey/  WebGL journey (engine.ts maths, scene/ shaders + R3F world, audio.ts)
  src/components/museum/   R3F viewer + parametric dzong model
  src/lib/                 content loader, rbac, workflow gate, session, editorial store, museum data
  tests/e2e/               Playwright capture/measure/admin scripts
packages/
  historical-schema/       Zod schemas + content validator (pnpm validate:content)
  design-system/           tokens (palette, era colours, classification labels, monochrome eras)
services/research-engine/  Python research pipeline (safe fetcher, discovery, extraction helpers, verification gate)
content/                   events / people / places / sources (JSON, source of truth); _editorial/ (review log, submissions)
assets/                    svg (supplied artwork), maps (Natural Earth), photographs (Wikimedia Commons, credited)
docs/                      plan, architecture, research plan, source registry, design system, storyboard, asset manifest, perf budget, research log
scripts/                   asset manifest builder, password hasher, photo sync/sheet
```

## Run it

Requirements: Node 20+ (tested on 24), pnpm, Python 3.11+ (for the research engine), Google Chrome (for Playwright scripts).

```bash
pnpm install
pnpm dev                    # http://localhost:59000
pnpm build
pnpm test                   # schema + web unit tests
pnpm validate:content       # schema + referential integrity of /content
pnpm research:test          # Python tests (no network)
```

### Editorial console (optional)
There are **no default accounts**. Create `apps/web/.env.local` (see `.env.example`):

```bash
node scripts/hash-password.mjs 'a long passphrase'     # prints scrypt:<salt>:<hex>
# DRUK_SESSION_SECRET=<≥32 random chars>   (openssl rand -base64 48)
# DRUK_ADMIN_USERS=[{"user":"editor1","role":"editor","hash":"scrypt:..."}]
```
Roles: `editor`, `historian`, `admin` (public `contributor` never enters the console). Use `:` — not `$` — in hashes; dotenv expands `$`.

### End-to-end checks (dev server on :59000)
```bash
pnpm --filter @druk-yul/web e2e:opening     # opening cinematic frames
pnpm --filter @druk-yul/web e2e:journey     # journey frames across eras
node apps/web/tests/e2e/capture-museum.mjs
node apps/web/tests/e2e/admin-flow.mjs <creds-file>   # run ONLY against a throwaway content copy (DRUK_CONTENT_ROOT, port 59100)
```
Headless Chrome uses software GL: screenshots are valid, **frame-rate numbers are not**.

## Research pipeline

`services/research-engine` — discovery → permission review → polite retrieval → extraction → candidate claims → human review → publish.

- `crawlers/safe_fetch.py`: allow-listed hosts, public-IP-only (SSRF), robots.txt, per-host rate limit, size/type caps, no redirects.
- `discovery/ia_discover.py`: Internet Archive metadata (50 candidates; see `docs/RESEARCH_LOG.md`).
- `discovery/commons_photos.py` / `commons_download.py`: openly licensed photographs (CC0 / PD / CC BY / CC BY-SA only) saved to `assets/photographs` with photographer, licence and page URL.
  - **Owner-authorised exception (2026-11-30):** `commons.wikimedia.org/w/api.php` is queried despite a generic robots.txt Disallow, under Wikimedia's published API etiquette; scoped to that path and logged. Image files come from `upload.wikimedia.org` (robots-permitted). Wikimedia rate-limits (HTTP 429): downloads run slowly (≈12 s apart).
- Not built yet: text extraction/OCR on real documents, entity/date extraction at scale, per-source permission checks for the Bhutanese institutions.

Photographs: `python3 -I scripts/sync_photos.py` copies credited files to `apps/web/public/photos` and writes `apps/web/src/data/photos.json`. Every displayed photo shows photographer + licence + link, and is captioned *present-day photograph* when used for a past era.

## What is and isn't done

**Works and verified:** journey, archive, atlas, dzongkhag directory, museum viewer, editorial console + contribution portal (17 browser checks, 16+ unit tests, 19 Python tests), asset safety scanner, discovery runs.

**Not done:**
- **History content:** all records draft; Eras I, III, VIII, IX have none; contested modern topics not yet covered; no district histories; no verified page refs; no Dzongkha reviewer.
- **Imagery:** supplied SVG artwork (author/licence unconfirmed) and the supplied Druk illustration were **removed from the journey/opening at the owner's request**; the site now shows **real credited photographs only** (54 from Wikimedia Commons; districts without a photo are text-only, no placeholders). The supplied SVG dzong studies are no longer displayed.
- **Museum:** 3 of ~22 exhibits; models are generic massing, not surveyed reconstructions; no GLB/Meshopt/KTX2 pipeline.
- **Search:** interim keyword search only — Postgres FTS/trigram/pgvector and Dzongkha tokenisation not built. **AI guide** ("The Druk Archivist") not built.
- **Journey polish:** performance not measured on real GPUs/phones; audio basic; some eras landscape-only.
- **Not started:** royal gallery (needs licensed photographs), deployment, Lighthouse/a11y audits, user-management UI, 2FA, Postgres store for the editorial platform.

**Needs people:** a Bhutanese/Himalayan historian or editor to review records; a Dzongkha reviewer; a Bhutanese artist/architect to review any artwork or model.

## Documentation

`docs/IMPLEMENTATION_PLAN.md` (phase checklist & changelog) · `ARCHITECTURE.md` · `HISTORICAL_RESEARCH_PLAN.md` · `SOURCE_REGISTRY.md` · `CULTURAL_DESIGN_SYSTEM.md` · `ANIMATION_STORYBOARD.md` · `ASSET_MANIFEST.md` · `PERFORMANCE_BUDGET.md` · `RESEARCH_LOG.md` · and `CLAUDE.md` for contributor/agent rules.

## Licences & credits

- Code and documentation: **MIT** (`LICENSE`).
- Map boundaries: Natural Earth (public domain).
- Photographs: individual creators via Wikimedia Commons under their stated licences — credits are in `assets/photographs/manifest.json` and shown beside each image.
- Supplied SVG artwork (`assets/svg`): **CC BY 4.0**, released by the project owner (credit: Druk Yul project owner, Dev4Bht). Dzong drawings are stylised studies, not surveyed elevations.
- Full third-party table: `NOTICE.md`.
- Fonts: Cormorant Garamond, Source Serif 4, Noto Serif Tibetan (SIL OFL, via next/font).
