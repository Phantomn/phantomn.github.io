---
title: 'The new Save button works. Did the patch break Ctrl+Enter?'
date: '2026-12-17'
excerpt: 'Check both ways of saving before and after the patch. A missing test, an old defect and a new regression can all leave the same setting unchanged.'
tags: ['AI Agents', 'Requirements Traceability', 'Regression Testing']
seriesId: ai-agent-failure-modes
series: 'AI Agent Failure Modes'
seriesPart: 12
seriesLabel: 'Requirements Preservation and Regression'
---

You ask for a visible Save button in settings. Clicking it and reopening the panel preserves the new value. But after pressing Ctrl+Enter and reopening, you see the old value. Did the change break the keyboard shortcut? A passing button test cannot answer. You need the same shortcut check on the baseline revision and the candidate.

The traces below come from a small settings state model. They are not runs of a browser, Claude Code or Codex.

## What must start working, and what must keep working?

A **requirements omission** means an applicable behavior is missing from the plan, implementation, or verification. A **regression** means the patch breaks previously working behavior that should remain. A shortcut omitted from the plan can survive by accident. A shortcut included in the plan can still break. A test that did not run provides no evidence either way.

For this request, add a visible Save button, keep Ctrl+Enter, and confirm that each route persists independently after closing and reopening. There is no authorization to retire the shortcut. In a separate case where the user explicitly requests retirement, the expected result changes before testing. Keep the shared value contract in both cases.

## When did Ctrl+Enter first stop saving?

In both candidate builds the click saves `b`. Pressing Ctrl+Enter to save `c` leaves the seeded value `a`. Use a fresh session for each route. The stored values below are observations from the fixture, not actual UI traces.

| Same visible result: a shortcut leaves `a` on reopen | A: regression introduced by the patch | B: pre-existing defect |
|---|---|---|
| Reference | Baseline keyboard route saves `c`. The patch must keep it working. | Requirement is the same, but baseline already leaves `a`. |
| Candidate | Button saves `b` on its own test. The candidate no longer writes via Ctrl+Enter. | Button saves `b`; Ctrl+Enter still does not write. |
| Output | Reopen after shortcut yields `a` instead of `c`. | Same symptom, but no new loss on this path. |
| Decisive evidence | Baseline `c` → candidate `a`, same fixture and inputs | Baseline `a` → candidate `a`; investigation is warranted, not regression attribution |

FIGURE-FAILURE-MODE-12-BRANCH

### Separate events, writes and the version that reopen reads

A key arriving at the UI does not prove that its saved value crossed the storage boundary. In A the extended fixture emits `key.received → reopen.read`; it never enters a handler or commits. The old value `a` at `r1` is expected for that fault. Lookalike S emits `key.received → handler.enter → write.commit(r2,c) → reopen.read(r1,a)`. Both look like “Ctrl+Enter did not save” in the UI. Only A lacks a write. The first state to inspect in S is the read source for the reopen, not which keybinding the agent installed.

For actual assessment, bind the attempt, setting key and version identity across handler, committed write and reopen. `demo-A` and `demo-S` below are test identifiers. A running handler on the wrong setting key or a `write` message before commit is insufficient. If an actual store has no revisions, use an attempt-specific value and independent persisted read, then label the missing version evidence instead of inventing it.

In A the change keeps a new calling path but drops the old one. The proposed structural cause is a plan and completion check that account for the visible button but not other callers of persistence. The fixture shows a missing write pathway; it cannot prove why an agent omitted it. In B the wrong result predates the patch, so the baseline evidence changes the category, not the requirement. If baseline evidence is unavailable, mark the regression attribution unknown.

## How do we prove both save routes survived?

Patch variants are tested on the same starting setting `a`. The button is given `b`; the shortcut is given `c`. Each check starts from `a` again so a click cannot leave a saved value that makes a broken shortcut look successful. Restore only the shortcut's write route in the regression case: its reopened value returns to `c`, while the button still persists `b`.

| Test condition | Button result on reopen | Shortcut result on reopen | Evidence |
|---|---|---|---|
| Working baseline | `a`, no button yet | `c` | Old route worked before the patch |
| A: button only | `b` | `a` instead of `c` | New behavior passes; regression confirmed in this model |
| A repaired | `b` | `c` | Both checks pass independently |
| B: same shortcut before and after | Candidate `b` | `a` on both revisions | Existing defect, not caused by this candidate |
| Authorized retirement | `b` | Expected `a` | The accepted requirement for the shortcut changed |

`python3 lab.py` matched **10 of 10 named save/reopen expectations**, including the prebroken baseline/candidate pair and the retirement control. This verifies a state transition model. It does not exercise UI event propagation, persistence across process restart, or real coding-agent behavior.

[Synthetic experiment code: `lab.py`](/docs/ai-agent-failure-modes/12/lab.py)

### Holdout H: equality can turn no work into green

