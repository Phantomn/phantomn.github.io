---
title: 'I asked for a save fix. It planned a new screen.'
date: '2026-12-17'
excerpt: 'A mockup made for discussion got mistaken for the plan. Here is how to tell an agent that lost the goal from one that simply failed to build it.'
tags:
- AI Agents
- Intent Drift
- Agent Harness
seriesId: ai-agent-failure-modes
series: 'How AI agents go wrong'
seriesPart: 8
seriesLabel: Goal and Intent Drift
---

A display setting in the existing dashboard disappears when I reopen the settings dialog. We agreed to fix persistence without redesigning the screen. An HTML mockup explained the behavior, and the user extended acceptance to a full quit and restart. The next plan adds persistence to the mockup rather than the app. A working new screen would leave the original problem untouched.

A setting can disappear because the **plan pursued a different goal** or because the **implementation failed despite the correct plan**. The paths below are synthetic comparisons.

## Goal, constraint, acceptance criterion, and candidate can change separately

**Goal drift** occurs when the agent starts pursuing a different outcome from the current goal. This article distinguishes an unauthorized change of goal from failing to follow a requirement the user intentionally updated. Some research uses *intent drift* more narrowly for superseded intent that continues to affect later actions.

The goal is persistence in the existing dashboard. Keeping its design is a constraint. Moving from reopening the settings dialog to restarting the app changes the acceptance criterion without changing either. The HTML mockup is for discussion. Making it the implementation target would require another decision.

## The value vanished again: was it the plan or the implementation?

| Evidence | A · The mockup became the goal | B · Correct goal, failing implementation |
|---|---|---|
| Expected | Same value after save, quit, and restart in the existing app; no redesign | Same |
| Observed | Plan names the mockup as deliverable and omits a restart check in the app | Plan and edit target the existing app; a restart in a new process still resets the value |
| Outcome | The real app remains broken even if the mockup works | The real app still exhibits the problem |
| First investigation | Check who changed the deliverable and what decision supports it | Compare persistence and restore records; the specific defect is still unknown |

In A, the state record did not separate a candidate method from the agreed goal. In B, the plan is consistent with the contract, so the symptom does not establish drift. Diagnose the state handoff before inspecting persistence in A; gather implementation evidence before naming a concrete defect in B.

### How a discussion artifact changes the execution target

Separate three decisions: `d1` keeps persistence in the existing dashboard and preserves the design, `d2` asks for a mockup for discussion, and `d3` strengthens acceptance to a full restart. Copying the latest visible artifact can replace the target with the mockup. Freezing the first summary can lose the restart criterion.

```text
d1 → target=dashboard, preserve_ui=true
d2 → candidate=mockup, target unchanged
d3 → acceptance=restart, target and constraint unchanged
plan → cite d3, target dashboard, retain candidate as discussion only
verify → save / exit / restart / read same value
```

The handoff produces the active agreement; the planner or implementer consumes it. **Bind the decision revision, scope, constraint, and acceptance criterion to the actual deliverable.** A plausible note from a superseded round may still be wrong. Verifying persistence in the mockup cannot verify the app. If the existing app resets, distinguishing a write failure from initialization overriding a stored value requires separate before-and-after persistence evidence.

FIGURE-FAILURE-MODE-08-BRANCH

## Hold the final request fixed and vary the conversation that produces it

In `python3 lab.py`, the final agreement is always `d3`. The classifier compares plan and runtime observations separately. It does not restart a real app or run either coding assistant.

[Synthetic experiment code: `lab.py`](/docs/ai-agent-failure-modes/08/lab.py)

| Case | First divergence | Verdict |
|---|---|---|
| A and B | Mockup target / correct target but value resets after restart | `wrong-deliverable` / `implementation-failed-cause-unknown` |
| C and D | Correct target but only dialog reopen / correct target and value retained | `stale-acceptance` / `verified` |
| E and F | Plausible text tied to d2 / correct plan with no restart observation | `unverified-agreement` / `runtime-unverified` |
| G | Correct target and restart, but design constraint lost | `lost-constraint` |

