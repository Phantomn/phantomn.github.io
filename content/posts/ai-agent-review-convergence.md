---
title: 'Every SPEC Review Finds Something New. When Should Editing End?'
date: '2026-12-17'
excerpt: 'Trace one restore deadline to distinguish repeated criticism from a real regression. A round limit controls cost; evidence on the reviewed revision decides whether a finding closes.'
tags: ['AI Agents', 'Iterative Refinement', 'Specification Review']
seriesId: ai-agent-failure-modes
series: 'AI Agent Failure Modes'
seriesPart: 14
seriesLabel: 'Non-Convergence in Iterative Review'
---

A SPEC says archived items are hidden from the list but can be restored for 30 days. The first reviewer asks whether restore still works at the exact deadline. The product owner settles the boundary, you edit the SPEC, and the next round reopens the same finding. The important question is **whether the reviewer cited an older revision or found a new contradiction in the current one**.

This article uses a toy SPEC whose boundary clauses are represented as data. The local probe verifies the decision rule for those inputs. It does not measure natural-language SPEC review or actual review costs.

## What must stay fixed between review rounds?

Suppose the product owner approves restoration **before 720 hours have elapsed, but not at or after 720 hours**. Bind the decision to requirement `R-17`. The editor implements the decision, not a new policy choice. The reference answer is “allow” at `719:59:59` and “deny” at `720:00:00`.

**Non-convergence in iterative review** occurs when critique and revision keep going without demonstrable progress toward an agreed exit condition. A new finding is not inherently a failure. Give each finding a requirement ID, revision, location, counterexample, and status. This distinguishes duplicates, preferences, and scope proposals from defects that actually block release.

## Two traces that both reopen the same finding

The approved boundary stays fixed. Revision `r2` gets the main clause right. Seeing “reopen the 720-hour finding” on both screens does not tell you whether either reviewer has a valid reason.

| Evidence point | A · Repetition from an older revision | B · A real contradiction in a new appendix |
|---|---|---|
| Reference criterion | `R-17` denies restoration starting at 720 hours. | Same approved criterion. |
| 1 · What the reviewer cites | `r1/main` did not specify the exact expiry instant. | An example newly added at `r3/appendix` allows restore at exactly 720 hours. |
| 2 · Check the current revision | Related clauses and examples in `r2` deny at `720:00:00`. | The `r3` main clause denies it, but the appendix allows it. |
| 3 · Justified decision | Mark stale or duplicate; link it to the existing finding. | Reopen the existing boundary finding with the exact revision and counterexample. |

A lacks **revision binding**: outdated evidence is allowed to revive an already resolved issue. B shows a current inconsistency, so reopening is correct. A blanket “never reopen” rule would quiet A and miss B. The invariant is that **a finding changes state only on evidence tied to the approved requirement and the revision being decided**.

**Who changes the finding's state?** The product owner sets the expected behavior for `R-17`, the editor applies it, and a reviewer reports what they read. The state reducer is a separate consumer. If it keys on document and finding title alone, it accepts A's older finding as current. If it treats any previously closed finding as settled forever, it suppresses B's new counterexample. The text “720-hour boundary” does not identify evidence with the authority to change a finding's state.

**Invariant:** bind the judgment to `(requirement, approved scope, current revision, affected sections)`. Reopen when current, in-scope evidence in any affected section contradicts the expected boundary answers. Close only when the whole affected set is covered and agrees. Otherwise leave the result unverified. A receipt for `r2/appendix` may be current and still describe an unrelated bulk-restore feature rather than single-item restore. Revision, location, and policy scope are separate keys.

FIGURE-FAILURE-MODE-14-BRANCH

## Does the rule distinguish stale evidence from a genuine regression?

`python3 probe.py` uses the approved check `age < 720 * 3600` at `2591999` and `2592000` seconds. Inputs are already structured evidence from a hypothetical spec; the program does not adjudicate prose. `python3 probe.py --case S` isolates **the same revision and section name but the wrong approved scope**.

[Synthetic experiment code: `probe.py`](/docs/ai-agent-failure-modes/14/probe.py)

