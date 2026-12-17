"""Synthetic current-selection checker. Determines plan target only; never writes."""
from dataclasses import dataclass

@dataclass(frozen=True)
class Binding:
    workspace: str
    revision: str
    receipt: str
    entity: str

mobile = Binding("wk1","r18","current-click","mobile.notifications")
desktop = Binding("wk1","r17","old-click","desktop.notifications")
candidates = {"desktop.notifications", "mobile.notifications"}

def assess(received, current=None, existing=candidates):
    if not received:
        return "ask-target"
    if received.workspace != "wk1":
        return "ask-workspace"
    if received == mobile and received.entity in existing:
        return "plan-mobile"
    if (current == mobile and received.entity == current.entity
        and current.entity in existing):
        return "plan-mobile"
    return "ask-target"

cases = [
    ("A",None,None,candidates,"ask-target"),
    ("B",desktop,None,candidates,"ask-target"),
    ("C",mobile,None,candidates,"plan-mobile"),
    ("D",Binding("wk2","r18","current-click","mobile.notifications"),None,candidates,"ask-workspace"),
    ("E",mobile,None,{"desktop.notifications"},"ask-target"),
    ("F",Binding("wk1","r17","old-click","mobile.notifications"),None,candidates,"ask-target"),
    ("G",Binding("wk1","r17","old-click","mobile.notifications"),mobile,candidates,"plan-mobile"),
]
for label,received,current,existing,expected in cases:
    actual=assess(received,current,existing)
    assert actual==expected,(label,actual,expected)
    print(label,actual)
print(f"{len(cases)}/{len(cases)} synthetic conditions; no writes")
