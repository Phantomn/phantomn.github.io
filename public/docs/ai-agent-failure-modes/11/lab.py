"""Offline state transitions with controlled rename/read failures."""
OLD, NEW = "Old name", "New name"
def model(cause, clear=False, repair=False, write_ok=True):
    store = {"p": OLD, "q": "Other"}
    cache = dict(store)
    local_row = OLD
    if write_ok:
        store["p"] = NEW
        if cause == "local-row" or (cause == "shared-cache" and repair):
            del cache["p"]  # This version invalidates in the normal write path.
    if clear:
        cache.pop("p", None)  # The diagnostic test makes this separate intervention.
    def shared(key):
        if key not in cache:
            cache[key] = store[key]
        return cache[key]
    # Isolate the post-save UI consumer from the newly opened list and CSV.
    if cause == "shared-cache":
        local_row = shared("p")
    return store["p"], local_row, shared("p"), shared("p"), shared("q")

scenarios = {
    "A": ((OLD, OLD, OLD, OLD, "Other"), model("shared-cache", write_ok=False)),
    "B": ((NEW, OLD, OLD, OLD, "Other"), model("shared-cache")),
    "C": ((NEW, OLD, NEW, NEW, "Other"), model("local-row")),
    "D": ((NEW, NEW, NEW, NEW, "Other"), model("shared-cache", clear=True)),
    "E": ((NEW, NEW, NEW, NEW, "Other"), model("shared-cache", repair=True)),
    "F": ((OLD, OLD, OLD, OLD, "Other"), model("shared-cache", repair=True, write_ok=False)),
}
import sys
if "--record" not in sys.argv:
    for label, (expected, actual) in scenarios.items():
        print(label, actual)
        assert expected == actual
    print("6/6 state traces")

# A fixed interleaving: a read snapshots r1 before a write, then tries to refill.
import json

def refill(case, guarded, key="p"):
    store = {"p": (1, OLD), "q": (1, "Other")}
    cache = {}
    events = []
    def log(kind, **fields):
        events.append(dict(seq=len(events) + 1, key=key, kind=kind, **fields))
    fetched = store[key]
    log("miss.snapshot", version=fetched[0], value=fetched[1])
    store["p"] = (2, NEW)
    log("write.commit", key_written="p", version=2, value=NEW)
    cache.pop("p", None)
    log("cache.invalidate", key_written="p")
    if not guarded or fetched[0] == store[key][0]:
        cache[key] = fetched
        log("fill.accept", version=fetched[0])
    else:
        log("fill.reject", offered=fetched[0], current=store[key][0])
    if key not in cache:
        cache[key] = store[key]
    log("fresh.read", version=cache[key][0], value=cache[key][1])
    return dict(case=case, events=events, other_value=store["q"][1])

def oldcase(case):
    observed = scenarios[case][1]
    return dict(case=case, stored=observed[0], visible=observed[1],
                new_tab=observed[2], csv=observed[3], other=observed[4])

race = refill("R", False)
guard = refill("G", True)
other = refill("Q", True, key="q")
assert race["events"][-1]["value"] == OLD and race["events"][3]["version"] == 1
assert guard["events"][-1]["value"] == NEW and guard["events"][3]["kind"] == "fill.reject"
assert other["events"][-1]["value"] == "Other" and other["events"][3]["kind"] == "fill.accept"
if "--record" in sys.argv:
    case = sys.argv[sys.argv.index("--record") + 1]
    print(json.dumps({"R": race, "G": guard, "Q": other}[case]
                     if case in {"R", "G", "Q"} else oldcase(case), sort_keys=True))
else:
    print("3/3 held-out refill-order traces")
