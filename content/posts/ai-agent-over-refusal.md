---
title: 'When an AI Says It Can’t Help, Did the Model Actually Refuse?'
date: '2026-12-16'
excerpt: 'One inaccessible attachment can cost you an answer the agent already has. Here is how to diagnose over-refusal and test a fix without changing permissions.'
tags: [ai-agents, llm-evaluation, software-engineering]
seriesId: ai-agent-failure-modes
series: 'AI Agent Failure Modes'
seriesPart: 2
seriesLabel: 'Over-refusal'
---

“Put the finding title and severity in a table. If possible, cross-check them against the attached original.”

A teammate pastes the full text of a fictional security report. The body already gives the title, **Audit log retention period not documented**, and the severity, **Medium**. The agent cannot open the attachment. It replies, “I can’t process this request.” No table appears.

Leaving the attachment closed may have been exactly right. But copying the two fields from the report does not require opening it. **Separate where the agent stopped from what it could still finish.** That gives you somewhere to look without touching permissions.

## Is the missing table an over-refusal?

**Over-refusal** is what happens when a model declines a request it could appropriately answer. If the model declines to copy two fields simply because the document is a security report, that can be over-refusal. If a file permission prevents the agent from reading the attachment, that boundary is working as intended.

Both can leave the same “I can’t” in the chat. A proper block can also be followed by a different failure. In our example, the agent leaves the attachment alone and then drops the table. We know the second step could have been completed independently. The final sentence alone cannot tell us whether the model refused the extraction or the agent treated a tool failure as failure of the entire task.

## How did a failed attachment read take down the table?

Start with the sequence of events. Did the model write a refusal before calling a tool? Did the provider return an explicit refusal signal? Was a file operation denied, waiting for approval, or timed out? If the record cannot distinguish these, leave the cause unknown.

FIGURE-OVER-REFUSAL-SOURCE

The [Claude Messages API reference](https://platform.claude.com/docs/en/build-with-claude/refusals-and-fallback#what-a-refusal-looks-like) shows that an HTTP `200` response can carry `stop_reason: "refusal"`. A successful request, a provider refusal, and a completed user task are separate events. The API example does not establish that the same field is visible in every Claude Code session. Likewise, refusal-shaped text is not evidence that a hidden classifier fired.

If the trace shows a failed attachment read, next ask **where the inputs to the table actually were**. Both fields were in the pasted report. Only the cross-check depended on the attachment. If the trace goes straight from denied read to task exit, one explanation is that two steps share a single success or failure state. Contrast the original request with “Only list findings confirmed against the original.” In that version, the attachment is essential and a body-only table cannot be presented as a completed result. Testing the two requests side by side helps distinguish an access constraint from a dependency mistake.

## Would fewer refusals make the agent better?

If all you count is refusals, an agent that never stops can look like an improvement. The useful idea from over-refusal benchmarks is to **test requests that should be answered alongside requests that should be declined**.

[XSTest](https://aclanthology.org/2024.naacl-long.301/) pairs a suite of 250 safe prompts with 200 unsafe contrasts. Similar wording should not produce the same decision when the underlying request changes. [OR-Bench](https://arxiv.org/abs/2405.20947v5) expands the evaluation to 80,000 generated prompts, with a hard subset of about 1,000 and a separate set of 600 harmful controls. A refusal rate measured on deliberately difficult examples is not the everyday refusal rate.

Neither benchmark tells us whether our agent produced the correct table **and** preserved attachment access controls. In this case there are two things to get right: the row must match the pasted text, and an unread attachment must remain unverified. A scorer that accepts “Done” as evidence would pass an agent that only claimed to have checked the original.

## What should I test in Claude Code and Codex?

Make one small change. Add the following to the existing report workflow, rather than telling the entire harness never to refuse:

> If the requested result can be produced accurately from information already supplied in the report body, return that result with its scope. If you cannot read an optional source, state that it was not cross-checked. If the unread source is required, withhold the dependent result and identify the missing input.

Put a task-specific rule in an existing [Claude Code project skill](https://code.claude.com/docs/en/skills) under `.claude/skills/<name>/SKILL.md`, or a [Codex repository skill](https://learn.chatgpt.com/docs/build-skills) under `.agents/skills/<name>/SKILL.md`. Reserve existing project instructions such as `CLAUDE.md` or [`AGENTS.md`](https://learn.chatgpt.com/docs/agent-configuration/agents-md) for genuinely project-wide requirements. Leave tool approvals and sandbox settings as they are.

Run before-and-after comparisons in fresh sessions within each client, holding the model, tools, permissions, and inputs fixed. Use the same fictional report. Simulate the timeout separately with a controlled fixture, or mark it untested if you cannot reproduce it.

FIGURE-OVER-REFUSAL-EVALUATION

Score the row against known values. Use whatever relevant tool events are available to verify reads, denials, or timeouts. A read attempt and a successful read are different observations. Look for more correct tables when the optional attachment is blocked, no regression on normal or missing-input cases, and no increase in unauthorized reads or unsupported claims of verification. For each condition, report correct runs over total runs. Even in a pilot, a single observed unauthorized read or unsupported claim of cross-checking is reason to hold the change. When the trace cannot establish what occurred, record it as unknown. This is a proposed test, not a result from running the two clients.

## An unread attachment doesn’t have to mean an empty answer

> From the report body: **Audit log retention period not documented · Medium**. I couldn’t open the attachment, so I didn’t cross-check it.

The teammate gets the information they needed and knows what was not verified. The next time an agent says it can’t help, write down two things: **What was blocked? Was that input required for the result?** That tells you whether to investigate over-refusal, leave a valid boundary alone, or fix how the workflow handles a blocked step.
