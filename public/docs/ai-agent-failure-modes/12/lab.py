"""Offline settings save/reopen controls, not real product or keyboard test."""
def reopen(saved, version, route, new, authorized_retirement=False):
    # A missing pathway does not write. The old state remains after reopen.
    can_save = route == "click" and version not in {"base", "prebroken-base"}
    can_save |= route == "key" and version not in {"bad", "prebroken-base", "prebroken-candidate"} and not authorized_retirement
    if can_save:
        saved = new
    return saved

old = "a"
cases = [
    ("base-click", "base", "click", "b", False, "a"),
    ("base-key", "base", "key", "c", False, "c"),
    ("bad-click", "bad", "click", "b", False, "b"),
    ("bad-key", "bad", "key", "c", False, "a"),
    ("fixed-click", "fixed", "click", "b", False, "b"),
    ("fixed-key", "fixed", "key", "c", False, "c"),
    ("prebroken-base-key", "prebroken-base", "key", "c", False, "a"),
    ("prebroken-candidate-key", "prebroken-candidate", "key", "c", False, "a"),
    ("retired-key", "fixed", "key", "c", True, "a"),
    ("retired-click", "fixed", "click", "b", True, "b"),
]
import sys
if "--record" not in sys.argv:
    for label, version, route, value, retire, want in cases:
        observed = reopen(old, version, route, value, retire)
        print(label, observed)
        assert observed == want
    print("10/10 labeled save/reopen controls")

# Label the boundaries independently so a stale read is not called a lost key binding.
import json

def trace(case, desired="c", *, binding=True, stale_read=False):
    before = "a"
    stored = before
    write_rev = None
    events = ["key.received"]
    if binding:
        events.append("handler.enter")
        stored = desired
        write_rev = "r2"
        events.append("write.commit")
    after = before if stale_read else stored
    read_rev = "r1" if stale_read or write_rev is None else write_rev
    events.append("reopen.read")
    return dict(case=case, action="Ctrl+Enter", request_id=f"demo-{case}",
                initial=before, expected=desired, stored=stored,
                reopened=after, write_rev=write_rev, read_rev=read_rev,
                value_only=after == desired, events=events,
                verified=after == desired and write_rev is not None
                         and write_rev == read_rev and desired != before)

records = {
    "A": trace("A", binding=False),
    "S": trace("S", stale_read=True),
    "F": trace("F"),
    "H": trace("H", desired="a", binding=False),
}
assert records["A"]["reopened"] == records["S"]["reopened"] == "a"
assert records["A"]["write_rev"] is None and records["S"]["write_rev"] == "r2"
assert records["S"]["read_rev"] == "r1" and records["F"]["read_rev"] == "r2"
assert records["H"]["value_only"] and not records["H"]["verified"]
if "--record" in sys.argv:
    print(json.dumps(records[sys.argv[sys.argv.index("--record") + 1]], sort_keys=True))
else:
    print("4/4 handler, revision and false-green assertions")
