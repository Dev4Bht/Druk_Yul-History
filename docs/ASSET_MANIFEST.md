# ASSET MANIFEST

Machine-readable, checksummed list: `assets/manifest.json` — regenerate with `python3 -I scripts/build_asset_manifest.py` (fails if any SVG has scripts, event handlers, `foreignObject`, `<image>` or external links).

## Origin
Repository was empty on 2026-11-27. Artwork was imported from the project owner's shared Drive folder **"Bhutanese SVG Design Library"** (read via the Drive connector / public link). Nothing was overwritten.
**Licence and authorship: TO BE CONFIRMED** for every file below — they are supplied artwork, not yet cleared for public release.

## Accuracy statements
- **Dragons** (`dragons/`): stylised illustration of the Druk; not yet reviewed by a Bhutanese artist.
- **Dzongs, colour** (`dzongs/`): per the source README, "stylized facade/massing studies based on public visual references, not exact tracings or surveyed elevations". Tashichho shows the courtyard facade. Never label these as reconstructions.
- **Dzongs, black & white** (`dzongs-bw/`): reference-based studies; used for the monochrome "old days" eras. Some targets are flagged "verify" in the owner's `district-checklist.csv` (Samtse, Haa).
- **Backgrounds** (`backgrounds/`): generic stylised backgrounds/motifs, *not* treated as documented Bhutanese patterns until a reviewer confirms.

## Removed from the site (owner rejected, 2026-11-30)
The supplied Druk illustrations (`dragons/*`) are no longer displayed anywhere (opening scene and journey). Files remain in `assets/svg/dragons/` for the record. A replacement needs owner-approved, culturally reviewed artwork.

## Deliberately not used
| Item | Reason |
|---|---|
| `Chinese Long` dragon folders | Outside Bhutanese visual identity (brief §7) |
| `09 - 3D Models` | Owner judged quality insufficient (2026-11-27) |
| `Dragon-Anatomy-Collection.zip` (38 MB), `Dzong-Color-Editions.zip` | Not yet evaluated |
| `07 - Bhutanese People` PNG/SVG portraits | Filenames suggest generated imagery; brief forbids AI-generated pictures as evidence. Could only ever appear as clearly-labelled illustration (Era VIII). Not imported. |
| `08 - Robots` | Out of scope |

## Coverage vs owner's district checklist
Done (colour): Bumthang/Jakar, Paro/Rinpung, Punakha, Thimphu/Tashichho, Trongsa, Simtokha (extra).
Done (B&W study): Gasa, Lhuentse, Pemagatshel, Samdrup Jongkhar, Samtse (administration), Trashigang, Trashiyangtse, Wangdue Phodrang + the above.
**No artwork yet:** Chhukha, Dagana, Haa, Mongar, Sarpang, Tsirang, Zhemgang; extras Drukgyel, Lingzhi, Dobji, Ta Dzong (Paro, Trongsa).

## Inventory (28 SVGs)
| File | Subject | Size | SHA-256 |
|---|---|---|---|
| `backgrounds/cloud-scroll.svg` | Background / motif | 606 B | `3941f7f629…` |
| `backgrounds/dzong-silhouette.svg` | Background / motif | 1,249 B | `a32d39978d…` |
| `backgrounds/golden-lattice.svg` | Background / motif | 469 B | `5f7cb437bb…` |
| `backgrounds/himalayan-dawn.svg` | Background / motif | 614 B | `ab2e8e9c77…` |
| `backgrounds/prayer-flag-sky.svg` | Background / motif | 3,149 B | `8e3d75c406…` |
| `backgrounds/textile-diamond.svg` | Background / motif | 612 B | `c0405b279e…` |
| `dragons/druk-black-white.svg` | Druk (Thunder Dragon) | 58,096 B | `3e7b2b1b94…` |
| `dragons/druk-gold.svg` | Druk (Thunder Dragon) | 58,089 B | `843ec4293c…` |
| `dragons/druk-traditional.svg` | Druk (Thunder Dragon) | 58,096 B | `0e2c340974…` |
| `dzongs/jakar-dzong.svg` | Dzong facade (colour) | 8,541 B | `c535bb8fda…` |
| `dzongs/punakha-dzong.svg` | Dzong facade (colour) | 15,532 B | `03f4c3a403…` |
| `dzongs/rinpung-dzong.svg` | Dzong facade (colour) | 3,983 B | `de933db2d2…` |
| `dzongs/simtokha-dzong.svg` | Dzong facade (colour) | 4,049 B | `e83cc7895e…` |
| `dzongs/tashichho-dzong.svg` | Dzong facade (colour) | 14,415 B | `d55ff2f34d…` |
| `dzongs/trongsa-dzong.svg` | Dzong facade (colour) | 10,978 B | `51ddedb7b0…` |
| `dzongs-bw/gasa.svg` | Dzong study (black & white) | 23,703 B | `178b45112d…` |
| `dzongs-bw/jakar.svg` | Dzong study (black & white) | 32,306 B | `9cc7961cc3…` |
| `dzongs-bw/lhuentse.svg` | Dzong study (black & white) | 45,537 B | `d1e0f87ac9…` |
| `dzongs-bw/pemagatshel.svg` | Dzong study (black & white) | 49,859 B | `d7e63aa3b9…` |
| `dzongs-bw/punakha.svg` | Dzong study (black & white) | 72,645 B | `8e2d10fc87…` |
| `dzongs-bw/rinpung.svg` | Dzong study (black & white) | 40,147 B | `9ab854594f…` |
| `dzongs-bw/samdrup-jongkhar.svg` | Dzong study (black & white) | 47,885 B | `3af38920cc…` |
| `dzongs-bw/samtse-administration.svg` | Dzong study (black & white) | 37,571 B | `fb331866e4…` |
| `dzongs-bw/tashichho.svg` | Dzong study (black & white) | 66,228 B | `6df5b77ab1…` |
| `dzongs-bw/trashigang.svg` | Dzong study (black & white) | 48,811 B | `7a22e7ffbb…` |
| `dzongs-bw/trashiyangtse.svg` | Dzong study (black & white) | 41,858 B | `071972d6d2…` |
| `dzongs-bw/trongsa.svg` | Dzong study (black & white) | 52,165 B | `cd47e51897…` |
| `dzongs-bw/wangdue-phodrang.svg` | Dzong study (black & white) | 48,898 B | `418b0921be…` |

## Procedural 3D (in code, not files)
`apps/web/src/components/museum/DzongModel.tsx` — parametric massing (tapered whitewashed blocks, red band, stacked hip roofs, gilded tower roof, window boxes). Layouts in `lib/museum.ts`. **Provisional: not measured, not a reconstruction.** Needed to replace: survey-based models (GLB, Meshopt/KTX2, LODs) reviewed by Bhutanese architects.

## Still required
- Confirmed authorship/licence for all artwork.
- Bhutanese artist review of the Druk and dzong drawings.
- Licensed archival photographs (royal gallery) — none sourced.
- Surveyed/architectural data for any claim of "reconstruction" (none exists in this repo).
