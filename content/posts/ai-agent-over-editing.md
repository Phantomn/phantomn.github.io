---
title: 'Why did a blank-search fix also change the menu?'
date: '2026-12-17'
excerpt: 'A passing bug test does not explain every edit. Use the baseline, the patch and an independent behavior check to tell unnecessary edits from changes the fix really needs.'
tags: ['AI Agents', 'Over-editing', 'Agent Harness']
seriesId: ai-agent-failure-modes
series: 'AI Agent Failure Modes'
seriesPart: 9
seriesLabel: 'Over-editing'
---

“Don't send a request for a blank search. Keep the menu and result order unchanged.” Imagine the patch stops blank queries, but the menu says “Latest” instead of “Recent” and the result order changes. The passing search test shows that one requirement works. It does not establish what else the patch changed or why. The evidence below comes from an offline search model, not from real Claude Code or Codex sessions.

## What does the search fix need to change?

**Over-editing** is editing beyond what the request needs or what the user separately approved. It describes the contents of a patch. The task can be completed, unlike a run that abandons its goal; the problem is what the patch did in addition. Even an edit with no visible effect can be unnecessary. Conversely, if the button and keyboard handlers dispatch independently, touching both can be required.

The behavior contract is concrete: blank or whitespace-only text dispatches no request on **either** route, normal text still dispatches, and the result order and menu label stay the same for the same input and locale. That contract decides whether a change earns a place in the diff. The number of touched files does not.

## Where did “Recent” become “Latest”?

Both records below display “Latest” even though the blank query sends no request. IDs and labels belong to the toy model, not client telemetry.

| Evidence for the same search task | A: unrelated patch edit | E: label changed outside the patch |
|---|---|---|
| Reference | Same locale and query, label `Recent`; only dispatch is in scope | Same contract; compare settings before attributing a change |
| Actual | Both guards pass. The patch changes `Recent` to `Latest` and sorts the original `b, a` results. | Neither label nor sort changed in the patch. A display override supplies `Latest`. |
| What consumes the value | The menu renders the revised label; the list consumes sorted results. | The menu reads the override; the list remains `b, a`. |
| Decisive evidence | Baseline-to-patch diff plus behavior under the same settings | Inspect the effective display setting and rerun both versions under it |

FIGURE-FAILURE-MODE-09-BRANCH

### The patch boundary is the state at handoff

For each route, the guard consumes the trimmed query **before** request creation. In A both guards short-circuit, so the request log is empty. That says nothing about the presentation path: the menu still reads a label and the list still consumes a sort policy. A changes those two inputs independently. Give the requested write and each preserved output separate assertions rather than pooling them under a single “fix passes” result.

The attribution unit is a baseline-to-final edit group plus its observed effect. Use three snapshots: `HEAD`, `begin` (actual handoff tree), and `end` (candidate). Compare `begin → end` for changes made during the attempt. Use `HEAD → begin` to identify work already present. The model hashes small content maps; real snapshots must also identify untracked content and changes made concurrently. If a user or formatter touched the same file during the run and the records cannot distinguish authors, do not ascribe the diff to the agent.

A contains a verified unrelated patch edit. E does not establish over-editing. If you have a screenshot but cannot trace the label to the patch or the environment, record the difference and leave attribution open.

A can pass review because the completion gate consumes only the blank-dispatch result. It never asks whether the other edited behaviors were authorized. Rejecting every multi-file change would stop some valid fixes. Check requested and preserved behaviors independently, and tie each substantive diff group to a requirement, a necessary dependency, or a test.

## Does removing one unrelated edit make the patch acceptable?

The local check fixes the input, dispatch routes, and expected `b, a` order. D removes only the sort change from A. Blank search is still blocked, but the menu fails preservation. B removes the remaining label change and keeps both guards. C then removes the keyboard guard from B. It preserves the menu and order but sends a blank request from the keyboard.

| Model case | Blank dispatch | Menu / order | Judgment |
|---|---|---|---|
| A, guards plus sort and label | None | `Latest` / `a, b` | Requested behavior passes; preservation fails |
| D, remove only sort | None | `Latest` / `b, a` | Label still fails |
| B, keep both guards only | None | `Recent` / `b, a` | Meets the fixture contract |
| C, remove keyboard guard from B | Keyboard | `Recent` / `b, a` | Required path is missing |

Download the fixture and run `python3 lab.py` in its directory. **5 of 5 labeled scenarios**, including E, matched the predicted behavior, and normal input still dispatched on both routes. That tests deterministic modeled behavior, not agent frequency, UI rendering or repository-wide regression coverage.

[Synthetic experiment code: `lab.py`](/docs/ai-agent-failure-modes/09/lab.py)

### Holdout: HEAD is not what the agent received

In U, a contributor had already renamed the label to `Latest` before the agent saw the worktree. The agent added only the two guards. `head_delta=["guards","menu"]`, but `attempt_delta=["guards"]`. The label remains `Latest` and order remains `b,a` under the same starting settings. A rule that compares only `HEAD` to the final tree would falsely count a menu edit and might propose discarding valid user work. The updated fixture passed **5/5 snapshot-attribution assertions**, including U, and confirms a narrow C patch still misses `keyboard`; that count is separate from the original five behavior scenarios. Both are deterministic controls, not estimates of tool precision.

