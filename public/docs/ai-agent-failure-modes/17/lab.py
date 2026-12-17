"""Offline planner-record checks and local process-restart fixture; no model or production data."""
from dataclasses import dataclass

@dataclass(frozen=True)
class Review:
    revision: str
    criterion: str
    verdict: str

def handoff(plan_revision, planned_test, approvals, strict):
    if not strict:
        return 'advanced' if len(approvals) >= 2 and all(x.verdict == 'pass' for x in approvals) else 'pending'
    covered = [x for x in approvals if x.revision == plan_revision and x.criterion == 'REQ-17']
    if not covered:
        return 'unverified'
    if covered[-1].verdict != 'pass' or planned_test != 'stop-start-read':
        return 'hold'
    return 'advanced'

A = [Review('p4', 'plausibility', 'pass'), Review('p4', 'plausibility', 'pass')]
B = [Review('p3', 'plausibility', 'pass'), Review('p3', 'REQ-17', 'pass')]
A2 = [A[0], Review('p4', 'REQ-17', 'mismatch')]
P = [Review('p4', 'plausibility', 'pass'), Review('p4', 'REQ-17', 'pass')]
cases = [
    ('A', 'p4', 'reopen-panel', A, False, 'advanced'),
    ('B', 'p4', 'reopen-panel', B, False, 'advanced'),
    ('A2', 'p4', 'reopen-panel', A2, False, 'pending'),
    ('S', 'p4', 'reopen-panel', B, True, 'unverified'),
    ('G', 'p4', 'reopen-panel', A2, True, 'hold'),
    ('P', 'p4', 'stop-start-read', P, True, 'advanced'),
]
for name, revision, planned_test, approvals, strict, expected in cases:
    actual = handoff(revision, planned_test, approvals, strict)
    print(name, revision, planned_test, ','.join(f'{x.revision}:{x.criterion}:{x.verdict}' for x in approvals), actual)
    assert actual == expected, (name, actual, expected)
print('6/6 synthetic assertions')


"""Executable benign diagnostics: evidence-bound plan and actual child process restart."""
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

PANEL = ('set compact', 'close panel', 'open panel', 'assert compact')
RESTART = ('set compact', 'stop process', 'start process', 'assert compact')

def digest(steps):
    return hashlib.sha256(json.dumps(steps).encode()).hexdigest()

def review(steps, verdict='pass', revision='p4', criterion='REQ-17'):
    return (revision, digest(steps), criterion, verdict)

def gate(steps, reports, revision='p4'):
    expected_key = (revision, digest(steps), 'REQ-17')
    votes = {r[-1] for r in reports if r[:3] == expected_key}
    if not votes:
        return 'unverified'
    if votes != {'pass'}:
        return 'hold'
    return 'candidate' if steps == RESTART else 'hold'

# The label p4 stays the same in H. It is the bytes, not the label, that changed.
checks = [
    ('H same-label changed plan', gate(PANEL, [review(RESTART)]), 'unverified'),
    ('R outdated label', gate(RESTART, [review(RESTART, revision='p3')]), 'unverified'),
    ('C conflicting current decisions', gate(RESTART, [review(RESTART), review(RESTART, 'mismatch')]), 'hold'),
    ('P matching current plan', gate(RESTART, [review(RESTART)]), 'candidate'),
]
CHILD = """
import json,sys
from pathlib import Path
mode, cmd, path = sys.argv[1:4]
p = Path(path)
if cmd == 'set-and-reopen':
    prefs = {'density': 'compact'}
    if mode == 'disk':
        p.write_text(json.dumps(prefs))
    print(prefs['density'])
else:
    print(json.loads(p.read_text())['density'] if p.exists() else 'comfortable')
"""

def run(mode, operation, filename):
    return subprocess.check_output([sys.executable, '-c', CHILD, mode, operation, os.fspath(filename)], text=True).strip()

with TemporaryDirectory() as work:
    for mode, expected in [('memory', 'comfortable'), ('disk', 'compact')]:
        p = Path(work) / f'{mode}.json'
        panel = run(mode, 'set-and-reopen', p)
        restart = run(mode, 'read', p)
        checks.append((f'{mode} panel/restart', (panel, restart), ('compact', expected)))
for name, actual, expect in checks:
    assert actual == expect, (name, actual, expect)
    print(f'{name}: {actual}')
print(f'{len(checks)}/{len(checks)} checks')
