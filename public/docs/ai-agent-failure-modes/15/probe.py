"""Synthetic paired task outcomes and assignment receipts; not model execution."""
import argparse
import json
from collections import Counter
from fractions import Fraction

TASKS = tuple(f't{n:02}' for n in range(1,21))
CELLS = (('old',0),('old',1),('new',0),('new',1))
COUNTS = {'A':(12,15,17,16),'B':(14,15,17,18),'C':(12,15,17,16),'S':(12,15,17,16)}
def prepare(case):
    rows=[]
    for (model, assigned_review), n_ok in zip(CELLS, COUNTS[case]):
        for n, task in enumerate(TASKS):
            executed = assigned_review
            env = 'workspace/fixture@rev17'
            if model == 'new' and not assigned_review and task == 't07':
                if case == 'C':
                    executed = 1
                if case == 'S':
                    env = 'workspace/fixture@rev16'
            rows.append(dict(task=task, model=model, assigned_review=assigned_review,
                             reviewer_called=executed, effective_revision=env, accepted=int(n<n_ok)))
    return rows
def calculate(rows):
    keys = Counter((r['task'],r['model'],r['assigned_review']) for r in rows)
    if keys != Counter((t, m, a) for t in TASKS for m,a in CELLS):
        return 'unpaired'
    if any(r['reviewer_called']!=r['assigned_review'] for r in rows):
        return 'review-arm-mismatch'
    if any(r['effective_revision']!='workspace/fixture@rev17' for r in rows):
        return 'revision-mismatch'
    a,b,c,d = (sum(r['accepted'] for r in rows if (r['model'],r['assigned_review'])==cell) for cell in CELLS)
    old = 100*Fraction(b-a,len(TASKS))
    new = 100*Fraction(d-c,len(TASKS))
    return int(new-old)

EXPECTED = {'A':-20,'B':0,'C':'review-arm-mismatch','S':'revision-mismatch'}
def run(case):
    rows = prepare(case)
    got = calculate(rows)
    assert got == EXPECTED[case]
    diagonal = [sum(r['accepted'] for r in rows if (r['model'],r['assigned_review']) == cell)
                for cell in (('old',1),('new',0))]
    assert diagonal == [15,17]
    return dict(case=case, assigned_counts=COUNTS[case], raw_diagonal=diagonal, rows=len(rows),
                tasks_per_cell=len(TASKS), interaction_pp_or_rejection=got)
if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--case', choices=COUNTS)
    args = p.parse_args()
    if args.case:
        print(json.dumps(run(args.case),sort_keys=True))
    else:
        for k in COUNTS:
            print(json.dumps(run(k),sort_keys=True))
        print('4/4 expected arithmetic or eligibility outcomes')
