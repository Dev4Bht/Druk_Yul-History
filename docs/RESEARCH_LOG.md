# RESEARCH LOG

## 2026-11-28 — Internet Archive discovery run #1
- Tool: `services/research-engine/discovery/ia_discover.py` via `safe_fetch` (allow-list `archive.org`, robots.txt checked — only `/control/` and `/report/` disallowed; 2 s rate limit).
- Query: `(title:(Bhutan) OR subject:(Bhutan)) AND mediatype:(texts)`, top 50 by downloads.
- Output: `services/research-engine/data/candidates/ia-bhutan.json` — **50 candidates, 13 with a licence URL**. Metadata only; no full texts were downloaded.
- Status of every candidate: `needs-permission-review`. A missing licence URL means *unknown*, not public domain. Absence of a licence ≠ permission.
- Relevance is mixed (the first 15 included unrelated items such as an ornithology bibliography and a Gustave Le Bon title) — an editor must triage.
- Possibly valuable primary/early accounts to evaluate first (unverified, not yet registered as sources):
  John Claude White, *Sikhim & Bhutan: Twenty-one Years on the North-east Frontier, 1887–1908* (1909); Samuel Turner, *An Account of an Embassy to the Court of the Teshoo Lama in Tibet* (1800); *Views of Medieval Bhutan: The Diary and Drawings of Samuel Davis, 1783* (1982 edition — likely copyrighted); Rustomji, *Bhutan — the Dragon Kingdom in Crisis* (1978; item shows a CC BY-NC licence URL — verify rightsholder authority); *Intangible Cultural Heritage of Bhutan*; Smithsonian Folklife Festival 2008 Bhutan programme.
- Next steps: (1) editor triage; (2) verify licence per item; (3) for cleared items, fetch OCR text, run extraction → candidate claims → review queue.

## Not yet done
Live runs against NMB, Centre for Bhutan Studies / JBS, BDRC, Wikimedia Commons, EAP, UVA Bhutan Cultural Library (all returned robots.txt) — each needs its own terms check first. library.gov.bt, doc.gov.bt and ANU were unreachable on 2026-11-27.
