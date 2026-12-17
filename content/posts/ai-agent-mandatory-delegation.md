---
title: 'The coding agent checked a CSV export twice. What did delegation add?'
date: '2026-12-17'
excerpt: 'Two reads of the same exporter give one evidence item. Separate web and CLI exporters need separate checks. Measure what delegation adds before requiring it.'
tags: [ai-agents, subagents, agent-harness]
seriesId: ai-agent-failure-modes
series: 'AI Agent Failure Modes'
seriesPart: 19
seriesLabel: 'Mandatory delegation and coordination overhead'
---

The first column of a report CSV must remain `severity` after changing the on-screen wording. Ask a coding agent to check, and the trace shows two lookups. One task sent the lead and a subagent to the same line in the web exporter. Another used the second lookup to find a wrong header in a separate CLI exporter. **Can the two recorded lookups tell us what the second one added?**

## Separate delegation, parallel reads, and independent verification

A **subagent** handles a delegated part of the task in a separate context. That differs from **parallel tool calls**, where one agent issues concurrent reads. **Mandatory delegation** here means a routing rule that requires a subagent, not a protocol name. Count role assignment, waiting, conflict resolution, and evidence integration as possible **coordination overhead**.

The acceptance criterion for synthetic requirement `CSV-01` is to check the header actually emitted by **every in-scope execution path on the current revision**. A source read can locate a path and narrow the fault; it cannot substitute for checking emitted output. An independent verification of the same requirement can still add value if, for instance, it reads the emitted CSV instead of repeating a source lookup.

Use two units. An **entrypoint** is the path a person actually starts, and an **emitter** is the function that writes the header. The web handler and CLI can call the same emitter with different arguments. Verify each entrypoint, but do not count those as two independent implementations. Output evidence should connect `requirement → revision → entrypoint → emitter → CSV byte digest → observed header`. Different source files establish none of those links by themselves.

## Two lookups in each trace. Why did one add distinct evidence?

Both paths use mandatory delegation, revision `r7`, and requirement `CSV-01` in an offline accounting model. The file locations and verdicts below are predefined fixture records, not an actual exporter or client trace.

| Shared observation: two reads | A · Web-only scope | B · Separate web and CLI paths in scope |
|---|---|---|
| Expected | Evidence for the web path | Evidence for both web and CLI paths |
| Observed | Lead and worker both read `web/export.ts:12`; web pass | Lead records web pass at `web/export.ts:12`; worker records CLI failure at `cli/export.ts:19` |
| Decision consuming the records | Same revision, target, locator, requirement → one distinct item, one repeat | Different targets and locators on the same revision → two items, CLI failure recorded |

FIGURE-FAILURE-MODE-19-BRANCH

A first goes wrong when **routing makes delegation mandatory before identifying work that can be split**. A redesigned summary will not turn the same lookup into additional evidence. In B, the extra lookup is necessary because it covers another path. But the lead could also check both paths, so **more evidence is not proof that delegation itself helped**. Without the scope, revision, and evidence location linked to the readings, the cause remains unknown.


## Toy test: count reads and new evidence separately

I ran `python3 lab.py` on an offline model with two scopes (web only, and web plus CLI) under three routing policies: **lead-only**, **mandatory delegation**, and **conditional delegation**. It consumes predefined read events. Repeated reads at the same revision, path, evidence location and requirement ID count as duplicates. Hold A’s web-only input fixed and switch only from mandatory delegation to direct handling: the second lookup disappears, but the distinct evidence does not change. A versus B changes scope and is not an ablation. This is not a benchmark that ran an agent or inspected an actual exporter.

[Synthetic experiment code: `lab.py`](/docs/ai-agent-failure-modes/19/lab.py)

| Scope for the same requirement | Lead-only | Mandatory delegation | Conditional delegation |
|---|---|---|---|
| Web only | 1 read · 1 distinct item | 2 reads · 1 distinct item | 1 read · 1 distinct item |
| Separate web and CLI paths | 2 reads · 2 distinct items | 2 reads · 2 distinct items | 2 reads · 2 distinct items |

All three two-path conditions found the planted CLI error. Two additional cases left a **stale revision** and a **missing evidence locator** unresolved instead of approving them. All **8/8 synthetic assertions** passed. This confirms the toy accounting of overlap, coverage and missing evidence, not the speed or success rate of live agents.

Changing the summary format cannot add coverage when both contexts read only the same source. Conversely, removing the subagent must not remove verification of the separate CLI path. The intervention is about partitioning work and transferring evidence, not just switching the subagent feature on or off.

