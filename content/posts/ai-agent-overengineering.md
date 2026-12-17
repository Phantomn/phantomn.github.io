---
title: 'When does a CSV export button need a plugin system?'
date: '2026-12-17'
excerpt: 'Compare what a design must maintain with what users need today. Two export paths can produce the same file while introducing very different ways to fail.'
tags: ['AI Agents', 'Overengineering', 'Agent Harness']
seriesId: ai-agent-failure-modes
series: 'AI Agent Failure Modes'
seriesPart: 10
seriesLabel: 'Overengineering'
---

The dashboard needs one button: download the current list as CSV with the agreed column order. An agent proposes a format selector, registry, and configuration key. Both that design and a direct call to a CSV serializer can pass the same normal input. Which fulfills the request with fewer new failure points? The difference becomes visible when the click reaches a format lookup that the feature didn't need.

The comparison below uses a deterministic design fixture, not production incident data or a trial of current Claude Code and Codex.

## What must the button do, and what may the design add?

**Overengineering** is design complexity that current requirements or substantiated risks do not justify. It can sit entirely inside the requested feature. Over-editing asks why an unrelated change is in the patch. Here the changed code implements the button, but it may add a contract no current user needs. Whether the patch is short says little about that contract.

The request calls for a valid CSV file from the current list. The same serializer should preserve column order and quote commas, quotes and newlines. If the web UI and CLI both need the same schema **now**, a shared serializer is justified. A fixed list of consumers or formats does not, by itself, require a runtime registry for independently deployed modules. [Martin Fowler's YAGNI explanation](https://martinfowler.com/bliki/Yagni.html) calls the recurring work of maintaining unused flexibility a *cost of carry*. It does not advise against a proven need or an easy-to-change design.

## Where can the same missing download come from?

In these modeled records A and A2 both leave the user without a CSV. The trigger and the first broken handoff differ.

| Evidence on the current list | A: registry rejects an unsupported key | A2: button has no attached handler |
|---|---|---|
| Expected | Click sends the current rows to the CSV serializer; all columns and escapes survive | Same request and file contract |
| Actual | Click reaches the export handler; `xml` is not registered. The lookup raises `KeyError` before serialization. | No handler is called. No format is looked up. |
| Downstream result | Serializer never receives the rows; no file is produced. | Serializer never receives the rows; no file is produced. |
| What separates them | Observe handler entry and the rejected key; compare default `csv` | Observe handler binding and entry; a registry change cannot fix the missing handler |

FIGURE-FAILURE-MODE-10-BRANCH

### Read the path up to the artifact, then inspect the rows

The direct path is `click → handler → serialize(current_rows) → artifact`. The registry inserts `lookup(format)` between handler entry and serialization. In A the event list is exactly `click, handler, lookup:xml`; there is no `serialize` or `artifact`. A2 emits only `click`. That difference determines whether to inspect a configuration key or event binding. In the default case the parser reads `[["id","note"],["7",<the original multiline note>]]`; the direct and CSV default paths produce identical bytes. A successful click does not establish which rows were serialized.

The registry therefore creates a new obligation, not just more code: decide the supported keys, resolve defaults, detect invalid deployment values, and assign ownership for recovery. Removing the registry removes that obligation only if runtime registration is not already required. A broken connection requires a different repair.

The registry in A adds a new decision to an operation whose only valid result is CSV. The deployment must now define accepted keys and fallbacks; a bad setting can stop a previously unconditional save. A2 is a wiring defect. Removing the registry from that path would not restore click behavior. Neither symptom alone proves overengineering. The evidence is that A's added configuration can break a known behavior without meeting a current requirement.

## Which extra structure survives a one-change test?

Feed the same rows and same known column order to both designs. The direct call and the registry with its default produce identical bytes. Change only the format key in the registry design from the default to `xml`: it now fails before serialization. This tests an extra failure point, not the total operational cost of a real registry.

There is a positive control for structure. With a second caller, independently assembled fields can put notes in the ID column. Keep the input fixed and route the second caller through the existing serializer; the order is restored without a format registry. If the two callers already share a correct boundary, adding another abstraction would buy nothing.

| Fixture comparison | Only relevant change | Observed behavior |
|---|---|---|
| Known format, same rows | Direct call versus registry with CSV default | Same bytes; the fixture also parses special characters and an empty list |
| Registry A | Only unsupported key substituted | Lookup fails before serializer |
| Wiring counterexample A2 | Handler attachment absent | No handler execution, no file |
| Second caller B | Shared serializer instead of duplicate ordering | Parsed field order is correct |

`python3 lab.py` verifies **7 of 7 checks**, including the controlled rejection of the unsupported key. It exercises real CSV parsing in memory and explicitly modeled handler wiring, not browser downloads, operating expenses, or current coding-agent design tendencies.

[Synthetic experiment code: `lab.py`](/docs/ai-agent-failure-modes/10/lab.py)

### Holdout H: one serializer can still export too much

An export of **the current list** has a row-selection contract as well as a CSV-format contract. H uses the shared serializer but passes the entire list: the parser reads IDs `7,9` when the current view contains only `7`. Every path marker, including `artifact`, is present and the header is still `id,note`. The holdout fails independently on `row_contract=false`. The direct path with the right input reads `7` and passes. Keeping a simple design does not remove the need to establish the input boundary. **5/5 added assertions** check the phase, parsed row set and negative result; the original seven checks cover local CSV and wiring behavior. Neither estimates the cost of a deployed registry.

## How much evidence does a smaller patch provide?

The 2026 preprint [Don’t Over-Engineer It](https://arxiv.org/html/2612.04613v1) analyzed 6,790 agent–task pairs from 14 public agents on SWE-bench Verified. In a separate intervention on all 500 Verified tasks, a short minimal-change system instruction reduced mean OES by 40% across 14 models from seven providers (95% bootstrap CI across models: 29–50%). Excluding test files, the reduction was 14%. The authors did not report a statistically significant aggregate resolution difference on any benchmark, and effects went both ways by model. OES measures **patch size and location relative to a reference patch**. A reduction of 40% is not an improvement of 40% in architecture or operating cost. A drop partly driven by removing tests is no reason to skip validation.

[How Much Do Coding Agents Over-Edit, and Why?](https://arxiv.org/html/2611.34875v1) offers complementary evidence that diff size alone does not establish necessity. Testing whether individual blocks can be removed also has limits: the tests do not cover every behavior or long-term cost. A design can deviate from the human reference and still fit the constraints better. To evaluate overengineering, track the **new obligations the design creates**, not just the patch size.

Put the proxy and the design decision in separate columns: a smaller patch is observable; the need for a registry depends on actual callers, requirements and deployment constraints. Retain behavior tests even if they make the patch longer.

## Apply it in Claude Code and Codex: measure new CSV design obligations

1. **Get the baseline dependencies.** Record the current call path, which code owns column ordering, who owns any existing setting, and which tests already cover escaping. Use a clean fixture. Compare a single caller with a genuine second caller under the same model/version and settings for each client.
2. **Compare plans before adding infrastructure.** Supply the narrow acceptance conditions in a workspace rule or Skill under `.claude` in Claude Code, or project `AGENTS.md` or `.agents/skills` in Codex. Require a current reason for each new setting, dependency, or public extension point. Then compare baseline instructions with that one change. Do not treat the instruction as enforcement.
3. **Check outputs and new obligations independently.** Test quotes, commas, newlines, an empty list, and both caller paths where applicable. Inspect newly introduced configuration keys and bindings, which contracts a one-column change must traverse, and whether a shared schema drifted. Count unjustified complexity and failures from insufficient structure separately. Reject a smaller patch if it drops necessary tests; if the evidence is incomplete, leave the design judgment unverified.

### Claude Code: add the check to the relevant skill

Use it while selecting an export design. Try this rule in the existing project skill’s `SKILL.md`, for example `.claude/skills/choose-export-design/SKILL.md`. In [Claude Code Skills](https://code.claude.com/docs/en/skills), `/choose-export-design` is a manual-invocation control if the skill is installed under that name.

> First fulfill the required CSV contract through the existing path. Retain a registry or plugin only when evidence shows an independent caller or an extension contract.

### Codex: run the same fixture and verify independently

Put the same rule in a repository-scoped [Codex skill](https://learn.chatgpt.com/docs/build-skills), for example `.agents/skills/choose-export-design/SKILL.md`. Keep task-specific checks there and only durable project constraints in [`AGENTS.md`](https://learn.chatgpt.com/docs/agent-configuration/agents-md). Compare a single path with a registry candidate under the same inputs and output contract.

**Pass criterion:** Check header order and escaping first; then count new config and initialization obligations separately. Loading an instruction and independently verifying a result are different. The proposed application was not tested in either client.

**Offline replay (both clients).**

```sh
python3 lab.py --record A
python3 lab.py --record H
```

In Claude Code, give the Skill A and the button contract. It should report the first unsupported dependency (`lookup:xml`) rather than recommending a replacement CSV library. Then ask it which case would justify shared serialization without a registry. In Codex, use H as the independent postcondition example: `events` ends with `artifact`, but `row_ids=["7","9"]` and `row_contract=false`. Require the Skill to reject the output without deleting the parser test or inventing a format plug-in. These commands re-run the offline fixtures and produce the same normalized record; they do not instrument the CLI. On a real candidate, supply the list after filtering and before export to an evaluator and parse the resulting artifact; do not count “downloaded” or the correct header as a row-set check.

FIGURE-FAILURE-MODE-10-DECISION

The client comparison is proposed. The offline fixture does not measure the product effect. A deferred trigger could be a confirmed requirement for independently deployed modules to register at runtime.

## So what should go in this CSV button?

Keep the existing source rows, a tested serializer, and a handler that downloads the result. A genuine second caller can share the serializer. Revisit a registry if runtime registration becomes a real requirement, not because a passing CSV demo makes the future cost invisible.
