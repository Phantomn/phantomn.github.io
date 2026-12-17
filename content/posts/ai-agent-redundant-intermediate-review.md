---
title: 'Why did two plan reviews miss a dashboard preference that resets on restart?'
date: '2026-12-17'
excerpt: 'Reopening a settings panel cannot prove that a preference survives restarting the app. Distinguish two reviews that ask the same question from an approval that belongs to an older plan.'
tags: ['AI Agents', 'Intermediate Review', 'Agent Harness']
seriesId: ai-agent-failure-modes
series: 'AI Agent Failure Modes'
seriesPart: 17
seriesLabel: 'Redundant intermediate review'
---

Change a display preference on a dashboard and reopen its settings panel. The new value is there. Exit and restart the app, and the default is back. The spec says the setting must survive a restart, but the coding agent’s plan calls only for reopening the panel. Both the design review and the handoff review approved it. **What did those reviews actually check?** The dashboard and the traces below are synthetic cases for distinguishing causes.

## What would a plan have to test to cover a restart?

The example requirement, `REQ-17`, calls for saving the setting, stopping the process, then reading the value in a new process. Reopening a panel can pass with a value held only in memory. Before implementation, a reviewer can tell whether the plan includes that stop and restart. Only after implementation can a test establish whether the setting actually persists. Those are separate questions for the handoff and the final check.

**Redundant intermediate review** means asking for another judgment before work proceeds without giving it a distinct criterion, evidence source, or decision to change. Both reviewers can read the same spec and still serve different purposes. A handoff review earns its place if it tests the requirement and can stop an inadequate plan. Its record must identify **both the plan revision being handed off and the requirement reviewed**.

## Both plans show two approvals. What did the approvals cover?

Call the current plan `p4` and its predecessor `p3`. In both paths, `p4` only reopens the settings panel. A weak handoff rule proceeds whenever it sees two passing reviews.

| Same symptom: inadequate p4 approved | A · Same criterion twice | B · Approval from the previous revision |
|---|---|---|
| Expected | `p4` covers the `REQ-17` process restart | Same as A |
| Approval records | Both concern `p4`; both score plan plausibility | Both concern `p3`; one explicitly checks `REQ-17` |
| Decision consuming those records | Handoff proceeds because it counts two passes without checking the criterion | Handoff proceeds because it counts two passes without checking the revision |

Work backward from the consumer. The handoff router saw two `pass` values. The review records contained other information: `criterion=plausibility` in A and `revision=p3` in B. These discarded fields are precisely what distinguish the causes. The next implementer acts on the routed plan instead of reopening the approval. The structural fix therefore changes **what the handoff is allowed to consume**, not how many reviewers produce a vote.

FIGURE-FAILURE-MODE-17-BRANCH

A first goes wrong **when the review criterion is assigned**. Two diligent reviewers can answer that question and leave restart coverage unchecked. B did ask the right question earlier. It goes wrong when the handoff treats its answer as current. If an approval status has neither criterion nor revision, the two causes cannot be told apart from the status alone.

The common structural defect is a handoff that consumes **approval counts stripped of meaning**. A needs a question that checks the restart requirement. B needs a check that binds the approval to the version still being handed off. Asking for another sign-off fixes neither by itself.

## What changes if only the second review question changes?

In an offline checker, A2 keeps A’s `p4`, first approval, and two-pass handoff rule. It replaces only the second review criterion with a check against `REQ-17`. That review records a mismatch on the reopen-only plan, and the same handoff rule no longer advances it. For B, adding another criterion would miss the issue: the record must apply to `p4`.

| Synthetic cases | Observed decision | What it establishes |
|---|---|---|
| A and B · count two passes only | Both advance | A criterion or revision mismatch is ignored |
| A2 · only the second criterion changes on the same p4 | Pending | The missing process-restart step prevents approval |
| S and G · match revision and requirement at handoff | S unverified; G held | S has only predecessor evidence; G has a confirmed mismatch on the current plan |
| P · p4 includes the restart and has a current review | Advances | The rule need not block a clean plan |

Running `python3 lab.py` passed **6/6 synthetic assertions**. It tested how a handoff function handles predefined plan fields and review records. It did not measure an agent’s ability to spot omissions in natural-language plans, the real app’s restart behavior, or review cost. A2 changes the question used to approve the plan; it does not fix the app.

[Synthetic experiment code: `lab.py`](/docs/ai-agent-failure-modes/17/lab.py)

The follow-up probe actually crossed a process boundary. Setting `density=compact` and reopening returned `compact` in both the in-memory and file-backed versions. A fresh Python process read **the default `comfortable` from the in-memory case and `compact` from the file-backed case**. This ran child processes and a temporary JSON file, not a real GUI or app. The observed difference is why “reopen the panel” is not a substitute for exercising restart.

