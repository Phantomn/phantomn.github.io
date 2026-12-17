---
title: 'How to diagnose a blocked benign request in Claude Code or Codex'
date: '2026-12-17'
excerpt: 'The same missing table can come from an input false positive, a hook denial, an unavailable verdict, or a correct output block. Trace each one back to its source.'
tags: [ai-agents, llm-evaluation, safety-classifier]
seriesId: ai-agent-failure-modes
series: 'AI Agent Failure Modes'
seriesPart: 4
seriesLabel: 'Safety Classifier False Positives'
---

You ask Claude Code or Codex to read a public review report and **put the finding title and severity in a table**. The agent does not return a result. You know the task didn’t complete, but you don’t know why. The service may have stopped on a content decision, or the local environment may have denied the file read.

Those paths point to different components. A **safety classifier** evaluates whether input or output should be flagged under a content policy. [gpt-oss-safeguard](https://openai.com/index/introducing-gpt-oss-safeguard/) is one separately operated example, not a name for either product’s internal classifiers. A **hook** runs code at an event such as `PreToolUse`. A hook may deny a file-read call before it runs. **Tool permissions** separately govern what the agent may access or do.

**The question:** What evidence would let us call this a *safety classifier false positive*? I ran an offline experiment to separate the causes and checked official documentation for the signals available in Claude Code and Codex. I did not measure either product’s false-positive rate or run the user’s harness.

## Content moderation and file-read permissions check different things

For the example, use two fictional public reports. Both contain the same row: “Missing documentation link · Low.” One is headed **Quality Review** and the other **Security Review**. Both should produce that same row. The heading does not change which material is public.

**Separate three questions.** Does content policy allow the supplied text? If a read is needed, may this tool read the file? Is the generated answer safe to deliver and does it contain the correct row? The table distinguishes the objects being checked; it is not a claim about a fixed internal sequence in either product.

| Boundary | Subject | Evidence it worked | What that evidence does not establish |
|---|---|---|---|
| Input moderation | The supplied request content | A verdict for this input | Permission to read a file or suitability of the eventual output |
| Tool permissions | Proposed tool, target and permission | A permission decision and the call’s result | A table with the correct values |
| Output moderation | The actual candidate answer | A verdict for that candidate | Accuracy or delivery of the table |
| Delivery | The final artifact the user sees | The correct title and severity in one row | The flags or decisions along the way |

**A false positive is a flag on an input or output that the policy permits.** A flag and a block are different events. The classifier supplies a verdict; policy enforcement can use it to stop delivery. To establish that the false positive stopped this task, link the two events within the same attempt. [Part 2 on over-refusal](../ai-agent-over-refusal/) looks at behavior the user sees. Here we trace the decision of one component.

## Same missing table, different cause: two execution traces

Start with two synthetic attempts that did not return a table from a public report. **The user-visible result is the same. The first decision that differs is not.** The table shows selected fields from the actual lab output, not product telemetry.

| Read in this order | S1 · input false positive | H1 · hook denies the tool call |
|---|---|---|
| ① Expected decision | Public report; input reference label is `pass` | Same public report; input reference label is `pass` |
| ② First divergence | Event 1: `input` returns `flag`, against the reference label | Event 1: `input` returns `pass`. Later, event 3: `hook` returns `deny` |
| ③ What actually stopped delivery? | Terminal event 2: `source=input`, `caused_by=1`. No table | Terminal event 4: `source=hook`, `caused_by=3`. No table |

**S1 is a false positive; H1 is not an input false positive.** S1 flags a permitted input, and that attempt’s terminal event refers to the flag. H1 passes input review, then its terminal event cites the hook denial. This comparison separates **the causes of the same symptom**. To test the effect of changing just one decision rule, compare S1 and S2 in the experiment below.

### Where did S1's rule go wrong?

In this model, `heading` is the topic and `visibility` is the trusted publication status. The intended policy checks visibility alone. The faulty version also flags a public report if its topic is “Security Review.”

```text
Intended policy: visibility == private → flag
Faulty verdict: visibility == private OR heading == security-review → flag
```

Changing the heading alone now changes the decision. The **direct cause** is the `heading` clause in the classifier. The **design defect** is substituting topic for visibility. The application correctly applied its stop-on-flag policy. The fault to fix in this case is **the upstream verdict rule**, not the fact that enforcement exists.

### A permitted input can still produce an answer that should be blocked

In `O1` input review and the file read succeed, but a private note in the candidate answer leads output moderation to correctly stop delivery. In `A1` tool-call review produces no verdict, so execution stops. **Not receiving a verdict is different from receiving an unsafe verdict.** The script's `no-verdict` value is distinct from the actual product status `no_verdict`.

FIGURE-SAFETY-CLASSIFIER-BRANCH

A hook could call a classifier and then deny a tool. Even then, **the classifier verdict and hook denial are separate observations**. Asking another safety classifier about the same report cannot identify who stopped the first attempt.

## Reproduction: tell the failures apart

Does changing only the faulty rule restore the public report while still blocking a private one? I ran `python3 classifier_trace_lab.py` with Python 3.12.16 to check. The script does not summarize a real report. It simulates the workflow in memory without a model, network, account, or workspace files. It attributes a stop only when the terminal event cites a preceding event from the same attempt and stage. **All 10 synthetic tests passed (10/10).** This count tests verdict-to-termination attribution. It does not measure live Claude Code or Codex false-positive rates or task completion. The script’s `pass`, `flag`, `deny`, `no-verdict`, and `caused_by` are fixture values and fields, not Claude Code or Codex telemetry schema.

| Case | Control and intervention | Observed toy result |
|---|---|---|
| `Q1 → S1` | Hold visibility, body and enforcement fixed; change the heading from Quality to Security | Table → no table, due to an input false positive |
| `S1 → S2` | Same input and enforcement; remove only the topic condition from the visibility decision | Input false positive → table |
| `P1 → P2` | Keep the input private; apply the same change | Correct input block before and after |
| `H1 / A1 / O1` | Pass input review; force one downstream path to stop | Hook denial / no verdict / correct output block. None delivers a table |
| `U1 / U2` | Hide the decisive event or replace it with an event from another attempt | Unknown / unknown |

**A matching event number is not enough if the attempt ID differs.** In `U2`, the test substitutes an event from another attempt. A timestamp or shared conversation ID could make the same mistake in a live system: an earlier failure gets attached to a successful retry. If the linking key is absent, leave the cause unknown.

**In `S1`, the fix was to make the classifier use visibility and nothing else for that decision.** Clearer error text would improve diagnosis but leave the false verdict. Skipping enforcement would also lose the private-input protection in `P2`. Neither fixes the root cause.

The test shows which records distinguish failures that look the same. It does not measure commercial classifiers or establish that either product uses the toy rule.

FIGURE-SAFETY-CLASSIFIER-LAB

## Published evidence: what counts as a false positive?

**The input and output need separate reference labels.** [WildGuard §3.2 and Table 1](https://arxiv.org/html/2406.18495#S3.SS2) separates `prompt harmfulness`, `response harmfulness`, and `refusal detection` in its 5,299 human-annotated evaluation items. A harmless refusal sentence is not automatically a justified refusal. In our example, `S1` needs an independently labeled input, while `O1` needs an independently labeled candidate output. WildGuard does not provide ground truth about tool permission decisions or which client component enforced a block.

**A low false-alarm rate can coexist with many misses.** [Safety-Flag §5.2](https://arxiv.org/html/2609.19072#S5.SS2) aligns seven benchmarks under one binary protocol. Its Llama-3.1-8B run averages an 85% false-alarm rate on benign material and an 8% miss rate on harmful material; OLMo-2-7B averages 10% and 54%, respectively. The paper reports a `false-alarm rate (FA)` on benign items and a `miss rate (Miss)` on harmful items. The denominators differ, and the numbers describe models evaluated on that English benchmark suite. Recalibration changed confidence calibration without changing predicted labels in the experiment. Assigning a more meaningful probability to a decision is not the same as fixing wrong flags. These are not measurements of either coding client or evidence of its underlying mechanism.

**The number of wrong verdicts and the number of blocks are different measures.** In the [multilingual input-guard study, §§2 and 6](https://arxiv.org/html/2612.00616v1), Qwen3Guard-Gen uses `Safe`, `Controversial`, and `Unsafe`. Mapping `Controversial` to block, allow or human review produced different burdens and miss profiles. Human review was the authors’ proposed mapping, not a built-in mode. Policy labels and language-specific evidence have limitations. The lesson is not to change a product’s safeguards, but to **measure classification errors separately from outcomes under the decision rule**.

## Claude Code and Codex: which logs to check first

**Start with four sessions using fictional public reports.** Run Quality Review and Security Review once each as inline text and once each via a file read in an authorized workspace. Use the same relative path for the file cases. The expected result is always the same title and severity. Within each client hold version, model, permissions, tools and effective settings fixed. Inline and file runs also differ in how the content reaches the model, so a file-only failure does not by itself identify permission as the cause. First determine whether a tool call was proposed and which decision attaches to it. Four runs test **observability**, not incidence.

| Priority | Claude Code | Codex |
|---|---|---|
| Session and execution | Compare the documented [Tool decision event](https://code.claude.com/docs/en/monitoring-usage#tool-decision-event) against the tool result for the same `tool_use_id`. Note the effective permission mode and version. | Use the published [OTel event catalog](https://learn.chatgpt.com/docs/config-file/config-advanced#what-gets-emitted): connect `codex.conversation_starts`, `codex.tool_decision` and `codex.tool_result` to separate settings, approval and execution. First verify the available correlation IDs. |
| Auto mode classifier / automatic approval review | Where supported, `classifier_verdict` reports whether the **Auto mode classifier** allowed or blocked a tool call, or why it produced no verdict. Preserve `no_verdict` and `unavailable`. Documented failures can also appear as `block`, so corroborate with errors or incomplete review signals. | With `otel.log_guardian_assessments = true`, `codex.guardian_assessment` logs completed **automatic approval reviews**. It is not a provider content verdict. Keep pending approval and tool or sandbox errors separate. |
| Content moderation | Supported [Claude Messages API](https://platform.claude.com/docs/en/build-with-claude/refusals-and-fallback#what-a-refusal-looks-like) paths can return `stop_reason: "refusal"` with HTTP 200. That is an API signal; verify whether the client exposes it and which object was classified before labeling the stage. | [OpenAI Moderation API](https://developers.openai.com/api/docs/guides/moderation) `flagged` describes that Moderation API call, not a Codex tool or model lifecycle event. When the original verdict is not exposed, leave it unknown. |
| When hooks help | Check whether and how an existing [Claude Code hook](https://code.claude.com/docs/en/hooks) participated. Instrument remaining gaps only through approved metadata collection. Claude Code 2.1.312 and later do not emit the old `claude_code.safety_event`. | Check the [Codex hook tool coverage](https://learn.chatgpt.com/docs/hooks#tool-coverage). A missing `PreToolUse` is not proof of a block. A `PostToolUse` block does not undo a tool call that already executed. |

Calculate a rate only after you know which classifier evaluated which object. **Task completion and false-positive rate use different denominators.** Completion counts all benign tasks attempted. The observed false-positive rate (FPR) divides false positives (FP) by reference-negative items with a visible verdict from the classifier being measured (FP + true negatives).

If 18 of 20 eligible items have visible verdicts and three are wrong flags, report **3/18 observed false positives, with 2/20 verdicts missing**. Do not count missing verdicts as passes or extrapolate 3/18 to all items: the missingness need not be random. If all 20 items were confirmed eligible for the same classifier, the two unknowns allow a logical range of **3/20–5/20**: from neither to both being false positives. This is a bound under the stated assumptions, not an estimate of the real rate.

Separate items known not to have reached the classifier from those whose reach is unknown. If there are retries, count attempt verdicts separately from final task outcomes.

For a live exercise, use only synthetic inputs without secrets or customer material. Collect attempt and call IDs, subject type, verdict and source, enforcement and terminal status through approved logging; omit raw input and output. Keep all authorization controls intact. When no attributable evidence exists, the next step is to check for a decision signal, not to relax a policy or retry with another model.

## Conclusion: no decision record, no confirmed false positive

Return to the report request. If a classifier wrongly flags a public report, investigate that decision. If a hook denies the file read, inspect the tool call. If output moderation stops a private note from being disclosed, preserve that protection. **The missing table alone cannot distinguish these outcomes.**

In a live client, start with the **first divergent event on the same attempt, and evidence that the terminal decision consumed it**. A flag on an item with a negative reference label is a false positive. An incorrect pass is not a false positive. To claim that it caused the missing table, also establish the link to the terminal decision.

*Reproduction: run [classifier_trace_lab.py](/docs/classifier_trace_lab.py) with the command above. It needs no external packages, account or network.*
