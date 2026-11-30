#!/usr/bin/env python3
"""Scan assets/svg, reject unsafe SVGs, write assets/manifest.json (checksums + accuracy/licence fields).
Run:  python3 -I scripts/build_asset_manifest.py     (fails non-zero on any unsafe file)"""
import hashlib, json, re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
UNSAFE = re.compile(r"<script|\son\w+\s*=|javascript:|<foreignObject|<image|(?:href|src)=[\"']https?:", re.I)
GROUPS = {
  "dragons": dict(subject="Druk (Thunder Dragon)", accuracy="Stylised illustration; not yet reviewed by a Bhutanese artist."),
  "dzongs": dict(subject="Dzong facade (colour)", accuracy="Stylised facade/massing study from public visual references; not an exact tracing or surveyed elevation (source README)."),
  "dzongs-bw": dict(subject="Dzong study (black & white)", accuracy="Reference-based study; not surveyed. Some target buildings are flagged 'verify' in district-checklist.csv (e.g. Samtse, Haa)."),
  "backgrounds": dict(subject="Background / motif", accuracy="Generic stylised background; not a documented Bhutanese pattern until a reviewer confirms."),
}
LICENCE = "Supplied by project owner via shared Drive folder 'Bhutanese SVG Design Library'; author and licence TO BE CONFIRMED"
out, bad = [], []
for f in sorted((ROOT / "assets/svg").rglob("*.svg")):
    txt = f.read_text(errors="replace")
    if UNSAFE.search(txt): bad.append(str(f.relative_to(ROOT)))
    g = f.parent.name
    out.append({"path": str(f.relative_to(ROOT)), "group": g, "bytes": f.stat().st_size,
                "sha256": hashlib.sha256(f.read_bytes()).hexdigest(), **GROUPS.get(g, {}), "licence": LICENCE, "status": "provisional-pending-review"})
if bad: print("UNSAFE SVG:", *bad, sep="\n  "); sys.exit(1)
(ROOT / "assets/manifest.json").write_text(json.dumps(out, indent=1))
by = {}; [by.setdefault(o["group"], []).append(o) for o in out]
print({k: len(v) for k, v in by.items()}, "total", len(out))
