#!/usr/bin/env python3
"""Copy downloaded, credited photographs into apps/web/public/photos and write apps/web/src/data/photos.json (credit metadata).
Run after discovery/commons_download.py:  python3 -I scripts/sync_photos.py"""
import json, pathlib, shutil
root = pathlib.Path(__file__).resolve().parent.parent
man = json.loads((root / "assets/photographs/manifest.json").read_text())
dst = root / "apps/web/public/photos"; dst.mkdir(parents=True, exist_ok=True)
out = []
for m in man:
    src = root / m["file"]
    if not src.exists(): continue
    shutil.copy2(src, dst / src.name)
    out.append({"file": "/photos/" + src.name, "category": m["category"], "title": m["sourceTitle"].replace("File:", ""), "pageUrl": m["pageUrl"], "author": m["author"], "licence": m["licence"], "width": m["width"], "height": m["height"]})
d = root / "apps/web/src/data"; d.mkdir(parents=True, exist_ok=True)
(d / "photos.json").write_text(json.dumps(out, indent=1, ensure_ascii=False))
print(len(out), "photos synced")