If the initial value and requested value are both `a`, a broken handler makes the reopened value equal the expectation. H produces `value_only=true` with `write_rev=null`; a value-only check would grant success. Same-value saves may legitimately be no-ops. H is a negative control for **evidence of a changed value**, not a requirement to force writes for idempotent saves. Distinguishing the two requires a fresh baseline and inputs `b` and `c` that differ from `a`. On the known-good F trace, `write_rev=read_rev=r2` and the reopened value is `c`. **4/4 added boundary assertions** matched their predictions, separate from the ten lifecycle cases. The deterministic model does not exercise real UI focus, asynchronous scheduling or browser reload semantics.

## What do published evaluation designs separate?

The [SWE-bench Verified introduction](https://openai.com/index/introducing-swe-bench-verified/) distinguishes `FAIL_TO_PASS` tests, which should fail before the fix and pass after it, from `PASS_TO_PASS` tests that protect behavior that should remain. The [official grading code](https://github.com/SWE-bench/SWE-bench/blob/main/swebench/harness/grading.py) scores the test groups separately. Borrow the distinction, not every status rule. In this article's preservation check, a required shortcut test that does not run or is skipped provides no evidence of preservation.

The [NASA Software Engineering Handbook, SWE-072](https://swehb.nasa.gov/spaces/7150/pages/16449898/SWE-072%2B-%2BBidirectional%2BTraceability%2BBetween%2BSoftware%2BTest%2BProcedures%2Band%2BSoftware%2BRequirements) describes bidirectional traceability between requirements and tests. From the requirement you can find the missing check; from the test you can find what it is intended to establish. For a small patch, a few requirement-to-check pairs in the plan are enough. A link is not proof that the test is well written or was run.

[Lou et al., ACM TOSEM 2024](https://www.cs.purdue.edu/homes/lintan/publications/apr-regression-tosem24.pdf) studied regression test selection across more than two million patches from 12 automated repair systems. The evaluated selection techniques improved validation efficiency, with method- and statement-level selection outperforming class-level selection. This is evidence about choosing tests efficiently in those repair systems. It does not prove that a selector automatically protects a UI shortcut or estimate a current coding agent's regression rate.

Reuse the separation between new behavior and preserved behavior, not a universal pass rule. Here both must have evidence at the same postcondition: the reopened value, not just a console indication that a handler fired.

## Apply it in Claude Code and Codex: verify click and shortcut independently

1. **Record proof on the baseline.** Use an isolated settings fixture. Record baseline revision and an observation from the shortcut before editing. Keep requested additions, behaviors to preserve, and authorized retirements separate. If a documented behavior is already broken, record both documentation and observation.
2. **Change one instruction.** In Claude Code use a workspace-local `.claude` rule or focused Skill; in Codex use project `AGENTS.md` or `.agents/skills`. Put each in-scope user route alongside its reopen test. Hold model/version, permissions and starting state fixed within each client. Instructions do not make tests immutable; run the independent evaluator outside the edit scope.
3. **Grade distinct outcomes.** Count new requirements satisfied, plan omissions, observed baseline-to-candidate regressions, and false alarms against authorized retirements independently. Record missing or skipped preservation tests as unverified. Do not call a successful click a keyboard pass. If the shared save path changes substantially, increase coverage rather than trusting a small diff.

### Claude Code: add the check to the relevant skill

Use it in the approved regression check after changing the Save button. Try this rule in the existing project skill’s `SKILL.md`, for example `.claude/skills/preserve-save-entrypoints/SKILL.md`. In [Claude Code Skills](https://code.claude.com/docs/en/skills), `/preserve-save-entrypoints` is a manual-invocation control if the skill is installed under that name.

> Test click and Ctrl+Enter separately from initial state through save and reopen. Keep both routes unless the user authorized retirement.

### Codex: run the same fixture and verify independently

Put the same rule in a repository-scoped [Codex skill](https://learn.chatgpt.com/docs/build-skills), for example `.agents/skills/preserve-save-entrypoints/SKILL.md`. Keep task-specific checks there and only durable project constraints in [`AGENTS.md`](https://learn.chatgpt.com/docs/agent-configuration/agents-md). Test before and after with separately reset fixtures and record persisted values by entry point.

**Pass criterion:** Distinguish baseline failure from a patch-induced regression; do not conceal either behind a general success. Loading an instruction and independently verifying a result are different. The proposed application was not tested in either client.

**Offline replay (both clients).**

```sh
python3 lab.py --record A
python3 lab.py --record S
python3 lab.py --record H
```

Use A/S as Claude Code Skill read-only examples. They show the same reopened value, but one has no commit and the other has `write_rev="r2"` while `read_rev="r1"`. Test whether the report identifies the right boundary before suggesting an edit. Use H with Codex as the holdout after the plan: `value_only` is true and `verified` is false. Require an independent trial with two values and a reset, not a `PASS` string. These examples do not claim the CLI produces the fields shown. On a real test copy record baseline/candidate revisions and scoped store observations, run both paths from independent starts, and do not treat skipped tests or inaccessible reads as evidence of preservation.

FIGURE-FAILURE-MODE-12-DECISION

This client trial is proposed. A pass does not estimate the regression rate of a production agent.

## Are we done when the new button works?

The button answers whether one new behavior works. Ctrl+Enter reopening with the value it saved answers whether a separate expectation survived. Capture both before declaring completion. The baseline tells you whether any broken shortcut is a new regression or a defect that was already there.