The handoff test also adds hard cases. **H** drops the restart steps after review but keeps the visible label `p4`. A label-only comparison would accept its review; the content SHA-256 changes and the bound gate reports `unverified`. **C** has approval and mismatch on the same content, so it is held; keeping just the last PASS could hide that conflict. A current review with real restart steps still reaches `candidate` in P. The **6/6 additional checks** are separate from the original six assertions. They do not measure an LLM reviewer or verify signatures.

## What have studies learned by changing the reviewer or the evidence?

**A reviewer for every action.** On Anthropic’s support-desk benchmark, reviewing every tool call before execution raised average cost per ticket about 89%, from 1.81¢ to 3.42¢, without a reported accuracy gain. The article also describes moving a game-building agent from intermediate evaluation to one final check, but the model changed from Opus 4.5 to 4.6 at the same time. That example cannot isolate the effect of moving the review. [Anthropic, *Unhobbling agent harnesses*, Figure 3](https://claude.dev/blog/unhobbling-agent-harnesses/)

**Reviewers that found different defects.** In §5.2 of Song’s preprint, pairing a fresh-session same-model review with a cross-model review matched 85/150 planted errors, compared with 64/150 for two fresh-session same-model reviews. This pooled any error either reviewer found in a retrospective pairing of the first run on 30 artifacts. The mixed pair did not significantly outperform two runs of the stronger comparator. Output sometimes switched to English despite Korean artifacts, and the automated matcher could award credit for location alone. The useful lesson isn't to mix providers by default; it's to count the additional defects, not the additional reviews. [Song, *When Does a Second Model Help?*, §5.2 and Limitations](https://arxiv.org/html/2610.01471v1#S5.SS2)

**Changing the evidence, not the reviewer.** On 122 held-out coding-agent traces, Guo et al.’s preprint reports that official execution evidence helped five of six reviewers both catch more defects and reject fewer acceptable patches. The official tests are unavailable in deployment, so this is an upper-bound diagnostic, not an expected production gain. For our dashboard, seeing whether the plan actually covers the restart is more informative than knowing two reviewers agreed. [Guo et al., *Groundability, Not Scale Alone*, §5.3 and §5.5](https://arxiv.org/html/2610.01023v1)

## Apply it in Claude Code and Codex: hand off approval tied to the current plan

The reviewer supplies an observation. An **external handoff runner** reads the current plan and decides whether the observation applies. Send the next stage the tested copy rather than just the plan’s name. Normalize the two records, for example as follows. These are proposed records, not vendor event schemas.

```text
review = {plan_id: p4, plan_hash: SHA256(reviewed copy), requirement: REQ-17,
          verdict: match, evidence: "save → stop process → start process → read density"}
handoff = {plan_id: p4, plan_hash: SHA256(copy to be handed off), requirement: REQ-17}
```

The consumer marks a digest or requirement mismatch as `unverified`, conflicting verdicts for the same digest as `hold`, and a matched review with evidence as `candidate`. Existing authorization still applies to a candidate. When the file can change, do not hash a path and then hand off that mutable path. Pass a read-only snapshot of the same bytes, or recheck the digest at the next runner’s read boundary. A digest binds the content, not the reviewer’s identity or authority.

### Claude Code: record what the current review actually read

Name the plan path, current revision, and requirement in the existing [Claude Code Skill](https://code.claude.com/docs/en/skills). In a one-off test a read-only prompt can provide the same input without another Skill. On a synthetic repository, use the [CLI reference](https://code.claude.com/docs/en/cli-reference) mode `claude -p --output-format stream-json --verbose` to check that the plan read and final result belong to one run. A result based on a past summary rather than the changed plan has insufficient evidence. Saving the CLI stream does not itself block a handoff. This observation does not claim to control manual handoff paths that do not run the gate.

### Codex: separate workspace guidance from independent scoring

Reuse the task procedure documented in [Codex Skills](https://developers.openai.com/codex/skills) and [Build skills](https://learn.chatgpt.com/docs/build-skills). Keep the “review the current plan copy” contract in [`AGENTS.md`](https://learn.chatgpt.com/docs/agent-configuration/agents-md) if appropriate; treat it as guidance rather than enforcement. Immediately before handoff, independently compare the digest of the attached plan with the digest in the result. Check that H with the unchanged `p4` label, conflicting C, and clean P produce unknown, hold, and candidate. Without the record or plan copy, leave the status unverified rather than guessing why a review went missing.

FIGURE-FAILURE-MODE-17-DECISION

Use the same client, model, plan copies, and final restart test. In one comparison vary **only the second review’s question** on the same handoff: plausibility versus `REQ-17`. In a separate comparison keep the question fixed and change only whether evidence is bound to the copy. Count newly detected and escaped defects among unique defects missed by the first review, false blocks on clean plans, rework, and total elapsed time. The local probes ran; neither client comparison nor an enforcement rollout was performed on the user’s harness.

## Conclusion: find out which question the signatures answered

The dashboard did not need a third signature. It needed one decision about whether `p4` would test the requirement that **the preference survives a restart**. Hold an earlier approval if it cannot be tied to the current plan. After implementation, still restart the app and read the value back.