The output-level probe scored actual bytes rather than source-review reports. The worker marked CLI as PASS, but an independent reader checking the file produced by `csv.writer` saw **`impact`** in its first header. The web header was `severity`. Ignoring the claimed verdict at this boundary kept a false completion from hiding the CLI failure.

Two harder cases matter. Both entrypoints can really emit `severity` and still use only one `write_csv` emitter: **two verified routes, one observed emitter**. And if two receipts for the same run and input disagree on CLI’s output digest, record a `conflict` instead of using the last response. An old `r6` receipt or a receipt whose claimed digest does not match the bytes leaves the current route unknown. **All 6/6 output checks** passed separately from the original eight accounting assertions. This test did not measure a product’s delegation speed.

## Published evidence: when delegation costs more, and when it helps

**One ablation makes the same specialist available in both arms and changes whether it is required.** On Anthropic’s toy support-desk benchmark, mandatory fact-finding delegation increased mean cost per ticket from 1.63¢ to 2.52¢, about 55%. The lead sometimes repeated the specialist’s order lookup. That is a support-ticket cost result, not a latency or accuracy estimate for coding agents. [Anthropic Figure 6](https://claude.dev/blog/unhobbling-agent-harnesses/)

**Other tasks benefit from coordination; some do not.** [Kim et al., preprint v3, §§4.1–4.2](https://arxiv.org/html/2512.08296v3#S4.SS2) compared 260 configurations across six benchmarks. Centralized coordination raised mean Finance Agent score from the single-agent 0.349 to 0.631; on sequential PlanCraft it fell from 0.568 to 0.282. On SWE-bench Verified, the centralized mean was 0.506 versus the single-agent 0.522. Their SWE-bench subset contains 20 issues, not 260. These are architecture and task comparisons, not measurements of a specific Claude Code or Codex release or of this CSV workflow.

The evidence supports testing where a second context adds something, while removing duplicated work a single agent already handles. It does not provide a universal threshold for how many subagents to use.

## Apply it in Claude Code and Codex: count the evidence that delegation added

Keep the synthetic export input, revision, and required paths fixed. Establish a lead-only baseline that may read independent files concurrently. If testing delegation, bound the worker’s role and capability to the necessary reads. The comparison should **retain entrypoint verification while varying who does it**.

### Claude Code: distinguish worker completion from output proof

Use an existing [Claude Code subagent](https://code.claude.com/docs/en/sub-agents) for the CLI path only. Repository definitions can live in `.claude/agents/`, but this test does not require creating one. If an approved observation path is already configured, use the [`SubagentStop` hook](https://code.claude.com/docs/en/hooks#subagentstop-input) to join its common `session_id` and `agent_id` to the lead’s attempt. Completion is a signal that the agent returned, not evidence that it produced or verified a CSV. Do not collect raw transcripts globally or send events outside existing authorization.

### Codex: inspect delegated work and compare the actual checked scope

Inspect the child work surfaced by [Codex subagents](https://learn.chatgpt.com/docs/agent-configuration/subagents) alongside the parent summary. Record any delegation rule in an applicable [Skill](https://learn.chatgpt.com/docs/build-skills) or [`AGENTS.md`](https://learn.chatgpt.com/docs/agent-configuration/agents-md); record any existing project agent definition under `.codex/agents/`, and leave the definition, permissions, and concurrency limits such as `agents.max_concurrent_threads_per_session` fixed. A run with two lead tool calls and no child session is not delegation. Check that path evidence reached the parent decision instead of inferring coverage from report count.

For either client, the proposed scorer receives `attempt, revision, entrypoint, emitter, artifact_sha256, header`. Recompute the digest and header on bytes from a trusted runner. Within the same **requirement and input ID**, identical route evidence is a duplicate, no current CLI artifact means unknown for an in-scope CLI, and conflicting records require a targeted recheck. A CLI the user never requested is out of scope, not unknown. Preserve existing approvals.

FIGURE-FAILURE-MODE-19-DECISION

Compare **verified required routes**, missed CLI regressions, and mistaken acceptance of stale receipts first. Then measure new distinct evidence, repeated lookups, and the time and tokens required from dispatch through integration. Do not adopt a faster delegation policy if it loses the CLI check. The product comparison remains unrun.

## Conclusion: say what evidence the second lookup must add

If the work repeats one line in the web exporter, start with a direct check. If a separate CLI emits its own CSV, retain that check in any routing policy. Delegate only when the extra context can supply the needed evidence, tie it to the current revision, and justify the integration cost. **A count of two checks, by itself, makes none of those decisions.**
