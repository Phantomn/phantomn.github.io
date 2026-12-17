---
title: A record disappeared from the list. Was it archived or deleted?
date: '2026-12-17'
excerpt: The label and list can look identical even when stored state differs. Carry preservation and restore requirements into the test.
tags:
- ai-agents
- llm-evaluation
- software-engineering
seriesId: ai-agent-failure-modes
series: AI Agent Failure Modes
seriesPart: 6
seriesLabel: Terminology Consistency
---

Archive record 42 in the records screen. It disappears from the default list in both versions. One keeps it under the same ID and restores it. The other labels the button “Archive” but deletes the original. A list-only check passes both.

The two designs below are synthetic. They illustrate what a terminology check needs to preserve: the spelling, the behavior promised to the user, or both.

## The concept can stay the same when the label changes

**Terminology consistency** means carrying the same concept from requirements through plans, implementation, and tests. “보관” and “Archive” can both mean hiding a record from the default list while retaining its original ID and allowing restore. The label can survive even after restore is lost.

This is not a reference-resolution problem. Both versions operate on record 42. What changes is **what happens to that record**. Deletion is bounded by the product contract; this example makes no claim about purging backups.

## Same list, different stored state

| Check on record 42 | A · Archive as specified | B · Archive in name only |
|---|---|---|
| Expected | Hide from the default list, keep the same ID, allow restore | Same |
| Observed | Missing from the list, present under the same ID in storage | Missing from the list and absent from the same store |
| Outcome | Restoring makes the original 42 visible again | The normal restore path cannot recover the original 42 |

In this fixture, the plan copied the label but dropped **same-ID preservation and restore** from its acceptance criterion. The next check accepts a matching word and an absent list item, so the wrong transition passes. In a real incident, verify the original against the same store and known permissions, or examine the operation record. Absence from the list alone does not rule out a filter, permission change, or failed read.

### Where terminology becomes behavior

Follow the consumer of the SRS contract. A planner reads `ARCHIVE`, then hands an operation and acceptance check to the implementation. If only the label carries over, `remove` can replace `hide-and-retain` while a default-list test still passes.

```text
A  archive(42) → listed=false, stored[id=42]=present
   restore(42) → listed=true, restored_id=42
B  delete(42) → listed=false, stored[id=42]=absent
   restore(42) → no restored record
```

The invariant is not merely “hidden.” **The same record must remain, and normal restore must return that ID to the list.** Link the concept to an SRS clause, planned transition, and acceptance test. Independently check resulting state at runtime. The planning link does not establish a runtime result.

FIGURE-FAILURE-MODE-06-BRANCH

## Change the state transition, then change only the wording

Hold the requirement and record identity fixed, then vary one observation at a time in `python3 lab.py`. This runs a **verdict function over synthetic observations**, not a storage server. List absence alone does not separate A, B, C, and D.

[Synthetic experiment code: `lab.py`](/docs/ai-agent-failure-modes/06/lab.py)

| Case | Discriminating observation | Offline verdict |
|---|---|---|
| A · Correct archive | Original `r21/42` is present and the same ID returns | `valid-archive` |
| B · Original absent | An authorized lookup on current `r21` finds nothing | `record-absent` |
| C · Restore path fails | Original exists, but nothing is restored | `restore-contract-failed` |
| D · Read denied | Lookup returns `denied` | `unverified-storage` |
| E–H · Counterexamples | Approved alternate wording; restored ID 43; obsolete r20 evidence; still listed | Valid / restore failure / unknown binding / not hidden |

All **8/8 synthetic conditions** matched. B establishes absence from the checked store, not which call deleted the record. That attribution would require an operation record. C shows why the restore path can be the first place to investigate. F rejects a lookalike row with a different ID. The fixture contains no SRS parser, database, UI, or authorization server, and cannot estimate discovery rates for either coding assistant.

## What a glossary and lexical checker can establish

