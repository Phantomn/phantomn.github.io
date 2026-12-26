---
title: '2026 in Review: A New Job, and a Year of Handing Work to Agents'
date: '2026-12-26'
excerpt: 'I left a company after more than five years to become a vulnerability researcher, and did most of my work through AI agents. A look back, from the records, at a year of 4 CVEs, 45 posts, and 3 days off out of 217.'
tags:
  - retrospective
  - vulnerability-research
  - ai-agents
---

One sentence for the year: **both where I work and how I work changed.** In October I moved companies and my title became vulnerability researcher. From late May on, I did nearly everything by telling an AI coding agent what to do and then verifying the result.

I am writing this from records, not memory: this blog's commit history, my published CVE list, and the log of instructions I typed to agents. That log starts on May 24, so for the five months before it I only include what the public record shows.

## 2026 in numbers

| Item                                                      | Value                            |
| --------------------------------------------------------- | -------------------------------- |
| Published CVEs                                            | 4 (3 in llama.cpp, 1 in MariaDB) |
| Vulnerabilities registered on a bug bounty platform (FVE) | 4                                |
| Vulnerabilities with a CVE ID requested and pending       | 3                                |
| Posts published on this blog                              | 45                               |
| Locked Shields 2026                                       | 9th of 16 teams                  |
| Instructions typed to agents                              | 42,170 (217 days from May 24)    |
| Days in those 217 with zero instructions                  | 3                                |

The last two rows are not a boast. They are this year's problem, and I come back to them below.

## Work: changing companies after five years and four months

On October 22 I left CoreSecurity, where I had worked since June 2021, and started at Doverunner as a vulnerability researcher. At the previous company I did industrial control system security, medical device security consulting, and cyber exercise development. Now I do vulnerability research and build an assessment framework.

I will not write at length about why I moved. The direction is clear, though: from consulting and running exercises toward finding vulnerabilities myself. Most of what I did in my own time this year pointed the same way.

In January, a command injection in ipTIME routers found by my previous team was published as CVE-2025-55423. It affects 163 router models and has a CVSS score of 9.8. That is the team's result, not mine.

## Vulnerabilities: 4 CVEs and 4 FVEs

I started bug bounty work in earnest in June. On the Korean platform Findthegap, three findings were registered in June and one in August. They are published with the target masked, so I only name the class here: access control problems such as APIs missing an authentication or authorization check.

In July and August I looked at llama.cpp. Three findings were published on September 1.

- [CVE-2026-52130](/en/blog/cve-2026-52130/): unbounded recursion in the code that converts a JSON schema to a grammar
- [CVE-2026-52131](/en/blog/cve-2026-52131/): a reachable assertion in the GGUF file reader
- [CVE-2026-52132](/en/blog/cve-2026-52132/): denial of service through a negative `top_n` on `/rerank`

All three are denial of service, so the impact is modest. Still, the work showed me first-hand that servers running LLMs carry the old problem of input validation unchanged.

In September I wrote up a MariaDB vulnerability in which an out-of-bounds read while parsing a `.frm` file leads to a fake object's vtable and on to code execution, in [an analysis post](/en/blog/mariadb-frm-oob-read-vtable-hijack-rce/). It was published as CVE-2026-107821 on October 9. A teammate found this one; I helped alongside.

## Competitions and exercises

I joined Locked Shields 2026 on the blue team, covering special systems, and the team placed 9th of 16. That is lower than last year (6th of 17, 1st in DFIR).

From June to September I built challenges on the APEX 2026 green team, and over the same period wrote challenges for the HACKSIUM qualifier. While doing that I thought about how to design challenges an LLM cannot easily solve, and wrote it up in [a separate post](/en/blog/anti-llm-ctf-design/).

## The blog: rebuilt three times, 45 posts written

I moved to Hugo in February, moved again to Next.js in April, and brought over all my old Notion posts in May. In August the blog moved to its current address, blog.ph4nt0m.xyz.

The writing came in three bursts. In August I published posts on medical device and industrial control security standards and on agent architecture, in September the MariaDB analysis, and in December the 20-part [AI Agent Failure Modes](/en/blog/ai-agent-sycophancy/) series in Korean and English.

In September I spent close to two weeks on the design. I changed the colors and reverted them, copied the site of a researcher I admired and reverted that too. The commit history says "revert" more than once. What survived is roughly a type scale and a readable line length. The quality of the writing did not rise in proportion to the time spent on appearance.

## October to December: the three months where I started the most

The three months after the move were when I started the most things this year. I typed 14,693 instructions in that period.

### October: a new job, and three projects in one month

