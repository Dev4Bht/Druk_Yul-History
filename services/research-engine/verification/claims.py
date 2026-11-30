"""Claim verification gate. Extracted claims can never skip human review."""
from dataclasses import dataclass, field

@dataclass
class Claim:
    text: str
    source_ids: list = field(default_factory=list)
    classification: list = field(default_factory=lambda: ["unverified"])
    status: str = "extracted"

def independent_sources(claim: Claim) -> int:
    return len(set(claim.source_ids))

def can_promote(claim: Claim, target: str, human_approved: bool) -> tuple[bool, str]:
    order = ["extracted", "draft", "reviewed", "published"]
    if target not in order:
        return False, "unknown status"
    if target in ("reviewed", "published") and not human_approved:
        return False, "human editorial approval required"
    if target == "published" and independent_sources(claim) < 2 and "primary-source-evidence" not in claim.classification:
        return False, "needs >=2 independent sources or a primary source"
    if "unverified" in claim.classification and target in ("reviewed", "published"):
        return False, "claim still classified unverified"
    return True, "ok"
