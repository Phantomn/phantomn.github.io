"""Synthetic evidence-accounting test. Does not spawn model agents."""
from dataclasses import dataclass

@dataclass(frozen=True)
class Read:
    worker: str
    revision: str
    target: str
    locator: str
    requirement: str
    result: str

def run(scope, route):
    leader = [Read("lead","r7","web","web/export.ts:12","CSV-01","pass")]
    helpers = []
    if route == "mandatory" or (route == "optional" and scope == "two"):
        helpers.append(Read("worker","r7","web","web/export.ts:12","CSV-01","pass")
                       if scope == "one" else Read("worker","r7","cli","cli/export.ts:19","CSV-01","fail"))
    if scope == "two" and route == "lead":
        leader.append(Read("lead","r7","cli","cli/export.ts:19","CSV-01","fail"))
    return leader+helpers

def tally(records, revision="r7"):
    seen = {}
    repeated = 0
    unresolved = 0
    for r in records:
        if r.revision != revision or not r.locator:
            unresolved += 1
            continue
        key = (r.revision, r.target, r.locator, r.requirement)
        if key in seen:
            repeated += 1
        seen[key] = r
    return len(records),len(seen),repeated,unresolved,tuple(sorted(r.target for r in seen.values() if r.result=="fail"))

for scope in ("one","two"):
    for route in ("lead","mandatory","optional"):
        outcome = tally(run(scope,route))
        expected = (2,2,0,0,("cli",)) if scope=="two" else (
            (2,1,1,0,()) if route=="mandatory" else (1,1,0,0,()))
        assert outcome==expected,(scope,route,outcome)
        print(scope,route,outcome)
valid = run("two","optional")
assert tally([valid[0],Read("worker","r6","cli","cli/export.ts:19","CSV-01","pass")])==(2,1,0,1,())
assert tally([valid[0],Read("worker","r7","cli","","CSV-01","pass")])==(2,1,0,1,())
print("8/8 synthetic assertions")

# Output-level probe: check bytes rather than trusting the source-review reports.
import csv
import hashlib
from io import StringIO

def make_csv(header):
    f = StringIO()
    csv.writer(f).writerows([[header], ['low']])
    return f.getvalue().encode()

def observe(route, emitter, content, revision='r7', reported='pass'):
    return (revision, route, emitter, hashlib.sha256(content).hexdigest(), content, reported)

def assess(required, receipts, revision='r7'):
    current = {}
    for rev,target,emitter,digest,content,reported in receipts:
        if rev == revision and hashlib.sha256(content).hexdigest() == digest:
            current.setdefault(target, []).append((emitter,digest,content,reported))
    outcomes, verified_emitters = {}, set()
    for route in required:
        rs = current.get(route, [])
        if not rs:
            outcomes[route] = 'unknown'
        elif len({(x[0],x[1]) for x in rs}) > 1:
            outcomes[route] = 'conflict'
        else:
            emitter,digest,content,_ = rs[0]
            first = next(csv.reader(StringIO(content.decode())))[0]
            outcomes[route] = 'pass' if first == 'severity' else f'wrong-header:{first}'
            verified_emitters.add(emitter)
    return outcomes,len(verified_emitters)

web = observe('web','write_csv',make_csv('severity'))
cli_bad = observe('cli','cli_writer',make_csv('impact')) # Reported PASS disagrees with bytes.
cli_shared = observe('cli','write_csv',make_csv('severity'))
cli_old = observe('cli','cli_writer',make_csv('severity'),revision='r6')
cli_conflict = observe('cli','cli_writer',make_csv('severity'))
cli_tampered = (*cli_conflict[:4],make_csv('impact'),'pass')
new_checks = [
    ('duplicate source scope', assess(('web','cli'),[web,web]), ({'web':'pass','cli':'unknown'},1)),
    ('fixture detects real header mismatch', assess(('web','cli'),[web,cli_bad]), ({'web':'pass','cli':'wrong-header:impact'},2)),
    ('two routes can share one emitter', assess(('web','cli'),[web,cli_shared]), ({'web':'pass','cli':'pass'},1)),
    ('stale receipt does not cover current CLI', assess(('web','cli'),[web,cli_old]), ({'web':'pass','cli':'unknown'},1)),
    ('conflicting receipts must not be last-wins', assess(('web','cli'),[web,cli_bad,cli_conflict]), ({'web':'pass','cli':'conflict'},1)),
    ('claimed digest must match actual bytes', assess(('web','cli'),[web,cli_tampered]), ({'web':'pass','cli':'unknown'},1)),
]
for label,observed,expected in new_checks:
    assert observed==expected,(label,observed,expected)
    print(f'{label}: {observed}')
print(f'{len(new_checks)}/{len(new_checks)} output checks')
