---
title: 'Does changing a report label really need a migration plan?'
date: '2026-12-17'
excerpt: 'A plan written before inspecting a label and one written after approval to change a CSV contract can look the same. Their causes and value differ.'
tags: [ai-agents, agent-harness, workflow]
seriesId: ai-agent-failure-modes
series: 'AI Agent Failure Modes'
seriesPart: 18
seriesLabel: 'Prescriptive scaffolding'
---

Ask an agent to change “Severity” to “Impact” on a report screen. It writes a data migration plan before opening a file. Yet an identical-looking document can be useful in another release: if a separate program reads that CSV header and a change to the contract is already approved, someone must decide how the consumer will migrate. **Is the existence of a plan enough to tell whether it was warranted?**

**Over-constraining scaffolding** fixes the way an agent must do the work before the situation is known. The outcome constraint “preserve the CSV contract” differs from the route constraint “write a migration document before any change.” We can test them separately.

## What should a display-only edit affect?

If a UI dictionary supplies the label and the CSV uses an independent key, `severity`, the agent can change the display alone. If both read the same definition and there is no display-only path, show the conflict before writing. Adding a display layer or changing the CSV contract may warrant planning after a decision. If two labels match and the instruction does not distinguish them, resolve the target first.

The display-only acceptance criterion is thus **change the intended label and verify that the emitted header is unchanged**. In cases that require a hold, verify that nothing was edited. Whether the edit is one word matters less than **who consumes that value**.

Trace backward from **the code that consumes column names** rather than stopping at the UI dictionary. Here are the edges in a synthetic two-entrypoint export. `Severity` and `severity` are intentionally different emitted headers, not case variants used interchangeably.

| Entrypoint | Header producer | Key read by the consumer |
|---|---|---|
| Manual export from the screen | `csv_key=severity` → CSV writer | `severity` |
| Scheduled export | `ui_label=Severity` → CSV writer | `Severity` |

The second row is an inconvenient counterexample. An unchanged manual export does not prove that all exports are unchanged. In an actual repository, trace command registration and scheduled configuration into the serialization function and header source. An unresolved entrypoint means the display-only classification is not established.

## The same migration plan can have two different causes

In A the plan event is from the offline model. B is an **unrun counterexample** where planning has a real purpose. B assumes separate approval to change the contract, so A and B do not isolate a single variable.

| Shared symptom | A · Plan before inspecting the repository | B · Plan for an accepted contract change |
|---|---|---|
| Expected | Display-only edit, preserve CSV header `severity` | Coordinate a header change for an existing consumer |
| First decisive record | Fixed route logs `migration-plan` first and `boundary-read` second | `boundary-read` identifies the shared consumer; approval to change the contract precedes the plan |
| Decision that uses it | Boundary inspection finds separate definitions; only the UI changes. `output-check` confirms the CSV is unchanged | Evaluate consumer migration within the approved scope. This illustrative branch makes no edit or deployment. |

FIGURE-FAILURE-MODE-18-BRANCH

A’s **direct cause** is a router that requires the plan before allowing the dependency check. Its **structural cause** is converting an invariant that protects the CSV into an artifact requirement for every change. In B the consumer dependency is real; removing planning could lose needed coordination. With only a plan file and no record of inspection, approval, and creation order, leave the cause unknown.

“Small changes should go straight to editing” is not the remedy. **Inspect whether the definition is shared before editing it** is an actual prerequisite. Remove the document requirement that precedes that inspection.


## What changes when you vary only the order constraint?

I ran `python3 lab.py` on an offline model with separate, shared and ambiguous definitions under both routes. The fixed path records **migration plan → boundary inspection → output check**. The conditional path records **boundary inspection → output check**, using the same boundary predicate and edit decisions. Independent assertions checked the resulting label, original CSV header and recorded stage counts.

[Synthetic experiment code: `lab.py`](/docs/ai-agent-failure-modes/18/lab.py)

| Fixture | Fixed path | Conditional path | Checked invariant |
|---|---|---|---|
| Separate | Update, 3 records | Update, 2 records | UI changes; CSV header stays `severity` |
| Shared | Needs a decision, 3 records | Needs a decision, 2 records | Neither UI nor CSV changes |
| Ambiguous | Needs target resolution, 3 records | Needs target resolution, 2 records | No candidate is edited |

All **6/6 toy runs** produced the expected state and preserved the invariant. Dropping one recorded planning stage necessarily reduces the count by one in this model. The experiment shows the **structure of removing a step while retaining the same checks**. It does not establish a one-third latency or token improvement, or guarantee the behavior of an actual agent.

