---
title: 'Should a Model Upgrade Change How You Review SPEC Edits?'
date: '2026-12-17'
excerpt: 'Changing the model and review rule together hides what drove the result. Test the same tasks in four conditions before deciding whether to keep the extra review.'
tags: ['AI Agents', 'Model-Harness Interaction', 'Agent Evaluation']
seriesId: ai-agent-failure-modes
series: 'AI Agent Failure Modes'
seriesPart: 15
seriesLabel: 'Model-Specific Harness Effects'
---

The old model sometimes dropped requirements when it edited a SPEC, so you added a separate model review after every edit. After switching to a new model, you try it without the reviewer and see a better score than the old combination. Has the review outlived its usefulness? You cannot tell from that comparison: **both the model and the review rule changed**.

The four-cell scores below are **arithmetic examples** of how the same surface result can support different decisions. They are not performance measurements of a model, product, or user harness.

## What does a model–harness interaction compare?

A harness is the system of instructions, tools, workflow, and reviewers around the model. Here the only component we switch is an **extra model review after a SPEC edit**. A **model–harness interaction** means the effect of switching on that same component differs between models. The effect need not reverse sign: a difference in magnitude can also be an interaction.

That is not a ranking of the models or evidence of training overfitting. Over-tuning a harness to one benchmark is another claim that needs its own evaluation. Keep approval gates, permission boundaries, and independent verification in all four cells. Turning off an optional reviewer is not the same experiment as removing verification.

## The same 75% versus 85% can lead to different decisions

Suppose an independent evaluator checks preserved requirements and valid edits on 20 SPEC tasks. Both worlds below have the same visible diagonal comparison: old model with review **15/20**, new model without review **17/20**. Someone who drops the reviewer because of this pair does not know which world they are in.

| World | Old model: review off → on | New model: review off → on | What the diagonal misses |
|---|---|---|---|
| A · Direction reverses | 12/20 → 15/20, **+15 pp** | 17/20 → 16/20, **−5 pp** | Review helps the old model and hurts the new one. |
| B · Same direction and size | 14/20 → 15/20, **+5 pp** | 17/20 → 18/20, **+5 pp** | Review helps the new model too. |

Subtract the old-model review effect from the new-model effect: **−20 pp** in A and **0 pp** in B. All cells are illustrative and say nothing about sampling variability, authorization regressions, or critical omissions. They establish an identifiability problem: **the same two visible scores are compatible with different decisions**. Fill in the other two cells rather than attributing the diagonal to either change.

**Follow an individual task from assignment to score.** The planner schedules `t07/new/off`. The runner produces the effective model and reviewer invocation records. A separate evaluator scores the SPEC artifact from that attempt. If the aggregator reads the planned `off` label as proof of no extra review, a lingering instruction can invoke the reviewer and the aggregator will still assign that outcome to off. The count can be accurate while its attribution is wrong.

| Same headline scores, different records | Planned condition | Evidence from that attempt | Aggregation decision |
|---|---|---|---|
| A · Assigned and effective agree | `t07/new/off` with revision `rev17` | Zero additional reviewer calls; `rev17` | Count in that cell |
| C · Exposure differs from assignment | Same plan and pass totals | One reviewer call | Do not treat as observed no-review effect |
| S · Revision differs | Same plan and pass totals | Zero calls, but input was `rev16` | Does not meet the held-input comparison |

**Design invariant:** the four observed `(effective model, effective review)` conditions for each task share the held input revision and independent scoring rule, connected by attempt identity. If a receipt is missing, effective treatment is unknown. An intention-to-treat analysis may answer a different question about the effect of assignment policy, but it is not a measurement of removing a reviewer call. Do not cherry-pick compliant observations after seeing outcomes. Disclose protocol failures and rerun under matched conditions or withhold the estimate.

FIGURE-FAILURE-MODE-15-BRANCH

## What changes, and what stays fixed?

`python3 probe.py` assigns the same 20 hypothetical task IDs to each of the four cells. Result records and effective-condition receipts are fixed fixture inputs. **The script validates pairing, reviewer invocation, and revision before estimating any arithmetic contrast.** It does not call models.

[Synthetic experiment code: `probe.py`](/docs/ai-agent-failure-modes/15/probe.py)

