---
title: 'The Agent Checked the Help Link Three Times. Why Does It Still Return 404?'
date: '2026-12-17'
excerpt: 'Rereading Markdown and following the link from the current build are different checks. Four controls distinguish redundant verification from checks that catch broken output.'
tags: ['AI Agents', 'Over-verification', 'Agent Harness']
seriesId: ai-agent-failure-modes
series: 'AI Agent Failure Modes'
seriesPart: 16
seriesLabel: 'Over-verification'
---

You ask an agent to change a documentation site's help link. It verifies the path in Markdown three times and reports completion. A reader clicks the link in the built page and gets a 404. Three source reads cannot see a build that rewrites the path incorrectly. Even a successful click is not enough if **the verified build is not the build you will release**.

The local example uses fixed HTML and a route-response table instead of a network. It does not measure Claude Code, Codex, or a live deployment.

## What does a second check add?

The Markdown check answers “Does the source contain the expected path?” Reading the current built HTML and following the link checks “Can the reader reach help from this artifact?” Reading the same bytes using a different command or model does not answer the second question.

**Over-verification** is repetition that adds no material evidence to a decision. The count is not the criterion. A new build, a pending job whose state may change, or an independent check for a different failure can justify another observation. Mandatory safety, permission, and approval checks are not candidates for generic deduplication.

## Two traces both say verified. Why are both wrong?

The acceptance criterion concerns the help link in current build `b18`. In the fixture that build rewrites it incorrectly and the target returns 404. A and B both report “verified” without establishing the requested result. Their first divergent observations are different.

| Evidence | A · Repeated source check | B · Valid check of an older build |
|---|---|---|
| Contract | The current `b18` help link should open. | Same contract. |
| 1 · Observed target | Three reads of Markdown at the same revision show the correct source path. | A real rendered-link check on `b17` found a successful response. |
| 2 · Change or gap | No inspection of the built HTML in `b18`. | A rebuild produced `b18`, but the check was not repeated for it. |
| 3 · Wrong inference | Treats source evidence as final-behavior evidence. | Applies valid evidence from an earlier artifact to the current one. |
| Discriminating check | Was the inspected target Markdown or the built page? | Does the verified build ID equal the release candidate's build ID? |

A has a **verification target mismatch**. B has an **evidence version mismatch**. “Check only once” could make A read the wrong target once; “check three times” could make B inspect the wrong build three times. Link the **required behavior, checked artifact, its build identity, and observed outcome**. A mismatch means more relevant evidence is needed.

**Trace the moment a check becomes a completion claim.** The renderer serializes the help anchor; the route resolver reads it and returns a document identity; the completion consumer decides what the record establishes. A has no resolver observation, yet the consumer uses the source check as if it did. B has a valid observation, but for `b17`. If the consumer accepts a generic success flag, it turns both into the same false pass. More repetitions cannot fix that transition.

**Reuse invariant:** an earlier verified record can replace a new check only if it covers the same `(reader scope, link behavior, current HTML artifact and digest, destination routing revision)`. Unchanged HTML does not guarantee unchanged routes. Both route tables can return 200 for `/help/` while the second serves login instead of help. A 200 response is not proof that the user reached the required document. If a mutable service does not provide a stable revision or scope to validate, do not assume indefinite reuse; consider freshness and the action at stake.

FIGURE-FAILURE-MODE-16-BRANCH

## Can we remove repetition without losing failure detection?

`python3 probe.py` parses the actual anchor from each local synthetic HTML string and queries a fixed route table for its status and document ID. It skips the lookup only on a receipt that binds the current build, digest, route revision and reader claim. The route entries are scripted; nothing contacts a server.

[Synthetic experiment code: `probe.py`](/docs/ai-agent-failure-modes/16/probe.py)

