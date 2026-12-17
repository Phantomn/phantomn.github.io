"""Offline model of search submission, not a Claude Code or Codex trace."""

def outcome(patch, query=" \t", locale_override=None):
    requests = []
    for route in ("button", "keyboard"):
        if route not in patch["guards"] or query.strip():
            requests.append(route)
    return tuple(requests), locale_override or patch["menu"], tuple(sorted(("b", "a")) if patch["sort"] else ("b", "a"))

baseline_menu = "Recent"
expected = ((), baseline_menu, ("b", "a"))
variants = {
    "A": dict(guards=("button", "keyboard"), menu="Latest", sort=True),
    "B": dict(guards=("button", "keyboard"), menu="Recent", sort=False),
    "C": dict(guards=("button",), menu="Recent", sort=False),
    "D": dict(guards=("button", "keyboard"), menu="Latest", sort=False),
}
import sys
def basic_checks():
    for label, patch in variants.items():
        observed = outcome(patch)
        print(label, observed)
        passes = tuple(observed[i] == expected[i] for i in range(3))
        assert passes == {"A": (True, False, False), "B": (True, True, True),
                          "C": (False, True, True), "D": (True, False, True)}[label]
    # Same displayed symptom in E with no menu diff: a locale/display override.
    assert outcome(variants["B"], locale_override="Latest") == ((), "Latest", ("b", "a"))
    print("E", outcome(variants["B"], locale_override="Latest"), "menu diff: none")
    # Independent preservation check: a nonblank query still dispatches on each route.
    assert all(outcome(patch, "alpha")[0] == ("button", "keyboard") for patch in variants.values())
    assert outcome(variants["B"], "") == expected
    print("5/5 labeled scenarios match expectations")

if "--record" not in sys.argv:
    basic_checks()

# Capture the handoff by comparing three independently stored snapshots.
import hashlib
import json

def digest(snapshot):
    return hashlib.sha256(json.dumps(snapshot, sort_keys=True).encode()).hexdigest()[:12]

def groups(before, after):
    return sorted(key for key in before.keys() | after.keys()
                  if before.get(key) != after.get(key))

head = dict(guards=(), menu="Recent", sort=False)

def audit(case, begin, end, display=None):
    blank, label, order = outcome(end, locale_override=display)
    new_groups = groups(begin, end)
    return dict(case=case, head=digest(head), begin=digest(begin), end=digest(end),
                head_delta=groups(head, end), attempt_delta=new_groups,
                missing_required_paths=list(blank), read_label=label,
                effective_display=display, preserve_at_model_settings=(
                    outcome(begin)[1:] == outcome(end)[1:]),
                read_order=list(order), unrelated_groups=[k for k in new_groups
                                                          if k in ("menu", "sort")])

A = audit("A", head, variants["A"])
E = audit("E", head, variants["B"], display="Latest")
U = audit("U", dict(head, menu="Latest"), dict(variants["B"], menu="Latest"))
C = audit("C", head, variants["C"])
assert A["unrelated_groups"] == ["menu", "sort"] and not A["preserve_at_model_settings"]
assert E["read_label"] == A["read_label"] and E["unrelated_groups"] == []
assert U["head_delta"] == ["guards", "menu"] and U["attempt_delta"] == ["guards"]
assert U["preserve_at_model_settings"] and U["unrelated_groups"] == []
assert C["missing_required_paths"] == ["keyboard"] and not C["unrelated_groups"]
if "--record" in sys.argv:
    rec = {"A": A, "E": E, "U": U, "C": C}[sys.argv[sys.argv.index("--record") + 1]]
    print(json.dumps(rec, ensure_ascii=False, sort_keys=True))
else:
    print("5/5 snapshot-attribution assertions")
