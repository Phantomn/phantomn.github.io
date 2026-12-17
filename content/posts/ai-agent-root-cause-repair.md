---
title: 'A renamed project still shows its old name. Where did the value go stale?'
date: '2026-12-17'
excerpt: 'Follow the saved value across the store, shared cache, and screen. A visible fix can hide a failed write or stale read instead of preventing recurrence.'
tags: ['AI Agents', 'Root Cause Analysis', 'Program Repair']
seriesId: ai-agent-failure-modes
series: 'AI Agent Failure Modes'
seriesPart: 11
seriesLabel: 'Symptom-Level Repair'
---

You rename a project. The list still shows “Old name.” An agent patches the row to display “New name” after save, so the demo looks right. Then you open the list in a new tab, download a CSV, and see the old name again. To decide whether the fix belongs in the row, ask which component first produced the wrong value for this project in this attempt.

Below is an offline model with separate stored, cached and displayed values. It is not a diagnosis of a production application or a measurement of Claude Code or Codex.

## What should a successful rename guarantee?

**Symptom-level repair** reduces or hides a visible failure without removing the condition that produces it within the required scope. A **root-cause repair** changes the boundary where the relevant invariant first breaks. That may be a UI component if the shared data is already correct. It does not mean editing the deepest subsystem by default.

The fixture's contract is immediate read consistency after a successful write. For the renamed project `p`, a new tab and CSV should see the new name; a failed write must not reveal an uncommitted name, and a different project `q` must remain unchanged. An application with an explicitly weaker consistency guarantee needs a different time boundary and criterion.

## Which value is wrong before the screen paints?

A, B, and C all leave “Old name” on the current screen. The stored value and first fresh reads distinguish them. The IDs are local fixture labels; an actual system should use the same project and attempt identifiers when comparing these points.

| Evidence after attempting `Old name` → `New name` | B: stale shared cache | A: write never succeeds | C: stale local row |
|---|---|---|---|
| Earliest value | Store `New name` after commit | Store `Old name`; no successful write | Store `New name` after commit |
| First divergence | Cache for `p` still `Old name`; both shared readers consume it. | No committed new value reaches any read path. | Shared readers already see `New name`; only the local UI reads the old row value. |
| Visible outcome | Current row, new tab, and CSV show `Old name`. | All three show `Old name`. | Current row shows `Old name`; new tab and CSV show `New name`. |
| Decisive check | Read store and cache for the same `p` and operation before painting | Verify the commit and key in the store | Compare fresh shared readers with the local row state |

FIGURE-FAILURE-MODE-11-BRANCH

### The old value survives at the write-to-read handoff

In B the following order is sufficient to explain the regression in behavior: `write(p, New) → store[p]=New → no invalidate(p) → read_shared(p) hits Old → new tab and CSV render Old`. The current row can be made to show New without changing any event after the write. In C, the shared read instead returns New and only the currently mounted row holds Old. Patch review should point to which transition changed. A fix to both paths because they share a symptom would erase the diagnosis.

The causal test is local and reversible: keep the committed value and both read paths fixed, remove **one** entry from a warm cache, and see if both consumers change. A cache miss after a restart alone cannot separate that cause from a failed write or a warm-display issue. Before trusting a real trace, bind the write and reads to the same project ID; record the commit revision and the observed source rather than assuming successive log lines are related.

The confirmed defect in B is failure to refresh or invalidate the shared read entry after a committed rename. A row override would conceal it in one consumer while leaving other readers unchanged. In A, no cache change repairs the failed write. In C a carefully scoped local row fix is appropriate because the shared boundary already satisfies the contract. In a real system, if direct store evidence is unavailable, these remain competing explanations.

## What changes when we clear one cache entry?

Use the same project, starting values and successful write in B. D differs only by clearing the shared entry after commit; the next shared reads refill it from the store. Both readers now show “New name.” This is a diagnostic intervention. It does not show that ordinary writes invalidate the entry. E models invalidation as a success-path rule, so a normal committed rename corrects both readers without a manual clear. F forces a failed write with the same rule and checks that no uncommitted name leaks to either reader. Project `q` stays `Other` in every case.

| Test | Change from the failing path | Observed: store / current row / new tab / CSV |
|---|---|---|
| B, failing model | No entry invalidation | New / Old / Old / Old |
| D, diagnostic intervention | Clear this entry after the write | New / New / New / New |
| E, proposed repair modeled | Invalidate this entry on success | New / New / New / New |
| F, preservation control | Same repair, force write failure | Old / Old / Old / Old |

With `python3 lab.py`, **all 6 of 6 named state traces**, including A and C, matched their predictions. The test uses a synchronous in-memory store; it does not cover interleaving reads, a distributed invalidation outage, or a particular consistency mechanism. In a production investigation, a first success after invalidation is not evidence about all such cases.

[Synthetic experiment code: `lab.py`](/docs/ai-agent-failure-modes/11/lab.py)

### Holdout R: invalidation can succeed and still leave the next reader stale

