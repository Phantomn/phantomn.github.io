"""Synthetic archive contract checker. No model, application, network, or file writes."""
from dataclasses import dataclass

@dataclass(frozen=True)
class Observation:
    record: int = 42
    revision: str = "r21"
    listed_after_archive: bool = False
    lookup: str = "present"
    restored_id: int | None = 42
    listed_after_restore: bool = True
    label: str = "보관"

def assess(o: Observation) -> str:
    if (o.record, o.revision) != (42, "r21"):
        return "unverified-binding"
    if o.lookup in {"denied", "timeout"}:
        return "unverified-storage"
    if o.lookup == "absent":
        return "record-absent"
    if o.listed_after_archive:
        return "not-hidden"
    if not o.listed_after_restore or o.restored_id != o.record:
        return "restore-contract-failed"
    return "valid-archive"

cases = [
    ("A", Observation(), "valid-archive"),
    ("B", Observation(lookup="absent", restored_id=None, listed_after_restore=False), "record-absent"),
    ("C", Observation(restored_id=None, listed_after_restore=False), "restore-contract-failed"),
    ("D", Observation(lookup="denied", restored_id=None), "unverified-storage"),
    ("E", Observation(label="Archive"), "valid-archive"),
    ("F", Observation(restored_id=43), "restore-contract-failed"),
    ("G", Observation(revision="r20", lookup="absent"), "unverified-binding"),
    ("H", Observation(listed_after_archive=True), "not-hidden"),
]
for label, observation, expected in cases:
    result = assess(observation)
    assert result == expected, (label, result, expected)
    print(label, result)
print(f"{len(cases)}/{len(cases)} synthetic conditions")
