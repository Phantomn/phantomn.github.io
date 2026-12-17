"""Evaluate structured policy evidence, not natural-language SPEC text."""
import argparse
import json

LIMIT = 720 * 3600
BOUNDARIES = (LIMIT - 1, LIMIT)
EXPECTED = tuple(t < LIMIT for t in BOUNDARIES)
REQ = 'R-17'
SCOPE = 'workspace:item-restore'
REQUIRED = frozenset(('main', 'appendix'))
def item(section, rev, observations, scope=SCOPE, requirement=REQ):
    return dict(section=section, rev=rev, scope=scope, requirement=requirement, decisions=observations)
def decide(revision, items, range_complete=True):
    seen = set()
    for receipt in items:
        if (receipt['scope'], receipt['requirement']) != (SCOPE,REQ):
            continue
        if receipt['rev'] != revision:
            continue
        if receipt['section'] not in REQUIRED:
            continue
        seen.add(receipt['section'])
        if tuple(receipt['decisions']) != EXPECTED:
            return 'reopen'
    if not range_complete or seen != REQUIRED:
        return 'not-verified'
    return 'close-boundary'

OLD = item('main', 'r1', ('unknown','unknown'))
MAIN2 = item('main', 'r2', EXPECTED)
APP2 = item('appendix', 'r2', EXPECTED)
MAIN3 = item('main', 'r3', EXPECTED)
APP3 = item('appendix', 'r3', (True,True))
BULK = item('appendix', 'r2', (True,True), 'workspace:bulk-restore')
CASES = {
    'A': ('r2', [OLD, MAIN2, APP2], True, 'close-boundary'),
    'B': ('r3', [MAIN3, APP3], True, 'reopen'),
    'S': ('r2', [MAIN2, BULK], True, 'not-verified'),
    'P': ('r2', [MAIN2, APP2], True, 'close-boundary'),
    'U': ('r2', [MAIN2,APP2], False, 'not-verified'),
    'N': ('r2', [MAIN2,APP2,BULK], True, 'close-boundary'),
}
def run(key):
    rev, items, scope_ok, expected = CASES[key]
    got = decide(rev, items, scope_ok)
    assert got == expected
    return dict(case=key, revision=rev, requirement=REQ, scope=SCOPE,
                seconds=BOUNDARIES, evidence=[f"{x['rev']}/{x['section']}/{x['scope']}" for x in items],
                verdict=got)
if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--case', choices=CASES)
    args = p.parse_args()
    if args.case:
        print(json.dumps(run(args.case), sort_keys=True))
    else:
        for k in CASES:
            print(json.dumps(run(k), sort_keys=True))
        print('6/6 expected fixture classifications')
