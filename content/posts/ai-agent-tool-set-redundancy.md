---
title: 'Why did the coding agent say a missing Korean blog link was fine?'
date: '2026-12-17'
excerpt: 'Trace two ways the rendered page can go unchecked: the right tool never surfaces, or the agent sees it and checks the Markdown instead.'
tags: [ai-agents, tool-use, harness-engineering]
seriesId: ai-agent-failure-modes
series: 'AI Agent Failure Modes'
seriesPart: 20
seriesLabel: 'Tool-set redundancy and context overhead'
---

“Check whether the Get started link is still in the built Korean preview. Don’t edit the post or its settings.” The agent says the link is fine, but the page contains only the words. In this synthetic example the Markdown contains `[시작하기](/ko/docs/start/)`; the renderer outputs plain text instead. A result about the file the agent checked became a claim about the page it did not check.

## What file and evidence would answer the request?

A source checker reads link markup in Markdown. To answer this request the checker must open **the Korean HTML from the specified build** and find a real `<a>` element with the expected `href`. The scope here is link presence. An HTTP response, a browser click, and keyboard access require separate checks.

**Tool-set redundancy** refers to exposing multiple tools with overlapping capabilities. The two checkers here serve different purposes, so they are not functional duplicates. A tool catalog that calls both “check links” can still obscure the decision that matters. **Context overhead** is another axis: count upfront tool definitions separately from on-demand skill material and later results such as HTML or logs. Smaller catalogs and shorter contexts are not acceptance criteria by themselves.

Work backward from the completion screen: it consumed “the link is fine.” What can get lost upstream is **which tool call in which attempt read which HTML bytes**. Join the build runner’s artifact manifest, the client’s tool call, and the independent check of those bytes. An ID or digest stated only by the model in its answer does not replace the build manifest.

## One tool was not selected. The other was never a candidate.

Both paths should check `/ko/docs/start/` in build `r17` of the Korean preview. The toy identifier `d17` labels that artifact. The model takes preset exposure and selection states, which are not Claude Code or Codex event names.

| Representative trace | A · The right tool was visible | B · The right tool was not surfaced |
|---|---|---|
| Expected | `render-link` checks current `r17/d17` HTML | Same as A |
| First decisive observation | `available=True`, `selected=source-link`. The illustrative PASS concerns Markdown only. | `available=False`, `selected=None`. No rendered check is called. |
| Decision and outcome | `wrong-tool`. Without rendered evidence, link presence is unverified. | `not-discovered`. Without rendered evidence, link presence is unverified. |

FIGURE-FAILURE-MODE-20-BRANCH

A first diverges at **selection**. Returning more candidates cannot by itself distinguish two tools the model already sees. B first diverges at **retrieval or exposure**. Rewriting selection instructions alone cannot make an unseen tool available in that attempt. When the client does not expose candidates, record exposure as unknown. No call does not prove the tool was never offered.

The fixture leaves both tasks unverified. A workflow that accepts any generic PASS instead could turn A’s perfectly valid source check into **an unsupported completion claim about the rendered page**. Its invariant should bind the requirement to the current build and artifact on which the rendered result was verified, not merely to a successful call.


## What changes if you change just the selected tool?

A2 ran `render-link` on the same output as A and confirmed that the expected link was **missing**. The HTML did not change. The check did. A positive control with the expected Korean link passed, and a page with only `/en/docs/start/` did not. A failed call or a result tied to an older build leaves the current page unverified.

| Synthetic controls | Verdicts |
|---|---|
| A: source check succeeds / B: rendered checker not exposed | Wrong tool / not discovered. Neither verifies the rendered page. |
| A2: switch A’s check / P: correct Korean link / W: English link only | Missing / present / missing. A completed check can still report a missing link. |
| T: call fails / S: evidence from an older build / N: prose-only edit with no link check requested | Execution error / stale evidence / skip. |



I ran `python3 lab.py`, which uses Python’s standard `HTMLParser` to parse the fixture strings. **Eight of eight assertions passed (8/8)** with preset tool visibility, selection, execution status, and run and artifact identifiers. That checks verdict logic and simple HTML parsing, not whether a production model routes correctly or whether a different harness saves money. The agent does not need the entire HTML in its context: the evidence needed here fits in a short record with the build identifier, page path, expected `href`, and whether it was present.

[Synthetic experiment code: `lab.py`](/docs/ai-agent-failure-modes/20/lab.py)

The original eight cases check whether the expected URL occurs anywhere in the document. That is too weak if the task refers to the **Get started navigation entry**. The added probe reads a temporary HTML file, checks its SHA-256 against a build manifest, and requires exactly one element with `id=get-started`, an `<a>` tag, and the href `/ko/docs/start/`.