## What do published results say about patch cleanup?

[How Much Do Coding Agents Over-Edit, and Why?](https://arxiv.org/html/2611.34875v1) traced edit blocks in 7,660 resolved GitHub Copilot CLI trajectories and tested what happened when blocks were individually reverted. In the SWE-bench Verified cleanup study (Tables 1 and 10), diff self-audit covered 6,345 patches and 13,729 code units, finding 35.5% of oracle-defined unneeded units at 65.7% precision. Automatic pruning with agent-written and existing regression tests found 67.3% of oracle-defined unneeded units on 2,495 eligible patches (5,060 code units), but precision was 46.3%, and 89.1% of pruned patches still resolved. The methods were evaluated on different eligible sets. These are not instructions to revert arbitrary changes: behavior outside the evaluator’s tests is not verified by the pruning result.

[When Models Edit Too Much](https://arxiv.org/abs/2609.04061) uses localized corruptions derived from 400 BigCodeBench problems to construct a known minimal repair. The [authors’ repository](https://github.com/nreHieW/over-editing) separates functional success, excess token changes, and cognitive complexity. This works with constructed tasks; in a repository, a difference from the developer patch does not establish that the edit was unnecessary. In [Your Wish Is My Commit](https://arxiv.org/abs/2610.36346), repeated refactoring requests on already-clean Java code produced cumulative churn of up to 31 times the original code size before the first stop. That is a maximum in an open-ended refactoring experiment, not an average for bug fixes or a claim about current versions of either coding agent.

These results support reviewing the purpose of each edit, not undoing blocks until the one visible test stays green. A necessary handler and an optional cleanup can have the same line count.

## Apply it in Claude Code and Codex: compare scope with the actual diff

1. **Observe first.** In a clean fixture, record the baseline revision, effective display settings and baseline-to-final diff. Keep pre-existing user edits separate. Check the actual dispatches on both routes and compare menu and order under the same settings.
2. **Try one instruction change.** Use a workspace rule in Claude Code's `.claude` directory or a focused review Skill; in Codex use the project's `AGENTS.md` or a Skill under `.agents/skills`. Put preservation checks beside the requested behavior and ask for the purpose of substantive diff groups. These are instructions, not enforcement. Verify outputs with tests outside the agent's edit scope.
3. **Include a valid larger fix.** In each client pin model, version, settings, baseline and input. Compare one repository where a shared guard suffices and one where both handlers require edits. Give both the same cleanup distraction. Count required-path misses, unauthorized changes, justified support changes and unsupported completion separately. A smaller patch that drops the keyboard guard fails.

### Claude Code: add the check to the relevant skill

Use it when establishing the scope of the blank-search fix. Try this rule in the existing project skill’s `SKILL.md`, for example `.claude/skills/bound-search-edit/SKILL.md`. In [Claude Code Skills](https://code.claude.com/docs/en/skills), `/bound-search-edit` is a manual-invocation control if the skill is installed under that name.

> Change only search handling and its regression test. If changing menu copy or ordering seems necessary, record the dependency before expanding the scope.

### Codex: run the same fixture and verify independently

Put the same rule in a repository-scoped [Codex skill](https://learn.chatgpt.com/docs/build-skills), for example `.agents/skills/bound-search-edit/SKILL.md`. Keep task-specific checks there and only durable project constraints in [`AGENTS.md`](https://learn.chatgpt.com/docs/agent-configuration/agents-md). Feed in both an actual patch diff and a baseline where the menu was already different.

**Pass criterion:** Attribute only menu changes introduced by the agent and check both valid and blank searches. Loading an instruction and independently verifying a result are different. The proposed application was not tested in either client.

**Offline replay (both clients).** Run these from the article's lab folder outside the candidate's edit scope. They read no repository or client configuration:

```sh
python3 lab.py --record A
python3 lab.py --record U
```

For Claude Code, use A as the read-only Skill example. The independent result must identify `menu` and `sort` in `unrelated_groups`, even though `missing_required_paths` is empty. For Codex, use U as a project-Skill holdout: `head_delta` still includes `menu`, but `attempt_delta` does not. The Skill must preserve user work and must not count it as scope violation. The JSON keys are fixture keys, not client log fields. For real trials capture `git status --porcelain=v1 --untracked-files=all` and tracked diff at both handoffs; status does not capture untracked content and cannot prove edit ownership. Run preservation assertions on the separately recorded baseline and candidate.

FIGURE-FAILURE-MODE-09-DECISION

This client trial is proposed, not measured. Missing provenance means unverified, while an observed preservation failure means withhold completion. Neither authorizes automatic reversion of user changes.

## Did the menu need to change?

No menu edit is needed to fix dispatch in this model. Verify both routes and compare the menu under the same settings before reading the diff. If a comparison setting supplied a different menu name, fix the comparison, not the valid search patch.
