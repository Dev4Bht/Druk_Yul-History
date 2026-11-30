# NOTICE — licences of non-code material

The **source code** in this repository is MIT-licensed (see `LICENSE`). Everything below keeps its own terms.

| Material | Where | Licence | Credit |
|---|---|---|---|
| Supplied vector artwork (dzong studies, backgrounds, Druk illustrations) | `assets/svg/`, `apps/web/public/art/` | **CC BY 4.0** — released by the project owner (confirmed 2026-11-30) | "Druk Yul project owner (Dev4Bht)". The dzong drawings are *stylised facade studies based on public visual references — not surveyed elevations or exact tracings.* The Druk illustrations are currently **not displayed** on the site (owner decision). |
| Photographs | `assets/photographs/`, `apps/web/public/photos/` | Individual creators' licences (CC0, CC BY, CC BY-SA) via **Wikimedia Commons** | Photographer, licence and Commons page URL for every image are in `assets/photographs/manifest.json` and shown beside each image on the site. Images stay under their own licences; CC BY-SA images remain share-alike. |
| Map boundaries | `assets/maps/`, `apps/web/public/data/dzongkhags.geojson` | **Public domain** (Natural Earth, naturalearthdata.com) | Present-day, generalised boundaries; names relabelled to current dzongkhag names. |
| Historical record summaries | `content/` | MIT with the code; **independently written summaries** | Underlying facts are cited to the works named in each record. Copyrighted books are cited by title only; no text is reproduced. **All records are drafts awaiting expert review.** |
| MapLibre GL JS worker files | `apps/web/public/vendor/maplibre/` | **BSD-3-Clause** (copyright MapLibre contributors) — redistributed unmodified from the `maplibre-gl` npm package; its licence text ships in that package | https://github.com/maplibre/maplibre-gl-js |
| Fonts | loaded via `next/font` | SIL Open Font License 1.1 | Cormorant Garamond, Source Serif 4, Noto Serif Tibetan |
| Libraries | `package.json` | Their own licences (mostly MIT/BSD). **GSAP** is free to use under its own licence but is not OSI open source; it is a dependency and is not redistributed in this repository. | — |

## Not covered / caveats
- Historical content is **unreviewed** and must not be cited as authoritative until reviewed by qualified Bhutanese or Himalayan historians.
- Dzongkha text other than the project title is unreviewed.
- Cultural imagery should be reviewed by Bhutanese artists before wider use.
