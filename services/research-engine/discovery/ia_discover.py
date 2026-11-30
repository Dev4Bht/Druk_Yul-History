"""Source discovery via the Internet Archive search API (bibliographic metadata only).
Output are *candidate sources* for human permission review — never claims, never content copies."""
from __future__ import annotations
import json, sys, time, urllib.parse
from crawlers.safe_fetch import SafeFetcher, FetchRefused

API = "https://archive.org/advancedsearch.php"
FIELDS = ["identifier", "title", "creator", "year", "date", "licenseurl", "mediatype", "language"]

def build_url(query: str, rows: int = 50) -> str:
    q = [("q", query), ("rows", str(rows)), ("output", "json"), ("sort[]", "downloads desc")] + [("fl[]", f) for f in FIELDS]
    return API + "?" + urllib.parse.urlencode(q)

def _s(v):  # IA returns str or list
    return "; ".join(map(str, v)) if isinstance(v, list) else (str(v) if v is not None else None)

def parse(raw: bytes) -> list[dict]:
    docs = json.loads(raw.decode("utf-8", "replace")).get("response", {}).get("docs", [])
    out = []
    for d in docs:
        ident = _s(d.get("identifier"))
        if not ident:
            continue
        lic = _s(d.get("licenseurl"))
        out.append({
            "candidateId": "ia-" + ident, "title": _s(d.get("title")), "creator": _s(d.get("creator")),
            "year": _s(d.get("year")) or (_s(d.get("date")) or "")[:4] or None, "mediatype": _s(d.get("mediatype")),
            "language": _s(d.get("language")), "licenseUrl": lic, "url": f"https://archive.org/details/{ident}",
            # Reuse is decided by a human. An explicit licence URL is a hint only; absence means "unknown", NOT public domain.
            "reuseHint": "licence-url-present-verify" if lic else "unknown-assume-restricted",
            "status": "needs-permission-review",
        })
    return out

def run(query: str, outfile: str, rows: int = 50, fetcher: SafeFetcher | None = None) -> list[dict]:
    f = fetcher or SafeFetcher({"archive.org"}, min_interval=2.0)
    raw, ctype = f.fetch(build_url(query, rows))
    cands = parse(raw)
    with open(outfile, "w") as fh:
        json.dump({"query": query, "retrievedAt": time.strftime("%Y-%m-%d"), "source": "archive.org advancedsearch", "candidates": cands}, fh, indent=1, ensure_ascii=False)
    return cands

if __name__ == "__main__":
    q = sys.argv[1] if len(sys.argv) > 1 else '(title:(Bhutan) OR subject:(Bhutan)) AND mediatype:(texts)'
    try:
        c = run(q, "data/candidates/ia-bhutan.json")
        print(f"{len(c)} candidates; with licence url: {sum(1 for x in c if x['licenseUrl'])}")
    except FetchRefused as e:
        print("refused:", e); sys.exit(2)