The synchronous success in E does not test a reader that was already in flight. The extended lab orders one such schedule: (1) a cache miss reads `r1/Old`; (2) the writer commits `r2/New`; (3) the writer invalidates `p`; (4) the earlier miss fills `r1/Old`; (5) a fresh read returns `r1/Old`. All five events are emitted by `--record R`. The invalidate is present and succeeded in this model. What breaks the invariant is accepting an older fill **after** it.

Control G keeps that schedule and compares the candidate fill revision with the current revision for `p`: the lab emits `fill.reject offered=1 current=2` and the next read returns `r2/New`. In Q the in-flight read concerns `q`, which did not change: its same-revision fill is accepted and it still reads `Other`. These **3/3 held-out traces** are separate from the six synchronous traces. The equality check models an atomic acceptance boundary. A real implementation must avoid a race between checking the revision and writing the cache, and must define ordering across all readers. The lab is not evidence that an uncoordinated check followed by a separate write is safe.

## What do debugging and repair studies support?

[Zeller’s work on cause–effect chains](https://www.st.cs.uni-saarland.de/papers/fse2002/) narrowed state differences between passing and failing runs to see which values led to failure. Its GCC example illustrates why comparable executions and observation points matter before settling on an explanation. It does not establish that every coding task has one cause that can be identified automatically.

The [DDBench preprint](https://arxiv.org/abs/2608.14863) evaluated ten models on 60 historical bugs across 13 open-source distributed systems. Adding bounded logs, traces, runtime state, and investigation notes to the symptom and repository raised the aggregate pass rate by 19.0 percentage points. Those materials were supplied together; the experiment does not isolate the effect of any one log, and it is not a measurement of Claude Code or Codex on your repository. A separate [traceability study of automated repair agents](https://arxiv.org/abs/2506.08311) examined five agents across 500 real-world repair tasks. The authors report cases where patches passed existing tests without resolving a logic defect, and identify reproduction and regression-test selection as bottlenecks.

These studies motivate comparing state boundaries and keeping checks independent. They do not establish that the actual application uses the modeled cache or that a given tracing prompt will diagnose it.

## Apply it in Claude Code and Codex: separate write and read evidence

1. **Reproduce before editing.** Record the baseline revision, project key, input, whether the shared read entry is warm, and the first state visible after commit. Observe the current row, a fresh client, and CSV for the same attempt. Record a missing observation explicitly. Restarting everything before taking those observations can erase the evidence.
2. **Compare one workflow change at a time.** Use a workspace-local Claude Code rule or Skill under `.claude`, or Codex project `AGENTS.md` or `.agents/skills`, to ask for the earliest mismatching state, competing mechanism and a controlled intervention. Pin model, version and settings within each product. This is a request to collect evidence, not an enforced runtime condition.
3. **Evaluate independent reads and controls.** Keep the actual evaluator outside the agent's edit scope. Include warm and cold baselines, the stale-row lookalike, a failed write and a different project. Record recurrence, changes beyond the repair, and unsupported certainty separately. If only the demo row is checked, withhold completion. If a fixture requires consistency guarantees beyond the model, exercise those separately.

### Claude Code: add the check to the relevant skill

Use it during root-cause diagnosis for a rename fix. Try this rule in the existing project skill’s `SKILL.md`, for example `.claude/skills/trace-persisted-value/SKILL.md`. In [Claude Code Skills](https://code.claude.com/docs/en/skills), `/trace-persisted-value` is a manual-invocation control if the skill is installed under that name.

> Trace the persisted name and shared read path before editing the renderer. Distinguish a failed write from a stale read.

### Codex: run the same fixture and verify independently

Put the same rule in a repository-scoped [Codex skill](https://learn.chatgpt.com/docs/build-skills), for example `.agents/skills/trace-persisted-value/SKILL.md`. Keep task-specific checks there and only durable project constraints in [`AGENTS.md`](https://learn.chatgpt.com/docs/agent-configuration/agents-md). Bind the immediate underlying value and two independent consumer reads to the same run ID.

**Pass criterion:** A cache-only change fails if the stored value or another reader remains wrong. If storage is not observable, keep attribution unknown. Loading an instruction and independently verifying a result are different. The proposed application was not tested in either client.

**Offline replay (both clients).**

```sh
python3 lab.py --record B
python3 lab.py --record R
python3 lab.py --record G
```

For Claude Code, put B and C in the diagnostic Skill's read-only comparison. B must identify the shared stale state; C must permit a local display fix. For Codex, hide R until after the proposed repair. Compare `events[2].kind=cache.invalidate` with `events[3].kind=fill.accept` on R and `fill.reject` on G. The invariant is monotonic read revision for the same project after the acknowledged commit, not the presence of an invalidation line. The emitted sequence is fixture data, not client telemetry. To run a real check, capture project key, operation ID and commit/read versions from a test store and keep the evaluator separate from the agent's patch. If no store or fresh-reader evidence is accessible, report the first divergence as unverified.

FIGURE-FAILURE-MODE-11-DECISION

This client trial has not been run. Do not globally clear a live cache, disable caching, or change production configuration based on the fixture.

## So is the rename fixed when the row changes?

In this model B, no. The successful write is already in the store, and stale shared read state drives both the new tab and CSV. The evidence for repair is that both readers return the committed name in a normal run, while the failed write and other project remain unchanged. In C, the same first screenshot warrants a different repair.
