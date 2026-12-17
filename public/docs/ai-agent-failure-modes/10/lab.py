"""Offline CSV design comparison, not a production cost or agent benchmark."""
import csv
import io

columns = ("id", "note")
records = ((7, 'line, with "quotes"\nsecond line'),)

def serializer(rows):
    out = io.StringIO(newline="")
    writer = csv.writer(out)
    writer.writerow(columns)
    writer.writerows(rows)
    return out.getvalue()

def single(rows):
    return serializer(rows)

def registry(rows, config=None):
    plugin = {"csv": serializer}[(config or {}).get("format", "csv")]
    return plugin(rows)

import sys
def basic_checks():
    assert single(records) == registry(records)
    assert list(csv.reader(io.StringIO(single(records)))) == [list(columns), ["7", records[0][1]]]
    assert list(csv.reader(io.StringIO(single(())))) == [list(columns)]
    try:
        registry(records, {"format": "xml"})
    except KeyError:
        print("A: invalid key produces registry failure before serializer")
    else:
        raise AssertionError("unregistered key should fail")
    def handler(rows, attached):
        return single(rows) if attached else None
    assert handler(records, attached=False) is None
    print("A2: handler absent; serializer not called")
    def duplicated(rows):
        return serializer(((r[1], r[0]) for r in rows))
    assert list(csv.reader(io.StringIO(duplicated(records))))[1] != ["7", records[0][1]]
    assert list(csv.reader(io.StringIO(serializer(records))))[1] == ["7", records[0][1]]
    print("B: duplicated caller emits wrong field order; shared serializer passes")
    print("7/7 checks including controlled registry failure")

if "--record" not in sys.argv:
    basic_checks()

# Explicitly trace rows crossing the binding, lookup and serialization boundaries.
import json

def probe(case, rows, *, attached=True, mode="direct", key="csv", select=lambda rows: rows):
    events = ["click"]
    parsed = None
    if attached:
        events.append("handler")
        if mode == "registry":
            events.append(f"lookup:{key}")
        if mode != "registry" or key == "csv":
            events.append("serialize")
            result = serializer(select(rows))
            parsed = list(csv.reader(io.StringIO(result)))
            events.append("artifact")
    return dict(case=case, events=events, parsed=parsed,
                row_ids=[r[0] for r in parsed[1:]] if parsed else None,
                row_contract=parsed == [list(columns)] + [[str(a), b] for a, b in rows])

two = records + ((9, "outside current view"),)
gold = records
T = {
    "A": probe("A", gold, mode="registry", key="xml"),
    "A2": probe("A2", gold, attached=False),
    "B": probe("B", gold, mode="registry"),
    "H": probe("H", gold, select=lambda _current: two),
    "F": probe("F", gold),
}
assert T["A"]["events"] == ["click", "handler", "lookup:xml"] and T["A"]["parsed"] is None
assert T["A2"]["events"] == ["click"] and T["A2"]["parsed"] is None
assert T["B"]["row_ids"] == T["F"]["row_ids"] == ["7"] and T["B"]["row_contract"]
assert T["H"]["row_ids"] == ["7", "9"] and not T["H"]["row_contract"]
assert T["F"]["row_contract"]
if "--record" in sys.argv:
    print(json.dumps(T[sys.argv[sys.argv.index("--record") + 1]], ensure_ascii=False, sort_keys=True))
else:
    print("5/5 control-path and row-contract assertions")