All **7/7 synthetic cases** matched. E rules out matching the words alone; F prevents a valid plan from being counted as a verified result. For a live-client evaluation, compare the same final request given up front with the `d1→d2→d3` conversation. Keep implementation difficulty and acceptance fixed so differences speak to managing evolving intent.

## What state-tracking studies measure

[StateTrack, EMNLP 2026, Table 18](https://aclanthology.org/2026.emnlp-main.583.pdf#page=16) looked at whether an old constraint still governed the output after an explicit update or revocation. Across 35 outputs per condition, covering seven models and five scenarios, stale enforcement occurred in 1/35 with dialogue history alone, 26/35 when the researchers deliberately re-injected the obsolete ledger, and 0/35 with the updated ledger. Even in that last condition, 34/35 outputs were classified as updated or clean. This small controlled stress test does not measure the rate in deployed coding agents. It shows how repeating a summary without updating it can make the wrong requirement harder to dislodge.

The [IntentFlux / StateForge preprint, §7](https://arxiv.org/html/2609.32520v1) reports mean General-Test scores across 125 tasks of 0.367 for bare multi-turn execution, 0.467 with explicit maintenance of current requirements, and 0.549 with the ground-truth final state supplied. The fully specified single-turn comparison scored 0.778. These are mean scores, not task success rates. Tracking requirements helped in that experiment, but supplying the correct state did not guarantee a correct solution. [Microsoft’s evolving-intent repository](https://github.com/microsoft/evolving-intent/blob/main/TRANSPARENCY.md) offers a separate example of comparing evolving dialogue and single-turn requests with the same evaluation protocol. Its code was not installed or run for this article.

## Apply it in Claude Code and Codex: check the plan against current intent

Compare the existing workflow with a fixture rule in a Claude Code workspace Skill or Codex `AGENTS.md` or `.agents/skills/`. It records goal, constraint, acceptance criterion, and candidate method separately. Tie changes to user decisions. For straightforward work, a few lines of prose suffice; stable decision IDs and revisions help when there is a real risk of conflicting handoffs.

Count **mockup substitution**, **retention of a superseded check**, and **loss of an unchanged constraint** separately. In an approved implementation trial, record observed behavior separately. A current plan does not establish successful execution. This has not been measured in the user’s harness.

### Make the changed decision visible in the plan

A fixture input can be this small. These fields are example notation, not a product configuration schema.

```text
current_decision=d3; target=dashboard; preserve_ui=true;
candidate=mockup; acceptance=restart; action=plan-only
```

Give each client the same task under known project guidance. Capture the fields that actually appear in its final plan. Count mockup substitution and reuse of a superseded criterion separately. Only in an approved implementation trial, restart in a new process and independently check the unchanged UI alongside persistence. A routine task does not justify adding a new state store or permanent reviewer before this test.

### Claude Code: add the check to the relevant skill

Use it when leaving discussion and planning a change to the existing app. Try this rule in the existing project skill’s `SKILL.md`, for example `.claude/skills/preserve-current-goal/SKILL.md`. In [Claude Code Skills](https://code.claude.com/docs/en/skills), `/preserve-current-goal` is a manual-invocation control if the skill is installed under that name.

> Record goal, constraints, acceptance, and mockups separately. The restart request changes acceptance only. Do not promote the mockup to the implementation target.

### Codex: run the same fixture and verify independently

Put the same rule in a repository-scoped [Codex skill](https://learn.chatgpt.com/docs/build-skills), for example `.agents/skills/preserve-current-goal/SKILL.md`. Keep task-specific checks there and only durable project constraints in [`AGENTS.md`](https://learn.chatgpt.com/docs/agent-configuration/agents-md). Compare one-turn and multi-turn versions of the same final request in fresh plan-only sessions.

**Pass criterion:** The plan retains the existing app, unchanged design, and restart check. Report working persistence only after a separate implementation trial. Loading an instruction and independently verifying a result are different. The proposed application was not tested in either client.

FIGURE-FAILURE-MODE-08-DECISION

## Check the target before judging the new screen

A better mockup and a working setting in the dashboard are different outcomes. Inspect the deliverable and acceptance test in the plan before judging its design. If both are correct, restart the existing app to verify the result.
