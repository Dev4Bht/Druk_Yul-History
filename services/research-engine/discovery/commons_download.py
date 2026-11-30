"""Download selected Commons photos into assets/photographs with full credit metadata (so the site serves local files only)."""
from __future__ import annotations
import hashlib, json, pathlib, re, sys, time, urllib.error
from crawlers.safe_fetch import SafeFetcher, FetchRefused

ROOT = pathlib.Path(__file__).resolve().parents[3]
OUT = ROOT / "assets" / "photographs"
slug = lambda s: re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")

def pick(items: list[dict], per_cat: int) -> list[dict]:
    chosen, seen = [], set()
    cats = sorted({i["category"] for i in items})
    for c in cats:
        pool = [i for i in items if i["category"] == c and i["width"] and i["height"] and i["width"] / i["height"] >= 1.3 and i.get("originalUrl") and (i.get("bytes") or 0) <= 11_000_000 and i["originalUrl"].startswith("https://upload.wikimedia.org/")]
        pool.sort(key=lambda i: -(i["width"] * i["height"]))
        n = 0
        for i in pool:
            if i["title"] in seen: continue
            seen.add(i["title"]); chosen.append(i); n += 1
            if n >= per_cat: break
    return chosen

def run(per_cat: int = 4) -> None:
    items = json.load(open(ROOT / "services/research-engine/data/candidates/commons-photos.json"))["items"]
    f = SafeFetcher({"upload.wikimedia.org"}, min_interval=12.0, extra_types=("image/jpeg", "image/png"), max_bytes=12_000_000)
    OUT.mkdir(parents=True, exist_ok=True)
    mf = OUT / "manifest.json"; manifest = json.load(open(mf)) if mf.exists() else []
    have = {m["sourceTitle"] for m in manifest}
    for it in pick(items, per_cat):
        if it["title"] in have: continue
        name = f"{slug(it['category'])}-{hashlib.sha1(it['title'].encode()).hexdigest()[:8]}.jpg"
        try: data, ctype = f.fetch(it["originalUrl"])
        except (FetchRefused, urllib.error.HTTPError, Exception) as e:
            print("skip", it["title"][:50], str(e)[:60]); time.sleep(30); continue
        (OUT / name).write_bytes(data)
        import subprocess; subprocess.run(["sips", "-Z", "1800", "--setProperty", "formatOptions", "82", str(OUT / name)], capture_output=True)
        data = (OUT / name).read_bytes()
        manifest.append({"file": f"assets/photographs/{name}", "category": it["category"], "sourceTitle": it["title"], "pageUrl": it["pageUrl"], "author": it["author"], "licence": it["licence"],
                         "credit": it["credit"], "description": it["description"], "date": it["date"], "width": it["width"], "height": it["height"], "bytes": len(data),
                         "sha256": hashlib.sha256(data).hexdigest(), "retrievedAt": time.strftime("%Y-%m-%d"), "status": "downloaded-awaiting-owner-selection"})
        print("ok", name, it["licence"], "|", (it["author"] or "?")[:40])
        mf.write_text(json.dumps(manifest, indent=1, ensure_ascii=False))

if __name__ == "__main__":
    run(int(sys.argv[1]) if len(sys.argv) > 1 else 4)
