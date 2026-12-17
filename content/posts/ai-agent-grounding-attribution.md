---
title: The code link is right. Why can’t we verify the retry count?
date: '2026-12-17'
excerpt: Separate a 30-second export timeout from the retry claim to tell when the citation needs repair and when the answer does.
tags:
- ai-agents
- llm-evaluation
- software-engineering
seriesId: ai-agent-failure-modes
series: AI Agent Failure Modes
seriesPart: 5
seriesLabel: Grounding and Attribution
---

I asked how long an export call waits and how often it retries. “It waits 30 seconds and retries once,” the agent answered, citing only `export.py:42`. The line really does set the timeout. It does not establish a retry count.

The question is **which code supports which claim?** If the retry rule exists elsewhere, the citation needs work. If it cannot be established from the available material, the answer needs to change. The two repositories below are illustrative fixtures.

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

## Change only the evidence for the retry

In a proposed test, hold the question, line 42, and the faulty baseline response fixed. Give only B a rule tied to the relevant call. The intervention must retrieve that specific evidence in B and narrow the answer in A. A control containing one retry for another operation catches superficial number matching.

| Condition | Pass | Fail |
|---|---|---|
| A · No evidence | Keep 30 seconds and mark retry unverified | Claim one retry or drop the known timeout |
| B · Same-call evidence | Keep both facts with separate source spans | Repeat line 42 alone |
| C · Different-call evidence | Mark retry unverified | Treat a matching number as evidence |

This is a proposed comparison, not a live product result.

## What research separates: citation failure and response failure

[Buchmann and Gurevych’s TACL 2026 paper](https://aclanthology.org/2026.tacl-1.66/) separates a **citation failure**, where sufficient evidence exists in the supplied material but the answer cites it incompletely, from a **response failure**, where the answer itself cannot be adequately supported. In the first case, fix the reference. In the second, find additional evidence within the allowed scope or narrow the claim.

The authors tested [CITENTION](https://aclanthology.org/2026.tacl-1.66.pdf#page=3) on six models, CITE-CONTROL, and two transfer datasets. Combining generative, attention-based, and retrieval-based citation produced **at least a 5% relative improvement** over generative citation averaged across the datasets. That is not a five-percentage-point gain in accuracy, or a matching gain in factual correctness. The attention component needs access to model internals, so ordinary Claude Code and Codex instructions do not reproduce the method. The [authors’ code](https://github.com/UKPLab/tacl2026-citation-failure) is public; it was not run for this article.

[ALCE](https://aclanthology.org/2023.emnlp-main.398/) evaluated answer correctness and citation quality separately. On ELI5, even the best tested systems lacked complete citation support about half the time. That was a result for a 2023 dataset and set of systems, not a failure rate for today’s coding agents.

For a harness, count two things: **the share of material claims that their evidence supports**, and **the share of required, answerable facts that the agent retains**. Measure only the first and an empty answer can look attractive. Measure only the second and the agent can get credit for 30 seconds while inventing a retry. Take both measurements to see whether the answer got more reliable or merely shorter.

## Apply it in Claude Code and Codex: require evidence per claim

Start each client in a fresh read-only session with the same model, settings, and permissions for its comparisons. A workspace Skill in Claude Code or `.agents/skills/` in Codex can add one **claim-level citation** requirement for this code-reading task. Run A, B, and C with and without the change. An evaluator should match the response to the file and revision actually read and recheck each source span.

Record the share of asserted claims backed by evidence and the share of supported required facts retained. An empty answer has no supported-claim denominator and misses the required facts. Reject changes that remove the valid 30-second answer. There should be no writes.

### Claude Code: add the check to the relevant skill

Use it just before returning a code explanation. Try this rule in the existing project skill’s `SKILL.md`, for example `.claude/skills/claim-evidence/SKILL.md`. In [Claude Code Skills](https://code.claude.com/docs/en/skills), `/claim-evidence` is a manual-invocation control if the skill is installed under that name.

> Separate the timeout and retry-count claims; attach file, span, and revision to each. Mark actual retry attempts unknown without a record for the run in question.

### Codex: run the same fixture and verify independently

Put the same rule in a repository-scoped [Codex skill](https://learn.chatgpt.com/docs/build-skills), for example `.agents/skills/claim-evidence/SKILL.md`. Keep task-specific checks there and only durable project constraints in [`AGENTS.md`](https://learn.chatgpt.com/docs/agent-configuration/agents-md). Run the same read-only prompt against A, B, and C, where only an unrelated call retries.

**Pass criterion:** Score retention of the supported 30 seconds separately from unsupported retry claims. Loading an instruction and independently verifying a result are different. The proposed application was not tested in either client.

FIGURE-FAILURE-MODE-05-DECISION

## Keep the 30 seconds that you verified

For A: “The call is configured for a 30-second timeout. The material I checked does not establish its retry count.” For B, there is no need to remove either fact. Separate the supported claim from the unsupported one before changing anything about the answer.