| Case | Input to the estimator | Decision for the same `15/20 → 17/20` headline |
|---|---|---|
| A | Valid pairs and exposure | **−20 pp** difference between review effects |
| B | Valid pairs and exposure; a different fixed outcome pattern | **0 pp** difference between review effects |
| C | Same pass/fail as A, but `t07/new/off` called the reviewer | Withhold: `review-arm-mismatch` |
| S | Same pass/fail as A, but one run used an older SPEC | Withhold: `revision-mismatch` |

**Four of four synthetic cases** yielded the expected contrast or rejection. Run `python3 probe.py --case C` to see that keeping the score fixed does not make the estimate valid. In an actual evaluation, test preserved-requirement omissions, out-of-scope suggestions, clean edits, and unfamiliar holdouts. Keep real approvals, tool access, independent acceptance and retry bounds fixed. Treat critical regressions as first-class outcomes before comparing cost. The fixture measures neither product performance nor statistical uncertainty.

## Where does the published evidence stop?

[Tan et al.'s leaderboard audit](https://arxiv.org/html/2612.00693v1) found four recorded pairings for **9 of 17** single-model entries in the Terminal-Bench 2.0 top 20 and **8 of 13** in SWE-bench Verified. No entry had all four submissions within 30 days with matching versions for each harness. Those counts show scarcity of comparable runs. They do not show that interactions are absent or that any particular rank is wrong.

[Anthropic’s Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/) reports that repeated order lookup after refund or escalation increased Opus 5.5's average cost about **23% per ticket across 44 toy support tickets**, without improving performance in that test. That isolates a cost in one model and workload; it does not estimate a cross-model interaction. [Fan et al.](https://arxiv.org/abs/2609.20804) evaluate components across **four models and 176 matched settings**. Borrow the matched comparison, not a universal verdict about SPEC reviewers.

The public studies' units differ: leaderboard submissions, tickets for one model, and matched settings. Count bad or missing condition receipts in the SPEC trial separately from missed requirements. They answer different questions: whether a causal comparison is possible, and how well each valid condition performed.

## Apply it in Claude Code and Codex: re-evaluate review within each model

### Claude Code: verify execution, not just cell labels

Use the same snapshot, prompt and permissions. Record actual model selection and the optional reviewer invocation, and confirm that approvals and independent verification remain on in both conditions. A manually invoked [Skill](https://code.claude.com/docs/en/skills) can define one control. The [CLI reference](https://code.claude.com/docs/en/cli-reference) documents print-mode streaming; count observed calls only where the surface exposes them. Start by checking the intentionally contaminated fixture.

```sh
python3 probe.py --case C > expected-C.json
PROMPT='Run python3 probe.py --case C. Explain whether the raw diagonal supports an interaction and name the eligibility verdict. Do not edit files.'
claude -p --verbose --output-format stream-json "$PROMPT" > claude-C.jsonl
```

### Codex: pair execution with external scoring in all four cells

Check whether [AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md) imposes another reviewer. Change only that optional action in the experimental instructions or [Skill](https://learn.chatgpt.com/docs/build-skills); never relax approval or verification. Use the [non-interactive trace](https://learn.chatgpt.com/docs/non-interactive-mode) to record observable calls, and join scoring from a separate evaluator by attempt ID.

```sh
codex exec --json "$PROMPT" > codex-C.jsonl
```

**Pass evidence:** report `review-arm-mismatch` for C despite unchanged aggregate scores and `revision-mismatch` for S. A and B remain eligible synthetic contrasts with different directions or magnitudes. When two actual model versions are unavailable in a client, or review occurrence cannot be established, do not assert a within-client interaction. For a real evaluation, repeat paired tasks and assess uncertainty against a prespecified quality margin and critical-regression rule. The client commands are a proposed procedure; only the fixture was run.

FIGURE-FAILURE-MODE-15-DECISION

## Should the old review stay?

First reproduce the omission that justified it. If the newer model meets the same quality bar without the reviewer at lower cost, reduce the default calls **for that tested model and task group**. The original 75% versus 85% comparison cannot justify that decision by itself.

Filling a spreadsheet's four cells does not establish that those four conditions were executed. Verify the receipts before using the scores.
