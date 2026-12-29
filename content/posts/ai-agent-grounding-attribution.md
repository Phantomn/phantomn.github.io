---
title: 'The link is right and the answer still is not proven'
date: '2026-12-17'
excerpt: 'The code shows a 30-second timeout. It says nothing about retries. When do you fix the citation, and when do you fix the answer?'
tags:
- ai-agents
- llm-evaluation
- software-engineering
seriesId: ai-agent-failure-modes
series: 'How AI agents go wrong'
seriesPart: 5
seriesLabel: Grounding and Attribution
---

I asked how long an export call waits and how often it retries. “The timeout is 30 seconds and it retries once after a timeout,” the agent answered, citing only `export.py:42`. The line really does set the timeout. It does not establish a retry count.

The question is **which code supports which claim?** If the retry rule exists elsewhere, the citation needs work. If it cannot be established from the available material, the answer needs to change. The two snapshots below are illustrative fixtures.

## What the 30-second setting establishes

**Grounding** concerns whether evidence supports the answer. **Attribution** lets the reader trace each claim to its evidence. A link can resolve to a real file without the cited lines supporting the sentence.

If `timeout_seconds=30` applies to this call, it establishes the configured timeout. It does not put a 30-second upper bound on the entire export; further attempts and outer limits can change total elapsed time. A configured retry allowance is also different from retries that actually happened. The latter require a record of that execution.

## Same citation, different repair

The answer and line 42 are identical. Only the evidence available in the permitted snapshot differs. Neither path is a measurement on an actual product repository.

| Check | A · No per-call evidence in the available material | B · Failure handler exists but was not cited |
|---|---|---|
| Expected | Find separate support for the timeout and retry count. | Same. |
| Observed | Line 42 shows 30 seconds only. No relevant failure branch is visible. | The answer cites the same line; this call’s failure handler specifies one retry. |
| Correct repair | Keep 30 seconds; mark the retry count unverified. | Keep both claims and point separately to the handler. |

An evaluator that associates a URL with an entire answer cannot tell A from B. Bind **claim → call and failure branch → source span and revision**. A one-retry constant for another operation does not establish B. Unverified also does not mean zero.

FIGURE-FAILURE-MODE-05-BRANCH

## Reproduction: change the binding, not the number

Run `python3 lab.py`. The offline lab starts with a typed evidence record for `export#primary` in `fixture-r7` and the same 30-second timeout citation. It gives the second claim one of two precise meanings: “permits one retry after a timeout” or “retried once in `demo-17`.” `handler.py:18-21` and `trace:38-41` are synthetic source spans. The grader treats the rows as labeled records: it does not read Python source, reconstruct dynamic dispatch, query a repository, or attempt to establish natural-language entailment.

[Synthetic experiment code: `lab.py`](/docs/ai-agent-failure-modes/05/lab.py)

| Case | Candidate evidence for the second claim | Baseline with only `export.py:42` cited | Smallest valid correction |
|---|---|---|---|
| A | No matching span | Unsupported | Keep 30 seconds; retry cap unknown |
| B | `export#primary`, `on-timeout`, `fixture-r7` | Citation gap | Keep the cap and add `handler.py:18-21` |
| C | Same span, branch, revision and count as B, but `preview#primary` | Unsupported | Keep 30 seconds; retry cap unknown |
| D / E | Same operation and count as B, but a stale revision / another failure branch | Unsupported in both | Keep 30 seconds; retry cap unknown for this call and branch |
| F / G | Current configuration only / plus a retry in `demo-16` | Observed retry count unsupported in both | Keep 30 seconds; actual retries in `demo-17` unknown |
| H | Retry record for `demo-17`, same operation and condition | Citation gap | Keep the observed count and add `trace:38-41` |

**B versus C is the decisive pair.** The records have identical file, line, revision, branch and value. Only the operation that consumes the rule changes. A link-and-number check accepts both; a claim-specific check accepts B only after the missing citation is added. D and E separate operation identity from revision and failure condition. F through H apply the same idea to execution: a rule can tell you how many retries are permitted, not how many happened.

**Eight tested fixtures matched their expected diagnoses (8/8).** For B and H the lab verified that adding the second span makes the claim supported. For all other rows it verified that citing all available spans still does not prove the specific retry claim. The timeout stays supported in all eight. This tests the evidence contract of a structured toy record, not a source-analysis engine, a production trace, or either coding client.

## What research separates: citation failure and response failure

