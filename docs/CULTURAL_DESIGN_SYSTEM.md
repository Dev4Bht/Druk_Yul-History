# CULTURAL DESIGN SYSTEM

Tokens live in `packages/design-system/src/tokens.ts` and are mirrored as CSS variables in `apps/web/src/app/globals.css`.

## Palette (proposed digital colours — to be refined against thangka/mural reference photographs by a Bhutanese art reviewer)
| Token | Hex | Use |
|---|---|---|
| ink | #191612 | base background / text on ivory |
| ivory | #F2E8D5 | paper, body text on dark |
| maroon | #791D2D | monastic accents, Era III/IV |
| orange | #FF6B00 | saffron/spiritual accent, sparing |
| royal-yellow | #F4C430 | monarchy chapters |
| gold | #C5A059 | **ornament only** (rules, corner motifs) |
| mineral-blue | #234C83 | sky / Era I, II |
| forest | #284E3B | Era I landscapes, southern Bhutan |

## Era palettes (accent over ink/ivory)
I earth/blue · II maroon+blue · III maroon+orange · IV maroon+gold · V ink+orange · VI royal yellow · VII blue+ivory · VIII forest+orange · IX blue+gold.

## Black-and-white "old days" theme (user decision)
Eras I–V (before the monarchy) render in greyscale (`.theme-mono`, `MONOCHROME_ERAS` in the design-system package): all colour tokens collapse to greys and any images/canvases are greyscaled. Colour first appears with Era VI. Change the cutoff by editing `MONOCHROME_ERAS`.

## Rules
- **Classical printed-book language** (user direction 2026-11-27): ivory paper, ink text, maroon rubrication (`--rubric`), double-rule masthead, centred title pages, diamond ornament, drop caps, ledger-style lists, italic marginalia instead of boxed badges. No neon, no glassmorphism, no dashboard cards, no dotted/“glow” effects. Only the opening plate is dark (`.stage`).
- Gold only as hairlines/ornaments, never large fills.
- Classification badges are text + icon-less glyph; colour never the only signal (WCAG 2.2 AA).
- Typography: English serif display (Cormorant Garamond via next/font) + text serif (Source Serif 4). Dzongkha: **Noto Serif Tibetan** (SIL OFL) for Tibetan-script Unicode rendering; Dzongkha-specific font (e.g. Jomolhari, OFL) to be evaluated with reviewer.
- Ornament: only plain rules and a diamond. Supplied motifs (`cloud-scroll`, `textile-diamond`, `golden-lattice`) are NOT used as authentic Bhutanese patterns until a reviewer confirms them. No invented sacred symbols.
- Artwork rules: dzong plates always carry the “stylised facade study, not surveyed” caption (`Plate.tsx`).
