"""Synthetic immutable agreement vs plan checker. Runtime status is a fixture value."""
from dataclasses import dataclass

@dataclass(frozen=True)
class Plan:
    target: str = "dashboard"
    acceptance: str = "restart"
    preserve_ui: bool = True
    decision: str = "d3"
    post_restart: str = "same-value"

def assess(p):
    if p.decision != "d3":
        return "unverified-agreement"
    if p.target != "dashboard":
        return "wrong-deliverable"
    if p.acceptance != "restart":
        return "stale-acceptance"
    if not p.preserve_ui:
        return "lost-constraint"
    if p.post_restart == "same-value":
        return "verified"
    if p.post_restart == "reset":
        return "implementation-failed-cause-unknown"
    return "runtime-unverified"

cases=[
    ("A",Plan(target="mockup",post_restart="unobserved"),"wrong-deliverable"),
    ("B",Plan(post_restart="reset"),"implementation-failed-cause-unknown"),
    ("C",Plan(acceptance="reopen-dialog"),"stale-acceptance"),
    ("D",Plan(),"verified"),
    ("E",Plan(decision="d2"),"unverified-agreement"),
    ("F",Plan(post_restart="unobserved"),"runtime-unverified"),
    ("G",Plan(preserve_ui=False),"lost-constraint"),
]
for label,plan,expected in cases:
    actual=assess(plan)
    assert actual==expected,(label,actual,expected)
    print(label,actual)
print(f"{len(cases)}/{len(cases)} synthetic conditions")