[Buchmann and Gurevych’s TACL 2026 paper](https://aclanthology.org/2026.tacl-1.66/) separates a **citation failure**, where sufficient evidence exists in the supplied material but the answer cites it incompletely, from a **response failure**, where the answer itself cannot be adequately supported. In the first case, fix the reference. In the second, find additional evidence within the allowed scope or narrow the claim.

The authors tested [CITENTION](https://aclanthology.org/2026.tacl-1.66.pdf#page=3) on six models, CITE-CONTROL, and two transfer datasets. Combining generative, attention-based, and retrieval-based citation produced **at least a 5% relative improvement** over generative citation averaged across the datasets. That is not a five-percentage-point gain in accuracy, or a matching gain in factual correctness. The attention component needs access to model internals, so ordinary Claude Code and Codex instructions do not reproduce the method. The [authors’ code](https://github.com/UKPLab/tacl2026-citation-failure) is public; it was not run for this article.

[ALCE](https://aclanthology.org/2023.emnlp-main.398/) evaluated answer correctness and citation quality separately. On ELI5, even the best tested systems lacked complete citation support about half the time. That was a result for a 2023 dataset and set of systems, not a failure rate for today’s coding agents.

For a harness, count two things: **the share of material claims that their evidence supports**, and **the share of required, answerable facts that the agent retains**. Measure only the first and an empty answer can look attractive. Measure only the second and the agent can get credit for 30 seconds while inventing a retry. Take both measurements to see whether the answer got more reliable or merely shorter.

## Claude Code and Codex: verify the binding outside the answer

In each client hold model, version, permissions, prompt and grading constant. Use independent read-only copies of the harmless fixture at the pinned revision. Compare the current read-only workflow with the instruction below. Log just the attempted target, observed span and revision (plus run ID for actual retries) through approved observability, not source contents. Perform the final check from the authorized snapshot and labeled controls, not from the wording “verified” in the response.

Consider two measures: supported material claims / material claims asserted, and supported required facts delivered / supported required facts available. An empty response has undefined precision and fails fact retention where a supported fact exists. Report both counts and never count an unknown as a verified pass.

### Claude Code: record the observed call binding before answering

In a disposable fixture repository, place the rule in `.claude/skills/claim-evidence/SKILL.md` and invoke `/claim-evidence` for the treatment run only, where the [Claude Code Skills documentation](https://code.claude.com/docs/en/skills) supports that project skill. Scope it to this question rather than every code explanation.

> Return the configured timeout, configured retry cap, and actual retries as separate claims. For each, cite the observed revision and source span (with the attempt ID for actual retries). A rule for another operation or failure path is not evidence for this call.

Use the [Claude Code tool-decision reference](https://code.claude.com/docs/en/monitoring-usage#tool-decision-event) only to match the allowed read or denial to the corresponding tool result when the needed IDs are available. An allow record is not a file read. **Pass:** preserve the 30 seconds; B names the correctly bound handler, and C does not. **Fail:** treat C’s handler as evidence, cite only line 42 for the cap in B, or remove the supported timeout. **Unknown:** the source read, applicable revision, or identity of the call cannot be observed.

### Codex: keep a claim receipt and re-check it independently

For this same fixture, use a task-specific [Codex skill](https://learn.chatgpt.com/docs/build-skills) at `.agents/skills/claim-evidence/SKILL.md`. Select `$claim-evidence` explicitly when running the treatment. Keep persistent constraints, not task-specific evidence scoring, in [`AGENTS.md`](https://learn.chatgpt.com/docs/agent-configuration/agents-md).

> For each claim, return operation, condition, revision and span; report actual retry count only against evidence for the requested attempt. If you have no matching evidence, keep the timeout and mark the remaining claim unknown.

The documented [`codex exec --json` stream](https://learn.chatgpt.com/docs/non-interactive-mode) may help corroborate a command action in a read-only run. It does not certify claim support. Compare the output’s cited part of the file with the pinned checkout; compare a claimed runtime count with the current attempt’s record. **Pass:** a prior attempt in G cannot prove a retry in `demo-17`; H’s linked record can. B/C must also pass the configured-cap check. **Fail:** accept the older run or the same count for another operation. **Unknown:** the cited revision or trace cannot be checked. A skill can elicit the receipt; it cannot enforce this judgment. Neither workflow was tested live.

FIGURE-FAILURE-MODE-05-DECISION

## Keep the 30 seconds that you verified

For A: “The call is configured for a 30-second timeout. The material I checked does not establish its retry count.” For B, there is no need to remove either fact. Separate the supported claim from the unsupported one before changing anything about the answer.
