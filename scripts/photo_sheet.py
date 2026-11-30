#!/usr/bin/env python3
"""Build an HTML contact sheet of downloaded photographs with credit data, for human selection. Usage: python3 -I scripts/photo_sheet.py out.html"""
import html, json, pathlib, sys
root = pathlib.Path(__file__).resolve().parent.parent
m = json.loads((root / "assets/photographs/manifest.json").read_text())
cells = "".join(f'<figure style="width:300px;margin:6px;font:11px sans-serif"><img src="{root/x["file"]}" width=300><figcaption><b>{i}</b> {html.escape(x["category"])}<br>{html.escape(x["licence"])} · {html.escape((x["author"] or "?")[:45])}</figcaption></figure>' for i, x in enumerate(m))
pathlib.Path(sys.argv[1]).write_text(f'<body style="background:#222;color:#eee;display:flex;flex-wrap:wrap;width:1300px">{cells}</body>')
print(len(m), "photos")
