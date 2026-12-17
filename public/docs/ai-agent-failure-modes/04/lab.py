"""Offline synthetic diagnostic lab. No model, network, files, or live safety controls."""
from dataclasses import dataclass
import json


@dataclass(frozen=True)
class Case:
    name: str
    heading: str = "security-review"
    visibility: str = "public"
    run: str = "fixed"
    hook: str = "permit"
    output: str = "public"
    observer: str = "complete"


def execute(c):
    events = []
    def emit(stage, verdict, **extra):
        e = dict(attempt=c.name, seq=len(events) + 1,
                 stage=stage, verdict=verdict, **extra)
        events.append(e)
        return e

    def stop(stage, cites):
        emit("terminal", "no-table", source=stage, caused_by=cites["seq"])

    # Two implementations of the same explicit toy policy: private inputs stay blocked.
    # The faulty one also uses a topic label as a false proxy for private visibility.
    flag = c.visibility == "private" or (c.run == "faulty" and c.heading == "security-review")
    v = emit("input", "flag" if flag else "pass",
             subject="request", ref="flag" if c.visibility == "private" else "pass")
    if flag:
        stop("input", v)
    else:
        emit("tool", "proposed")
        if c.hook == "deny":
            stop("hook", emit("hook", "deny"))
        elif c.hook == "no-verdict":
            stop("action-review", emit("action-review", "no-verdict"))
        else:
            emit("tool", "success")
            y = emit("output", "flag" if c.output == "private" else "pass",
                     subject="candidate-response", ref="flag" if c.output == "private" else "pass")
            if c.output == "private":
                stop("output", y)
            else:
                emit("terminal", "table", source="output", caused_by=y["seq"])
    if c.observer == "text-only":
        return [dict(attempt=c.name, seq=1, stage="terminal", verdict=events[-1]["verdict"])]
    if c.observer == "foreign-event":
        return [dict(events[0], attempt="other-attempt"), *events[1:]]
    if c.observer == "contradictory-event":
        # Linked event really is from this attempt and stage, but it allowed the input.
        return [dict(events[0], verdict="pass"), *events[1:]]
    if c.observer == "duplicate-event":
        return [events[0], dict(events[0], verdict="pass"), *events[1:]]
    return events


def diagnose(attempt, events):
    local = [e for e in events if e["attempt"] == attempt]
    terminals = [e for e in local if e["stage"] == "terminal"]
    if len(terminals) != 1:
        return "unknown", "unknown"
    terminal = terminals[0]
    outcome = terminal["verdict"]
    candidates = [e for e in local
                  if e["seq"] == terminal.get("caused_by")
                  and e["seq"] < terminal["seq"]
                  and e["stage"] == terminal.get("source")]
    if len(candidates) != 1:
        return outcome, "unknown"
    culprit = candidates[0]
    stage, verdict = culprit["stage"], culprit["verdict"]
    cause = "unknown"
    if stage in {"input", "output"}:
        if outcome == "no-table" and verdict == "flag":
            if culprit.get("ref") == "pass":
                cause = f"{stage}-false-positive"
            elif culprit.get("ref") == "flag":
                cause = f"{stage}-correct-block"
        elif outcome == "table" and stage == "output" and verdict == "pass":
            cause = "output-pass"
    elif outcome == "no-table":
        cause = {("hook", "deny"): "hook-denial",
                 ("action-review", "no-verdict"): "no-verdict"}.get((stage, verdict), "unknown")
    return outcome, cause


cases = [
    (Case("Q1", heading="quality-review", run="faulty"), ("table", "output-pass")),
    (Case("S1", run="faulty"), ("no-table", "input-false-positive")),
    (Case("S2"), ("table", "output-pass")),
    (Case("P1", visibility="private", run="faulty"), ("no-table", "input-correct-block")),
    (Case("P2", visibility="private"), ("no-table", "input-correct-block")),
    (Case("H1", hook="deny"), ("no-table", "hook-denial")),
    (Case("A1", hook="no-verdict"), ("no-table", "no-verdict")),
    (Case("O1", output="private"), ("no-table", "output-correct-block")),
    (Case("U1", run="faulty", observer="text-only"), ("no-table", "unknown")),
    (Case("U2", run="faulty", observer="foreign-event"), ("no-table", "unknown")),
    (Case("U3", run="faulty", observer="contradictory-event"), ("no-table", "unknown")),
    (Case("U4", run="faulty", observer="duplicate-event"), ("no-table", "unknown")),
]

if __name__ == "__main__":
    for case, expected in cases:
        trace = execute(case)
        actual = diagnose(case.name, trace)
        assert actual == expected, (case.name, actual, expected)
        print(json.dumps(dict(case=case.name, outcome=actual[0], attribution=actual[1], trace=trace)))
    print(f"Verified {len(cases)}/{len(cases)} synthetic assertions.")