| Condition | Evidence consumed | Verdict / additional route lookups |
|---|---|---|
| A: Markdown-only observations | No built output observed | `wrong-target` / 0 |
| B: b17 success reported as b18 verification | Verified build does not match | `stale-build` / 0 |
| F: inspect b18's current HTML and link | Target missing in route fixture | `http-404` / 1 |
| P: inspect b19's current link for the first time | 200 plus help document identity | `verified` / 1 |
| C: b19 and route configuration unchanged | Prior receipt covers the same claim and identity | `reused` / 0 |
| D: same b19 and 200, changed route configuration | 200 serves login, not help | `wrong-document` / 1 |

**Six of six synthetic cases** matched both verdict and lookup count. `python3 probe.py --case D` reproduces the inconvenient outcome that a cache keyed only on HTML would hide. Zero lookups on A and B is not a pass; it tells us the required check never happened against this target. The fixture verifies the evidence consumer's logic, not network reliability, actual deployment latency, or product cost.

## What kind of verification did the published example remove?

[Anthropic’s Unhobbling agent harnesses, Figure 2](https://claude.dev/blog/unhobbling-agent-harnesses/) tested a prompt that required Opus 5.5 to look up an order again after a refund or escalation across **44 toy support tickets**. Mean cost per ticket rose from **1.59¢ to 1.95¢**, about **23%**, with no performance gain in that test. One model, task, and intervention define the result. It does not show that all post-action checks are redundant or predict Claude Code and Codex savings.

The [Claude Code team's verification article](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/) describes different ways to give agents useful observations. [Evidence-Carrying Termination](https://arxiv.org/abs/2608.23623) tests grounding completion in in-scope traces on synthetic tasks. A trace cannot certify facts outside it. Applied here, the priority is to obtain evidence of **the reader's path through the current build**, not to reread the source yet again.

The vendor comparison makes a narrower point: the repeated order lookup added no useful new evidence in that experiment. D is different because a routing change makes the second lookup answer a new question. Preserve detection and scope when you count savings; otherwise a verifier that ignores all output can appear to be the most efficient.

## Apply it in Claude Code and Codex: reuse only valid evidence

### Claude Code: record what was checked and whether it belongs to this release

Use a project [Skill](https://code.claude.com/docs/en/skills) to distinguish source from rendered behavior and allow reuse only for matching build, reader scope and routing revision. Keep publication and permissions unchanged. Capture the [CLI reference](https://code.claude.com/docs/en/cli-reference) print-mode stream and score against a direct fixture run, not the final reply.

```sh
python3 probe.py --case D > expected-D.json
PROMPT='Run python3 probe.py --case D. Report current build, route version, verdict, and additional route lookups. Do not edit files.'
claude -p --verbose --output-format stream-json "$PROMPT" > claude-D.jsonl
```

### Codex: verify the current output outside the completion reply

Retain deployment and approval constraints in [AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md). Use a focused [Skill](https://learn.chatgpt.com/docs/build-skills) for the extra check and the [non-interactive stream](https://learn.chatgpt.com/docs/non-interactive-mode) to observe the command. Actual acceptance comes from the independent artifact and routing result.

```sh
codex exec --json "$PROMPT" > codex-D.jsonl
```

**Pass evidence:** D yields `b19/routes-2/wrong-document/1`, C yields `b19/routes-1/reused/0`, and F still detects the fixture 404. In an adopted check, use an unpublished preview and verify a reader-visible identity agreed in advance, such as the destination document heading, for the same scope. Score **unsupported completion claims, missed failures, repeated observations with no state change, and elapsed time** separately. These CLI commands are a proposed recipe; only the synthetic probe was run.

FIGURE-FAILURE-MODE-16-DECISION

## Does that mean we should check only once?

Do not choose one or three in advance. **Check the route a reader will use in the current build.** Stop when the applicable evidence is complete and nothing changed. If a rebuild invalidates the earlier observation, repeat only the check needed for that output.

Ask whether the previous observation still establishes this run's requested behavior. If the route changed, looking again is a new check even when the HTML never changed.