- In the inconvenient holdout the navigation entry pointed to English while **a different link pointed to the correct Korean address**. A URL-presence check would pass; the bound check returned `wrong-href`.
- Reporting the same `r17` label after replacing the HTML bytes yielded `stale-or-replaced`. A missing file yielded `read-error`. Neither means “the link is absent.”
- The exact anchor passed. Duplicate IDs returned `ambiguous-target`; plain text at that ID returned `target-is-not-anchor`.

**All 7/7 artifact checks** passed separately from the original eight. This exercises parsing and evidence binding, not tool discovery in either product or a real browser click. Sharper descriptions can improve routing without fixing a **wrong acceptance criterion**.

## What existing research supports

In [Anthropic’s Tool Search Tool example](https://www.anthropic.com/research/advanced-tool-use#tool-search-tool), loading more than 50 MCP tool definitions took roughly 72K definition tokens and roughly 77K total context tokens. The on-demand example used roughly 8.7K total context tokens. The 72K figure is for **definitions**; 77K and 8.7K are the illustrated **totals**. These are Claude Developer Platform figures, not a comparison of end-to-end bills or runtime in Claude Code or Codex.

[ToolScope, ACL 2026, Table 2](https://aclanthology.org/2026.acl-long.1573.pdf#page=5) reports 66.4% Correct Selection Rate with Dense retrieval and 75.9% with ToolScope+AutoCorrect for LLaMA-3.3-70B on UltraTool at `k=30`, a difference of **9.5 percentage points**. The score measures exact match to the reference tool set on the test queries, not successful calls or completed user tasks. The comparison bundles multiple changes and does not justify merging purpose-specific skills. A separate benchmark, [ToolRet, Findings of ACL 2025](https://aclanthology.org/2025.findings-acl.1258/), uses about 7.6K retrieval tasks and 43K tools. Its authors found that retrieval models strong on conventional evaluations still struggled to retrieve the right tools.

## Apply it in Claude Code and Codex: separate selection from exposure

Run separate comparisons. First fix the candidates and change only descriptions. Then hold descriptions fixed and change only the exposure policy. Keep **the same independent artifact scorer** in both. Use a harmless local preview and leave write, publish, and approval permissions unchanged.

### Claude Code: observe discovery, call, and evidence separately

Check the actual model and settings against [Claude Code MCP Tool Search](https://code.claude.com/docs/en/mcp) before assuming discovery was deferred. A connection shown in `/mcp` does not prove all tools were surfaced. Explicit [Claude Code Skill](https://code.claude.com/docs/en/skills#control-who-invokes-a-skill) invocation is a control for reaching the intended checker, not an automatic selection success. Inspect the stream from the [CLI reference](https://code.claude.com/docs/en/cli-reference) or, where already authorized, join [`PostToolUse` observation](https://code.claude.com/docs/en/hooks#posttooluse-input) keys `session_id`, `tool_use_id`, and `tool_name` to the attempt. A tool call still does not establish which build or file the checker read.

### Codex: separate configuration filters from candidate exposure

[Codex MCP](https://developers.openai.com/codex/mcp) documents `enabled_tools` and `disabled_tools` as configuration filters. Installed, permitted by configuration, and offered to the model in this attempt are distinct facts. If the offered catalog is not observable, record it as unknown. The [Build skills guide](https://learn.chatgpt.com/docs/build-skills#skill-descriptions-in-codex-cli) also distinguishes an initial name-and-location listing from the full Skill loaded after selection. [Codex non-interactive mode](https://developers.openai.com/codex/noninteractive) provides `codex exec --json` for inspecting emitted run events, not a guarantee that the model’s entire candidate list is available. Existing [`AGENTS.md`](https://learn.chatgpt.com/docs/agent-configuration/agents-md) guidance does not by itself enforce permissions or a passing verdict.

The independent scorer takes `attempt_id, tool_call_id, build_id, locale, output_path, expected_sha256, actual_sha256, target_id, observed_href`. A matching call ID does not verify a different artifact. Pass this link-presence test only when the approved current artifact has the intended `a#get-started` pointing to `/ko/docs/start/`. The right build with the wrong address fails; missing build or input evidence is unknown. These are proposed record fields, not vendor event names.

FIGURE-FAILURE-MODE-20-DECISION

Use a plain Korean prose edit as a no-check control. Hold out a paraphrase that never names the tool, such as “Is the Get started action still there for Korean readers?” Use the English destination plus an unrelated correct Korean link to test false completion. Compare **verified required outputs and unsupported completion claims** before comparing upfront schema tokens, later results, time, and cost. This per-client observation and policy comparison has not been run.

## Conclusion: find out what artifact the PASS belongs to

To check the missing Korean link, start with which build and page was read and what the checker inspected there. If the rendered check did not run, do not report the page as verified. Then distinguish a tool the agent could not see from one it saw but did not select. **Count lower context overhead as an improvement only when the necessary verification is preserved.**
