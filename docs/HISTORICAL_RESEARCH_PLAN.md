# HISTORICAL RESEARCH PLAN

## Method
1. Discovery → registry entry (`content/sources/registry.json`) with licence/permission status.
2. Retrieval only via `safe_fetch` (robots.txt, rate-limit, SSRF guard). Reproduction only where licence permits; otherwise store bibliographic metadata + independently written summary + link.
3. Extraction (Trafilatura/PyMuPDF/OCR) → candidate claims → entity/date extraction → dedupe.
4. Cross-verification: a claim needs ≥2 independent sources, or 1 primary source + editor note, before `reviewed`.
5. Human editor approves → `published`.

## Seed-record status (this build)
Seed events were written from well-established general knowledge of Bhutanese history and are all marked **`draft`**, with citations pointing at the *works* (e.g. Karma Phuntsho, *The History of Bhutan*, 2013; Michael Aris, *Bhutan: The Early History of a Himalayan Kingdom*, 1979) **without page numbers**, because pages have not yet been checked. Editors must verify each claim against the cited work before promoting.

## Known gaps / disputes (non-exhaustive)
- Era I: archaeological evidence is sparse; no records seeded beyond framing. Needs Department of Culture / archaeology literature.
- Era II–III: sources are largely religious-historiographical (e.g. terma, hagiography). Treated as `religious-tradition`.
- Exact dates for early dzongs vary by source (e.g. Punakha 1637–38).
- Contested modern topics (Lhotshampa displacement, 1990s) are **not yet covered**; will require multi-perspective sourcing (UN/UNHCR, Bhutanese government, academic) — flagged, not omitted by design.
- Dzongkha titles: none verified yet.
- Source sites unreachable from the build host at probe time: library.gov.bt, doc.gov.bt, digitalcollections.anu.edu.au (retry later; may be network-specific).

## Coverage claim
The archive does **not** claim completeness. Coverage metrics appear on `/methodology`.