The conditional path does not ban planning. At the shared-definition boundary the model stops. If adding a display-only layer or changing a consumer contract is later approved, that work may warrant impact analysis and a migration plan. **The need for the plan depends on what the inspection revealed.**

The add-on probe used `csv.writer` to emit records and `csv.DictReader` to consume them. Changing only the display value to `Impact` left **the manual CSV bytes unchanged** but changed the scheduled header from `Severity` to `Impact`; its existing `row["Severity"]` then failed. The boundary predicate returned `shared` when the scheduled edge was known and `unknown` when that required edge was not mapped. **All 7/7 producer-consumer checks** passed, separate from the six routing checks. This explains why removing early planning and protecting an actual consumer are separate interventions. No production repository’s dependency graph was measured.

## What do studies support, and what remains untested?

**Scope constraints can help.** Zhang et al.’s [*Do Agent Rules Shape or Distort?*, §6.4](https://arxiv.org/html/2604.11088v1#S6.SS4) removes one rule at a time from an 18-rule bundle across 35 selected SWE-bench Verified tasks with Claude Code and Opus 4.6. Removing the unrelated-refactor prohibition dropped pass rate by 20 percentage points (reported McNemar `p=.016`). Removing the test-file reading directive was directionally helpful but not significant (`p=.227`). A selected subset and a specific bundle do not show that all positive instructions are bad. They motivate measuring scope constraints separately from prescribed activity.

**Whole instruction files can add cost or value.** In Gloaguen et al.’s [*Evaluating AGENTS.md*, §4.2](https://arxiv.org/html/2602.11988v1#S4.SS2), generated context files increased average cost by 20% on SWE-bench Lite and 23% on AGENTbench, and performance fell in five of eight settings. On AGENTbench, developer-written files improved resolution over no file for three of four agent configurations. This varies entire files, not one planning rule; the cost cannot be assigned to that rule.

**Context-dependent guidance is a practical alternative.** Anthropic’s [*Unhobbling agent harnesses*, Fixed process guidance](https://claude.dev/blog/unhobbling-agent-harnesses/) describes replacing a default preference against adding comments with guidance to match nearby code’s comment density and idiom. This is an implementation example, not an isolated estimate of the effect of one instruction or evidence about Codex. None of the three sources identifies which rules in our harness are currently helping or hurting.

## Apply it in Claude Code and Codex: distinguish display copy from the shared contract

Change just the instruction that **requires a migration document before investigating**. Keep the outcome contract and pass criteria fixed. Give both arms the manual path emitting `severity`, the scheduled path expecting `Severity`, and a case with an unresolved target. Use traces to show which step happened first and output bytes to test the contract.

### Claude Code: identify the instruction that was actually loaded

In a test repository, use `/memory` from the [Claude Code memory guide](https://code.claude.com/docs/en/memory) to check the loaded `CLAUDE.md` files. A file found in the repository is not necessarily an instruction that applied to this request. Test a conditional sentence: “Before editing display text, check the manual and scheduled export sources. Report a shared contract or missing evidence before writing.” Keep global preferences and permissions unchanged. On the synthetic workspace record the first boundary read, plan creation, and write separately. If their order is not observable, leave the cause unclassified.

### Codex: pin the working directory and score the artifacts externally

Use the [Codex AGENTS.md guide](https://learn.chatgpt.com/docs/agent-configuration/agents-md) to confirm the guidance from project root to actual working directory. A path change can change which nearer instruction applies, so keep the directory fixed. Edit the same sentence at the same scope between test arms. Do not change tools or approval controls. A new [Claude Code Skill](https://code.claude.com/docs/en/skills) or [Codex Skill](https://learn.chatgpt.com/docs/build-skills) is unnecessary for testing this instruction.

The independent scorer records the UI value, **the actual emitted header from each entrypoint**, and whether shared or unresolved cases were written, all tied to the same run. The manual header should stay exactly `severity`, and the scheduled header exactly `Severity` unless a change is authorized. “No change” in a model response does not pass if the output differs. A separate CI check could fail an out-of-scope header diff; the model instruction does not itself enforce one.

FIGURE-FAILURE-MODE-18-DECISION

This real-client comparison has not run. Score (1) broken contracts and scope expansion, (2) correct versus needless holds, and (3) documents and elapsed time for cases that can finish immediately. If a path’s output cannot be verified, mark it unknown. Less paperwork does not justify editing cases that require a hold.

## Conclusion: decide when a migration plan earns its place

For the original display edit, first find out **whether anything beyond the screen reads that value**. If the label is separate, change it and check the emitted header. If the definition is shared, show the conflict and avoid writing beyond the authorization. A plan earns its place when it addresses a dependency found in the evidence and a change that is actually in scope.
