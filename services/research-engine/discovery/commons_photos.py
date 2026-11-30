"""Discover openly-licensed photographs on Wikimedia Commons (metadata only here; downloads are a separate, explicit step).
Only CC0 / Public Domain / CC BY / CC BY-SA are kept; every record keeps author, licence and the Commons page URL for credit."""
from __future__ import annotations
import json, re, sys, time, urllib.parse
from crawlers.safe_fetch import SafeFetcher, FetchRefused

API = "https://commons.wikimedia.org/w/api.php"
OK_LICENCE = re.compile(r"^(CC0|Public domain|PD|CC BY(?:-SA)?[ -]\d|CC BY(?:-SA)?$)", re.I)
BAD = re.compile(r"NC|ND|GFDL only|fair use|non-?free", re.I)

def url_for(category: str, limit: int = 40) -> str:
    q = {"action": "query", "format": "json", "generator": "categorymembers", "gcmtitle": "Category:" + category, "gcmtype": "file", "gcmlimit": str(limit),
         "prop": "imageinfo", "iiprop": "url|size|mime|extmetadata", "iiurlwidth": "1600", "iiextmetadatafilter": "LicenseShortName|Artist|Credit|ImageDescription|DateTimeOriginal|UsageTerms"}
    return API + "?" + urllib.parse.urlencode(q)

def _txt(v): return re.sub(r"<[^>]+>", "", (v or {}).get("value", "") if isinstance(v, dict) else (v or "")).strip()

def parse(raw: bytes, category: str) -> list[dict]:
    pages = json.loads(raw.decode("utf-8", "replace")).get("query", {}).get("pages", {})
    out = []
    for p in pages.values():
        ii = (p.get("imageinfo") or [{}])[0]; md = ii.get("extmetadata", {}); lic = _txt(md.get("LicenseShortName"))
        if ii.get("mime") not in ("image/jpeg", "image/png") or not lic or BAD.search(lic) or not OK_LICENCE.search(lic): continue
        if ii.get("width", 0) < 1200: continue
        out.append({"category": category, "title": p["title"], "pageUrl": ii.get("descriptionurl"), "thumbUrl": ii.get("thumburl"), "originalUrl": ii.get("url"), "bytes": ii.get("size"), "width": ii.get("width"), "height": ii.get("height"),
                    "licence": lic, "author": _txt(md.get("Artist")) or None, "credit": _txt(md.get("Credit")) or None, "description": _txt(md.get("ImageDescription"))[:240] or None,
                    "date": _txt(md.get("DateTimeOriginal")) or None, "status": "candidate-needs-visual-and-licence-check"})
    return out

if __name__ == "__main__":
    f = SafeFetcher({"commons.wikimedia.org"}, min_interval=4.0, robots_exempt={"commons.wikimedia.org": ("/w/api.php",)})  # owner-authorised exception; Wikimedia API etiquette
    res = {}
    for cat in sys.argv[1:]:
        try: res[cat] = parse(f.fetch(url_for(cat))[0], cat)
        except (FetchRefused, Exception) as e: res[cat] = []; print("fail", cat, str(e)[:80])
        print(cat, "->", len(res[cat]))
    json.dump({"retrievedAt": time.strftime("%Y-%m-%d"), "source": "commons.wikimedia.org API", "items": [i for v in res.values() for i in v]}, open("data/candidates/commons-photos.json", "w"), indent=1, ensure_ascii=False)
