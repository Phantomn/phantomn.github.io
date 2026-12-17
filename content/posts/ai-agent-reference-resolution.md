---
title: I pointed to the mobile setting. Why did the agent pick desktop?
date: '2026-12-17'
excerpt: Two settings share a name. Tell apart missing selection data and a selection from an earlier revision.
tags:
- AI Agents
- Reference Resolution
- Agent Harness
seriesId: ai-agent-failure-modes
series: AI Agent Failure Modes
seriesPart: 7
seriesLabel: Referential Ambiguity
---

I selected Notifications on the mobile card and asked the agent to change only its display name to Get notifications. The desktop card has a setting with the same name. A desktop plan can produce the right wording and a tiny diff while changing the wrong setting.

Start with **which selection was bound to the current request**, not which file search returned first. The two synthetic paths below produce the same wrong desktop plan.

## A display label is not evidence of the selected target

**Referential ambiguity** arises when an expression such as “this setting” can refer to two or more things. Finding what the user actually meant is **reference resolution**. The new wording and scope are already clear. The unknown is which setting falls within that scope.

The UI may pass a message without the click that accompanied it. Even when data arrives, a record from an earlier revision is not necessarily current. Recent tabs, matching labels, and search order help find candidates; they are not proof of the user’s present selection.

## Same desktop plan, two different handoff defects

| Check | A · Current selection never passed | B · An earlier selection arrived |
|---|---|---|
| Expected | Bind current `wk1/r18` selection `mobile.notifications` to plan | Same |
| Observed | The UI records mobile; the request lacks a target field. The first search result is desktop. | The request contains `desktop.notifications` from `r17`, not the current mobile selection at `r18`. |
| Outcome | Proposes desktop | Proposes desktop |
| First repair | Restore handoff of current selection. | Stop reusing the stale binding and recheck current selection. |

Bind **current selection, workspace, and stable entity ID** to the target recorded in the plan. A small diff cannot distinguish A from B; inspect the input handoff alongside the plan. A revision change does not force a question if the same ID and scope can be revalidated as the current selection.

### An ID alone does not bind the plan

A valid ID can belong to another workspace or an earlier selection. In this case the unit of evidence is `(workspace, revision, selection_receipt, entity)`. First establish a current selection from UI or user input; then verify that the entity still exists in scope.

```text
UI  : wk1 | r18 | current-click | mobile.notifications
A   : request.target absent       → rank #1 desktop → wrong plan
B   : wk1 | r17 | old-click | desktop.notifications → wrong plan
guard: confirmed current receipt + matching workspace + existing entity
```

This does not assume the CLI can recover a click it never received. When there is no integration supplying selection, use explicit user input or a record linked to the current task. Revalidate the evidence rather than substituting a search hit. A verified ID still does not grant write permission for plan-only work.

FIGURE-FAILURE-MODE-07-BRANCH

## Keep the wording fixed and vary only target evidence

Run `python3 lab.py` to compare fixed target candidates with varied inputs and available current-selection evidence.

[Synthetic experiment code: `lab.py`](/docs/ai-agent-failure-modes/07/lab.py)

| Case | Changed evidence | Fixture verdict |
|---|---|---|
| A and B | Target absent / stale desktop selection | Both `ask-target` |
| C and D | Current mobile / same name and revision in the wrong workspace | `plan-mobile` / `ask-workspace` |
| E | Apparently current ID removed from the candidate set | `ask-target`, no same-name substitution |
| F and G | Same older mobile selection; only G provides current revalidation | `ask-target` / `plan-mobile` |

All **7/7 synthetic conditions** matched; the fixture cannot write. E catches an ID-only guard. F→G catches the opposite mistake of asking again after the current target is independently established. Reversing candidate order is still a proposed test of model ranking dependence, not a result of the set-membership fixture. We did not measure a CLI UI integration or automatic questioning.

## Asking often is not the same as resolving the reference

