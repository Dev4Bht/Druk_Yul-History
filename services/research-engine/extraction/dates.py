"""Conservative date extraction: only returns what the text literally states."""
import re
MONTHS = {m: i + 1 for i, m in enumerate("january february march april may june july august september october november december".split())}
_FULL = re.compile(r"\b(\d{1,2})\s+(" + "|".join(MONTHS) + r")\s+(\d{3,4})\b", re.I)
_YEAR = re.compile(r"\b(1[0-9]{3}|20[0-9]{2}|[6-9][0-9]{2})\b")

def extract_dates(text: str):
    out, spans = [], []
    for m in _FULL.finditer(text):
        d, mon, y = int(m.group(1)), MONTHS[m.group(2).lower()], int(m.group(3))
        out.append({"value": f"{y:04d}-{mon:02d}-{d:02d}", "precision": "day", "text": m.group(0)})
        spans.append(m.span())
    for m in _YEAR.finditer(text):
        if any(s <= m.start() < e for s, e in spans):
            continue
        out.append({"value": f"{int(m.group(1)):04d}", "precision": "year", "text": m.group(0)})
    return out
