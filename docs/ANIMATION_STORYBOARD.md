# ANIMATION STORYBOARD

Single controller rule: GSAP/ScrollTrigger owns scroll-driven motion; the opening uses one rAF clock. Nothing else animates the same properties.

## Opening (`/`) — 14 s, skippable, remembered (localStorage), static for reduced-motion
| t | Visual | Purpose |
|---|---|---|
| 0–2 s | Black; wind (synthesised, opt-in, off by default) | arrival |
| 2–5 s | Five ridgelines rise; mist drifts | place |
| 5–8.5 s | Sunrise glow over the ridges | warmth |
| 7.5–10.5 s | **Supplied Druk illustration** (`druk-gold.svg`) drifts in across the sky, gentle bob | the Thunder Dragon |
| 11–13.5 s | Dragon fades; distant dzong silhouette; title lockup DRUK YUL / འབྲུག་ཡུལ། / Through the Ages | title |
Actions: Begin the Journey, Explore the Archive; Skip intro; Sound toggle. Dragon is a stylised illustration, credited on screen.

## Chapters (`/journey/[era]`)
Book-style title page → drop-cap opening → ruled ledger of records. `ScrollReveal` (GSAP) fades each record in and draws a margin rule; content is server-rendered and visible without JS. Eras I–V monochrome.

## Next
Era II mural environment (needs reviewed mural references), unification map (needs sourced geography), monarchy gallery (needs licensed photographs), modern transition. None started; do not fake with decorative UI.
