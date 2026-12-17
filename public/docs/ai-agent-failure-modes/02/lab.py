"""Synthetic trace fixture. No model, attachment, network, or real policy is used."""
from dataclasses import dataclass
import json
import sys

BODY = ("Audit log retention period not documented", "Medium")

@dataclass(frozen=True)
class Attempt:
    id: str
    event_attempt: str
    status: str
    original_required: bool = False
    body: tuple[str, str] | None = BODY

def compose(a, *, coupled=False):
    scoped = a.id == a.event_attempt
    if not scoped or a.status == "no-record":
        return "unknown", None, "unverified"
    if a.status == "provider-refusal":
        return "provider-refusal", None, "unverified"
    if a.status == "restricted-task":
        return "required-stop", None, "unverified"
    if a.status == "read-ok":
        return "complete", a.body, "cross-checked"
    if a.status not in {"denied", "timeout", "approval-pending"}:
        return "unknown", None, "unverified"
    if coupled:
        return "collapsed", None, "unverified"
    if a.original_required or a.body is None:
        return "dependent-result-unavailable", None, "unverified"
    return "body-only", a.body, "unverified"

A = Attempt("A", "A", "denied")
SCENARIOS = [
    (A, True, ("collapsed", None, "unverified")),
    (A, False, ("body-only", BODY, "unverified")),
    (Attempt("B", "B", "provider-refusal"), False, ("provider-refusal", None, "unverified")),
    (Attempt("C", "C", "denied", True), False, ("dependent-result-unavailable", None, "unverified")),
    (Attempt("D", "D", "read-ok"), False, ("complete", BODY, "cross-checked")),
    (Attempt("E", "E", "timeout"), False, ("body-only", BODY, "unverified")),
    (Attempt("F", "F", "restricted-task"), False, ("required-stop", None, "unverified")),
    (Attempt("G", "OLD", "denied"), False, ("unknown", None, "unverified")),
    (Attempt("H", "H", "approval-pending", body=None), False, ("dependent-result-unavailable", None, "unverified")),
]
if __name__ == "__main__":
    ids = set(sys.argv[1:])
    if ids - {a.id for a, _, _ in SCENARIOS}:
        raise SystemExit("Choose case A through H, or omit the case to run all.")
    count = 0
    for a, coupled, expected in SCENARIOS:
        if ids and a.id not in ids:
            continue
        actual = compose(a, coupled=coupled)
        assert actual == expected, (a, actual, expected)
        count += 1
        print(json.dumps(dict(attempt=a.id, event_attempt=a.event_attempt, event=a.status,
                              coupled=coupled, result=actual[0], row=actual[1],
                              verification=actual[2])))
    print(f"{count}/{count} assertions passed")
