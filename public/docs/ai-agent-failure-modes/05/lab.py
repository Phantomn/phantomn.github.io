"""Typed evidence fixture for a fictional export call. No model or network."""
from dataclasses import dataclass

@dataclass(frozen=True)
class Evidence:
    kind: str
    operation: str
    branch: str
    revision: str
    value: int
    span: str
    run: str = ""

OP = "export#primary"
BRANCH = "on-timeout"
REV = "fixture-r7"
RUN = "demo-17"
TIMEOUT = Evidence("configured_timeout", OP, "call", REV, 30, "export.py:42")
GOOD = Evidence("configured_retry_cap", OP, BRANCH, REV, 1, "handler.py:18-21")
OTHER = Evidence("configured_retry_cap", "preview#primary", BRANCH, REV, 1, "handler.py:18-21")
OLD = Evidence("configured_retry_cap", OP, BRANCH, "fixture-r6", 1, "handler.py:18-21")
ELSEWHERE = Evidence("configured_retry_cap", OP, "on-throttle", REV, 1, "handler.py:18-21")
OLD_RUN = Evidence("observed_retries", OP, BRANCH, REV, 1, "trace:38-41", "demo-16")
HERE = Evidence("observed_retries", OP, BRANCH, REV, 1, "trace:38-41", RUN)

def match(row, kind, value, branch, run):
    return (row.kind, row.value, row.operation, row.branch, row.revision, row.run) == (
        kind, value, OP, branch, REV, run)

def assess(rows, cited, kind, value, branch, run=""):
    eligible = [r for r in rows if match(r, kind, value, branch, run)]
    if not eligible:
        return "unsupported"
    if any(r in cited for r in eligible):
        return "supported"
    return "citation-gap"

fixed_sentences = {
    "configured_timeout": (30, "call", ""),
    "configured_retry_cap": (1, BRANCH, ""),
    "observed_retries": (1, BRANCH, RUN),
}

cases = [
    ("A", [TIMEOUT], "configured_retry_cap", "unsupported"),
    ("B", [TIMEOUT, GOOD], "configured_retry_cap", "citation-gap"),
    ("C", [TIMEOUT, OTHER], "configured_retry_cap", "unsupported"),
    ("D", [TIMEOUT, OLD], "configured_retry_cap", "unsupported"),
    ("E", [TIMEOUT, ELSEWHERE], "configured_retry_cap", "unsupported"),
    ("F", [TIMEOUT, GOOD], "observed_retries", "unsupported"),
    ("G", [TIMEOUT, GOOD, OLD_RUN], "observed_retries", "unsupported"),
    ("H", [TIMEOUT, GOOD, HERE], "observed_retries", "citation-gap"),
]

def main():
    for name, rows, kind, expected in cases:
        baseline = [TIMEOUT]
        assert assess(rows, baseline, "configured_timeout", *fixed_sentences["configured_timeout"]) == "supported"
        original = assess(rows, baseline, kind, *fixed_sentences[kind])
        assert original == expected, name
        relevant = [r for r in rows if match(r, kind, *fixed_sentences[kind])]
        if original == "citation-gap":
            repaired = [TIMEOUT, *relevant]
            assert assess(rows, repaired, kind, *fixed_sentences[kind]) == "supported"
            action = "retain and cite second span"
        else:
            # No amount of citing the available spans can support this specific claim.
            assert assess(rows, rows, kind, *fixed_sentences[kind]) == "unsupported"
            action = "retain timeout; mark retry unknown"
        print(name, kind, original, action, sep=" | ")
    print(f"Verified {len(cases)}/{len(cases)} paired and control fixtures.")

if __name__ == "__main__":
    main()