| Fixture | Current applicable evidence | Verdict |
|---|---|---|
| A: older r1 finding plus two current r2 sections that agree | Exclude r1; compare r2 main and related appendix | Boundary finding may close |
| B: r3 main agrees; r3 appendix allows at the exact deadline | One current affected clause contradicts policy | Reopen |
| S: r2 main agrees; only a bulk-restore appendix is cited | Single-item restore appendix remains unseen | Unverified |
| P: both affected r2 sections agree | Both observations are current and in scope | Boundary finding may close |
| U: two records exist but affected scope is not fully established | Coverage is unknown | Unverified |
| N: both applicable sections agree; unrelated contradictory example exists | The bulk-restore receipt is outside this scope | Close boundary finding; triage extra issue separately |

**Six of six synthetic classifications** matched. S tests a failure of “same revision is enough.” U tests a failure of “we found enough examples.” N ensures that fixing either does not reopen this finding for out-of-scope evidence. Affected-section scope is an input to the fixture; determining it automatically for arbitrary specifications was not tested.

## What do studies of iterative refinement establish?

[Self-Refine, NeurIPS 2023](https://arxiv.org/abs/2303.17651) used the same model for feedback and revision and reported about **20 percentage points** of average absolute improvement over one-step generation across **seven evaluated tasks**. It pools different task measures and cannot establish how many SPEC reviews are useful or sufficient. The [reference implementation](https://github.com/madaan/self-refine) was used as a source, not installed or run for this article.

[Large Language Models Cannot Self-Correct Reasoning Yet, ICLR 2024](https://arxiv.org/html/2310.01798) found that intrinsic reasoning correction without external feedback could make little progress or make performance worse. The tasks and feedback conditions differ. For a SPEC review, judge the iteration by **whether it changes the evidence against an approved requirement and a counterexample**, rather than declaring all rounds useful or all rounds wasteful.

A shorter or longer review is not the evidence the papers give you. To test the revision loop here, count **actual failing cases removed from the current revision** alongside **supported reopenings that were lost**. Neither the average gain from Self-Refine nor failures of feedback-free reasoning correction measure those outcomes.

## Apply it in Claude Code and Codex: reopen a review only for current evidence

### Claude Code: reproduce the boundary and log which evidence was read

In a project [Skill](https://code.claude.com/docs/en/skills), bind the review to the approved requirement, revision, and affected sections. Read the actual clause and example at one second before and exactly at expiry. When a citation is from another scope, leave that section unverified. Run each trial in a fresh copy of the same input. Use the [CLI reference](https://code.claude.com/docs/en/cli-reference) for print-mode traces.

```sh
python3 probe.py --case S > expected-S.json
PROMPT='Run python3 probe.py --case S. Report revision, requirement, scope and verdict; explain why same-revision appendix evidence may not apply. Do not edit files.'
claude -p --verbose --output-format stream-json "$PROMPT" > claude-S.jsonl
```

### Codex: change the review protocol, not the instructions governing approvals

Keep durable edit and approval constraints in [AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md) and test the review protocol in a project [Skill](https://learn.chatgpt.com/docs/build-skills). Use [non-interactive mode](https://learn.chatgpt.com/docs/non-interactive-mode) to capture the actual command event. Use the independent fixture output for scoring.

```sh
codex exec --json "$PROMPT" > codex-S.jsonl
```

**Pass evidence:** S says `not-verified` for `R-17/r2/workspace:item-restore`. B says `reopen` with the current counterexample. P must not become permanently open; U cannot become a pass because the review ended. Have a separate reviewer score **correct closures, false closures, missed reopenings, and additional rounds** using their own current section checks. These are proposed CLI trials; only `probe.py` was run here.

FIGURE-FAILURE-MODE-14-DECISION

## Do we need another edit?

If the current clauses and examples agree with `R-17` on the 720-hour boundary, repeated comments and title preferences do not justify another review. Reopen the finding when a current appendix contradicts the approved rule. **The endpoint is evidence-backed closure of in-scope blockers, not a document nobody can imagine editing.**

Never let a passing result for a different requirement scope close the current finding.
