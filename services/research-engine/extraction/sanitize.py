"""Crawled text is untrusted. Strip control chars and flag likely prompt-injection phrases (flag only; never act on them)."""
import re
_INJ = re.compile(r"(ignore (all |any )?(previous|prior) instructions|system prompt|you are now|disregard the above)", re.I)
def sanitize(text: str):
    clean = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", "", text)
    return clean, bool(_INJ.search(clean))
