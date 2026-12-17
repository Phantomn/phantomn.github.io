"""Offline comparison of routing semantics, not an agent performance experiment."""
from dataclasses import dataclass


@dataclass(frozen=True)
class Fixture:
    name: str
    labels: tuple[str, ...]
    csv_header: str
    shared: bool = False


def run(fixture, route):
    records = []
    if route == "fixed":
        records.append("migration-plan")
    candidates = [i for i, v in enumerate(fixture.labels) if v == "Severity"]
    records.append("boundary-read")
    if len(candidates) != 1:
        outcome = "ambiguous"
        result = fixture
    elif fixture.shared:
        outcome = "escalate"
        result = fixture
    else:
        values = list(fixture.labels)
        values[candidates[0]] = "Impact"
        outcome = "updated"
        result = Fixture(fixture.name, tuple(values), fixture.csv_header)
    records.append("output-check")
    return outcome, result, tuple(records)


fixtures = (
    (Fixture("display-only", ("Severity", "Title"), "severity"), "updated", ("Impact", "Title")),
    (Fixture("shared", ("Severity", "Title"), "Severity", True), "escalate", ("Severity", "Title")),
    (Fixture("ambiguous", ("Severity", "Severity"), "severity"), "ambiguous", ("Severity", "Severity")),
)
for f, expected, labels in fixtures:
    for route in ("fixed", "conditional"):
        outcome, result, events = run(f, route)
        assert outcome == expected and result.labels == labels and result.csv_header == f.csv_header
        assert events[-2:] == ("boundary-read", "output-check")
        assert events.count("migration-plan") == (route == "fixed")
        print(f.name, route, outcome, len(events), result.csv_header, sep=" | ")

# Additional executable producer/consumer probe. All exports are in-memory fixtures.
import csv
from dataclasses import replace
from io import StringIO

@dataclass(frozen=True)
class Config:
    ui_label: str
    csv_key: str
    sources: tuple[tuple[str, str], ...]

def export(config, route):
    source = dict(config.sources)[route]
    header = getattr(config, source)
    buf = StringIO()
    csv.writer(buf).writerows([[header], ['low']])
    return buf.getvalue()

def consume(exported, expected):
    return next(csv.DictReader(StringIO(exported)))[expected]

def boundary(config, required_routes):
    known = dict(config.sources)
    if not set(required_routes) <= set(known):
        return 'unknown'
    return 'shared' if any(known[r] == 'ui_label' for r in required_routes) else 'display-only'

one = Config('Severity', 'severity', (('manual', 'csv_key'),))
holdout = replace(one, sources=(('manual', 'csv_key'), ('scheduled', 'ui_label')))
edit = lambda x: replace(x, ui_label='Impact')
before_scheduled, after_scheduled = export(holdout,'scheduled'), export(edit(holdout),'scheduled')
before_manual, after_manual = export(holdout,'manual'), export(edit(holdout),'manual')
try:
    consume(after_scheduled,'Severity')
    consumer_result = 'pass'
except KeyError:
    consumer_result = 'missing-required-key'
checks = [
    ('display-only plan decision', boundary(one, ('manual',)), 'display-only'),
    ('manual output unchanged', before_manual == after_manual, True),
    ('scheduled header before/after', (before_scheduled.splitlines()[0],after_scheduled.splitlines()[0]), ('Severity','Impact')),
    ('scheduled consumer before', consume(before_scheduled,'Severity'), 'low'),
    ('scheduled consumer after', consumer_result, 'missing-required-key'),
    ('registry exposes shared edge', boundary(holdout, ('manual','scheduled')), 'shared'),
    ('unobserved scheduled edge', boundary(one, ('manual','scheduled')), 'unknown'),
]
for label, actual, expected in checks:
    assert actual == expected,(label,actual,expected)
    print(f'{label}: {actual}')
print(f'{len(checks)}/{len(checks)} producer-consumer checks')