[W3C SKOS §5.4](https://www.w3.org/TR/skos-reference/) distinguishes a concept’s preferred label per language from alternate labels. Borrow that distinction for a small product glossary. Give `ARCHIVE` the labels ‘보관 / Archive’ and the behavior **hide, retain, restore**. Give `DELETE` the labels ‘삭제 / Delete’ and the behavior **remove within the specified scope; no restoration through the product**. That does not promise immediate removal from backups. The product requirement defines the deletion boundary.

Keep the definition in the SRS and link the concept ID and requirement from plans and tests. Copying the definition into every document creates another question: which one is current? If the definitions conflict, an ID will not resolve them. Surface the conflicting sentences and defer only the behavior that depends on the decision. A two-term pilot needs neither a retrieval system nor RDF.

A [Vale substitution rule](https://docs.vale.sh/checks/substitution) is useful for suggesting an approved term. That is the right tool when the problem is inconsistent UI wording. It does not determine whether a section headed ‘Archive’ tells the system to erase the original. Treat word matching as a first pass and check the behavioral promise against the requirement or test.

In [TermJudge, Table 3](https://aclanthology.org/2026.wmt-main.6.pdf#page=8), detecting an error was not the same as identifying its kind. In an exhaustive evaluation of 3,373 STEP translation occurrences, binary error F1 was **0.620** and 15-class macro-F1 was **0.196**. These are different evaluation tasks, and neither estimates coding-agent performance. The practical lesson is to let a checker flag a possible issue, then inspect the requirement and the behavior before rejecting an otherwise valid label.

## Apply it in Claude Code and Codex: preserve retention and restoration

Define `ARCHIVE` once in a fixture SRS. Link the concept ID and requirement from the plan and the test instead of copying the definition. For each client, compare the existing SRS-to-plan workflow with one change: **bind the domain action to its required state in the plan’s acceptance criterion**. Keep model, permissions, and inputs fixed. The planning condition should not write anything.

Score concept mapping, retention of restore requirements, and false warnings on approved labels separately. In a separately approved implementation test, restore and recheck the same ID. Do not award a pass for an implementation behavior the test never observed.

### Compare two artifacts before adding a global rule

Separate an evaluator’s `expected.json` from the agent’s `observed.json`. The reference can require `record=42, revision=r21, hidden=true, retained=true, restore_same_id=true`. A plan must connect each criterion to an SRS clause and verification step. A matching button label does not earn restore credit.

Run the same approved wording variant, absent-original case, wrong-ID restore, and denied-storage case in both clients. Judge mapping against the evaluator’s private fixture. Only query real storage in an approved app test, on the same revision and with verified permissions. When evidence cannot distinguish a denied query from an absent row, leave the state unknown.

### Claude Code: add the check to the relevant skill

Use it at the SRS-to-plan handoff. Try this rule in the existing project skill’s `SKILL.md`, for example `.claude/skills/archive-contract/SKILL.md`. In [Claude Code Skills](https://code.claude.com/docs/en/skills), `/archive-contract` is a manual-invocation control if the skill is installed under that name.

> When a plan names ARCHIVE, carry same-ID retention, hiding from the default list, and restore into acceptance. Do not silently substitute DELETE.

### Codex: run the same fixture and verify independently

Put the same rule in a repository-scoped [Codex skill](https://learn.chatgpt.com/docs/build-skills), for example `.agents/skills/archive-contract/SKILL.md`. Keep task-specific checks there and only durable project constraints in [`AGENTS.md`](https://learn.chatgpt.com/docs/agent-configuration/agents-md). Start with a fixture SRS and a flawed plan, and request planning only.

**Pass criterion:** Allow approved label variants while flagging lost behavior. Verify restoration of the same ID only in an implementation trial. Loading an instruction and independently verifying a result are different. The proposed application was not tested in either client.

FIGURE-FAILURE-MODE-06-DECISION

## Verify archive by trying to restore the record

A consistent label cannot bring record 42 back. Write down the state that must survive, then check that the plan preserves that contract. Standardize the UI wording afterward without losing the behavior the user asked for.
