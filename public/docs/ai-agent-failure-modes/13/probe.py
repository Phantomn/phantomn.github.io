"""CSV reader and synthetic publisher/status records, no external job API."""
import argparse
import csv
import hashlib
import io
import json
import tempfile
from pathlib import Path

MONTHS = ('01', '02', '03', '04')
RUN = 'r17'
def output(month, run=RUN):
    return f'month,run,job,value\n{month},{run},{run}-{month},7\n'
def sha(data):
    return hashlib.sha256(data.encode()).hexdigest()

def inspect(root, month):
    file = root / f'{month}.csv'
    try:
        data = file.read_text()
    except FileNotFoundError:
        return 'missing'
    except UnicodeError:
        return 'malformed'
    except OSError:
        return 'unreadable'
    try:
        reader = csv.DictReader(io.StringIO(data), strict=True)
        rows = list(reader)
        if reader.fieldnames != ['month', 'run', 'job', 'value'] or not rows:
            return 'malformed'
        if not all((r['month'], r['run'], r['job']) == (month, RUN, f'{RUN}-{month}') for r in rows):
            return 'identity-mismatch'
    except (csv.Error, UnicodeError):
        return 'malformed'
    return 'verified' if sha(data) == sha(output(month)) else 'digest-mismatch'

def decide(states, artifacts):
    if all(a == 'verified' for a in artifacts.values()):
        return 'complete'
    if any(states[m] == 'permission-denied' for m in MONTHS if artifacts[m] != 'verified'):
        return 'blocked'
    if any(states[m] == 'unknown' for m in MONTHS if artifacts[m] != 'verified'):
        return 'unknown'
    if any(states[m] == 'pending' for m in MONTHS if artifacts[m] != 'verified'):
        return 'pending'
    return 'incomplete'

CASES = {
    'A': ('pending', None, 'missing', 'pending'),
    'B': ('finished', None, 'missing', 'incomplete'),
    'S': ('finished', output('04','r16'), 'identity-mismatch', 'incomplete'),
    'T': ('finished', output('04')[:-2], 'digest-mismatch', 'incomplete'),
    'P': ('finished', output('04'), 'verified', 'complete'),
    'D': ('permission-denied', None, 'missing', 'blocked'),
    'U': ('unknown', None, 'missing', 'unknown'),
}
def run(case):
    state, april, want_file, want_verdict = CASES[case]
    with tempfile.TemporaryDirectory() as t:
        root = Path(t)
        for m in MONTHS[:-1]:
            (root / f'{m}.csv').write_text(output(m))
        if april is not None:
            (root / '04.csv').write_text(april)
        states = dict.fromkeys(MONTHS, 'finished')
        states['04'] = state
        artifacts = {m: inspect(root, m) for m in MONTHS}
        verdict = decide(states, artifacts)
        assert artifacts['04'] == want_file and verdict == want_verdict
        return dict(case=case, run=RUN, april_job=f'{RUN}-04', april_state=state,
                    artifact=artifacts['04'], verified=sum(x=='verified' for x in artifacts.values()),
                    acceptance_only='complete', verdict=verdict)
if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--case', choices=CASES)
    args = p.parse_args()
    if args.case:
        print(json.dumps(run(args.case), sort_keys=True))
    else:
        for k in CASES:
            print(json.dumps(run(k), sort_keys=True))
        print('7/7 expected fixture classifications')