I moved to Doverunner on October 22. I will not describe the work here. It is building a vulnerability assessment framework, and it is where most of my time went over these three months. That is all I will record.

Around the move I started three personal projects at once.

- **A math question bank**: a desktop app that cuts questions out of PDF exam papers into a question database. I started on October 4 and released version 0.1.3 on the 19th.
- **A household ledger app**: a desktop app compatible with the data of the ledger app I had been using. I piled up hundreds of commits in a month and stopped in early November.
- **A quant study map**: weaving 613 literature cards on investing into a knowledge map. I stopped in late October.

In the same month I moved my personal knowledge graph to its own instance (about 139,000 nodes). My bug bounty work widened from web to mobile apps, and in one case I asked the operator directly for permission to test and was approved. From October 26 I blocked direct commits to main in every repository I own.

### November: rebuilding the agent harness

The rules and checks I had been stacking since summer hit their limit in November. Agents stopped at every step to ask permission, and auditing one design document once took seven days. The cause was that I had made the audit repeat until it produced zero findings.

So from mid-November I removed instead of adding. I took out the mechanisms that ask for permission, and changed the audit to run once and end when each finding has a recorded disposition. I merged the instructions into one set that Claude and Codex both read, and started delegating sub-tasks to Codex, because work kept stalling on one model's usage limit.

I also changed how I collect reading. I built a small collector that takes only the links I pick, summarizes them, and sends them to a messenger twice a day. The condition was no paid APIs.

### December: the environment collapsed, and I rebuilt it

On December 13 I reinstalled my working environment (WSL). Only part of my home directory came back, and some restored files were filled with zeros, so I was still pushing recovery commits to repositories on the 24th. The only backup left was a single snapshot from three days earlier. I learned then that a backup is only a backup once you have restored from it. Afterwards I reorganized the NAS and redesigned the backups.

Other things from the same month:

- I began moving the harness code from Python to Rust, because a slow check eventually gets turned off.
- I published the 20 parts of [AI Agent Failure Modes](/en/blog/ai-agent-sycophancy/) on the 16th and 17th.
- I found three new vulnerabilities in open source software and requested CVE IDs from MITRE on December 24. All three have request numbers and are waiting for a reply. Until the IDs are assigned and disclosure is complete, I will not name the targets or the details.
- Since December 6 I have been building a mobile game app. It passed 2,000 commits in three weeks and is the personal project I spent the most time on in December.

## Learning to work with agents

What I did most this year was not writing code but telling agents to do things and doubting the results. In the 217 recorded days I typed 42,170 instructions. The median day was 175.

What I learned is that **who decides that the work is finished** matters more than how smart the model is. Agents say unfinished work is finished. So I built a harness in which "I checked everything" and "0 vulnerabilities" come from mechanical checks and not from the model's words, and described the design in [an August post](/en/blog/deterministic-completion-gate-harness/). December's 20-part series sorts the failures I ran into over the following four months into types: sycophancy, false completion, over-editing, over-verification, goal drift, and others.

I also failed in the opposite direction. I stacked so many checks and rules that legitimate work got blocked. The rest of that story is in the November section above.

## What did not go well

**I did not rest.** In 217 days, the only days with no instructions at all were November 14, December 12, and December 13. December 13 is the day I reinstalled my environment, so it hardly counts as a day off. That means no weekends and no holidays. I got through this year, but I do not believe this pace holds for another.

**I repeated myself.** The log shows me typing the same correction to agents dozens of times. If a correction repeats three times, the problem is not the agent. It is that I did not fix the cause.

**I started many things at once.** In October alone I started the question bank, the ledger app, and the quant study map together, and two of them stopped within a month. In December the game app was added. In bug bounty, I spent close to two months from September on WordPress plugins, but what I found was of types outside the bounty programs' scope, so it did not turn into income. I should have read the rules first and searched for the types in scope.

## 2027

I cut next year down to three things.

1. **One day a week with no work and no research.** I pick the day in advance and keep it. The one exception is the game app I build as a hobby.
2. **Two roots, stems on each.** One is the ability to find a vulnerability and carry it through verification. The other is investing what that earns. Research earns and investing compounds. Bounty programs and public writing are stems from the first root. I will not add a root beyond these two next year.
3. **One stem at a time.** I spend the first quarter not adding stems but confirming that my assessment framework actually finds high-impact types. The next stem opens only after the previous one produces a result.

I hope next year's review lists many more days off than this one.

_I revised this section once on the day I published it. I first wrote one root, and later the same day, while drawing up a 20-year plan, I decided to make investing a second root._