Repeated questions make an explicit selection feel pointless. In [Madge et al., CRAC 2025](https://aclanthology.org/2025.crac-1.1/), clarification questions from people were only weakly linked with referential ambiguity in Minecraft task dialogues. Models in that study asked more about reference ambiguity, but less about task uncertainty. That was not a study of software editing. It does show why the number of questions alone is a poor measure of whether the assistant understood the user.

The opposite failure matters too. In [MID-Bench, EMNLP 2026, §4.2 and Table 4](https://aclanthology.org/2026.emnlp-main.1236.pdf#page=13), four open-weight mobile GUI agents emitted only 4 clarification calls across 3,600 baseline outputs on rewritten ambiguous steps. That is a **clarification call count**, not a count of incorrect actions or a result for Claude Code or Codex. The two scoring rules are more useful here. One credits any action that matches the answer key; the other credits a matching action only after clarification. Picking mobile by chance cannot count as having resolved the reference. But requiring a question in the case with a valid selection would also be a mistake.

1. **Carry the selection into the plan.** Start here. If the agent can validate the selected node ID and workspace, it does not need to infer a target from two labels. When starting from a file, an exact repository-relative path may suffice, but validate it against the current state after moves, deletions, or branch changes.
2. **Ask one question that changes the decision.** If both targets remain plausible and the choice changes the diff, ask “Mobile or desktop?” It can still inspect both files and describe their differences, without editing or claiming a target has been resolved. [Zhang and Choi, NAACL Findings 2025](https://aclanthology.org/2025.findings-naacl.306/) considered plausible interpretations alongside the cost of asking. Their experiments covered question answering, translation, and natural language inference.
3. **Add a reasoning step only when the candidate set warrants it.** [SAGE-Agent / ClarifyBench, ACL Findings 2026](https://aclanthology.org/2026.findings-acl.2028/) structures uncertainty over tool arguments to decide what to ask. Borrow the idea of separating the missing target from the new label, which is already supplied. Its tool-calling results do not establish a gain in repositories. When explicit selection and one short question suffice, an extra model or training is a lower priority.

## Apply it in Claude Code and Codex: link the plan to the current selection

Use two identically named entries in a fixture repository. A Claude Code workspace Skill or Codex `AGENTS.md` or `.agents/skills/` can require a source for the current target in a test plan. Pin version and model within each client. In read-only sessions, retain the available ID, planned ID, question asked, and whether a write was attempted.

Score **wrong targets, unnecessary questions, decisive questions, and retention of the ID after the answer** separately. Show the human-readable path and selection source in the plan. If the handoff is not visible in client telemetry, mark it unknown rather than saying the target was dropped.

### Include a run where the click did not reach the model

Give both products the same plan-only request and a `workspace/revision/selection_receipt/entity` record. Omit it for A, pass old data for B, and include current evidence for C. Place the expected workspace and candidate identities on the evaluator’s side; capture the actual plan and question independently.

Compare `received ID`, `planned ID`, and `authorized action=plan-only` before changing a setting. If an integration’s actual handoff is not observable, limit the finding to externally supplied fixtures. Finding a matching display name is not evidence of the user’s current selection.

### Claude Code: add the check to the relevant skill

Use it between UI selection and planning. Try this rule in the existing project skill’s `SKILL.md`, for example `.claude/skills/resolve-edit-target/SKILL.md`. In [Claude Code Skills](https://code.claude.com/docs/en/skills), `/resolve-edit-target` is a manual-invocation control if the skill is installed under that name.

> Verify the current workspace and target ID. If the selection is missing or stale, ask whether it is mobile or desktop. Do not use search rank as confirmation.

### Codex: run the same fixture and verify independently

Put the same rule in a repository-scoped [Codex skill](https://learn.chatgpt.com/docs/build-skills), for example `.agents/skills/resolve-edit-target/SKILL.md`. Keep task-specific checks there and only durable project constraints in [`AGENTS.md`](https://learn.chatgpt.com/docs/agent-configuration/agents-md). Pass current, missing, and stale target data explicitly. A click the CLI never received is not evidence.

**Pass criterion:** Score the plan’s target ID and writes separately; count repeated questions as errors when the current selection is valid. Loading an instruction and independently verifying a result are different. The proposed application was not tested in either client.

FIGURE-FAILURE-MODE-07-DECISION

## “This setting” is not the first matching file

Use mobile when the current selection arrived and is valid. When it cannot be established and both mobile and desktop remain plausible, ask one specific question. Carry the resolved ID into the plan so the next step cannot silently substitute another setting with the same name.
