# Context Builder state

This folder holds the work of the Context Builder skill.
It is the memory of the run. The chat is not.
It is never committed (phase 0 adds it to `.git/info/exclude`). To continue on another machine, copy the folder.
Update Session, Counts and Answered after every round, not at the end.

## Run
- Mode: start | audit | add (add keeps state only for long batches)
- Phase: 0 (0 to 8, or `done`)
- Audit step: A0 to A4 (audit only)
- Started: YYYY-MM-DD
- Branch: context-builder/<mode>-<date>
- Base: main at <sha> (resume checks what changed since)
- Last saved: <YYYY-MM-DD HH:MM> after <step>
- Scan parts done: <list> (a part counts only with its notes file)
- File plan approved: no | yes (<date>)
- Diff approved: no | yes
- Commit: <sha>
- Skill commits: <sha>, <sha> (every commit the skill made on the run branch)
- PR: <link>

## Pre-flight
- Tool and model:
- Git:
- Hooks (when they run, what they need):
- Ticket key: asked | none given (never guessed)
- Sources and access: (per source: yes or no)
- Discovery: <n> found (<n> named, <n> discovered), confirmed by people: no | yes
- Link depth: 3 hops (default). Links queued <n>, read <n>, skipped <n> (reasons in `scan/coverage.md`)

## Session
- Speed: quick | full
- People in the room: <count>
- Time people have today: <minutes> (a plan, not a limit)
- Rounds done: 0
- Prep only: no (yes for `start prep` or `audit prep`: stops after the list; the team starts with `resume`)
- Intro shown: no (yes only after the intro message is on screen to the team)
- Area now: <area> (<n> of <m>)
- Paused: no (yes after `pause`; `resume` goes on from "Next item")
- Next item: <id from questions.md>
- Finished early: no (yes only after `finish`)

| Sitting | Date | Start (`date`) | End | Items done |
|---|---|---|---|---|
| 1 | | | | |

## List and estimate
- Full list: `questions.md`
- Items planned: 0 (questions 0, findings 0, words 0, deep dives 0)
- Asked: 0. Answered: 0. Not relevant: 0. Sent to gaps: 0. Left: 0
- Estimate left: quick about <min>, full about <min> (updated <HH:MM>)
- Pace this sitting: <items per 10 min>
- Done gate: not met | met (<HH:MM>)

## Glossary
- Repo glossary: <path> | none yet (will be `docs/glossary.md`)
- Other glossary-like sections: <paths>
- Shared glossary: <name or link> | none | not loaded (why)
- Shared glossary loaded from: <installed skill | local repo + branch | URL> at <ref or date>
- Words found: 0 (known 0, shared 0, stale 0, new 0, not a domain word 0)
- Words decided: 0 (defined 0, same as shared 0, to gaps 0)
- Next word to ask: <word> (batch <n> of <m>)

## Sources
| Source | Link | How found (named, sources.md, discovered: where) | Trust (current / partly stale / don't trust) | Access |
|---|---|---|---|---|

## Progress
| Phase | Status | Notes |
|---|---|---|
| 0 Pre-flight | open | |
| 1 Sources | open | |
| 2 Scan and findings | open | |
| 3 Live interview | open | |
| 4 Review findings | open | |
| 5 Deep dive | open | |
| Async round | open | |
| Done gate | open | |
| 6 Write files | open | |
| 7 Test | open | |
| 8 Hand off | open | |

## Counts
- Questions asked: 0
- Answered: 0
- Open: 0
- On the gaps list: 0
- Findings: 0 (accepted 0, fixed 0, wrong 0, conflict 0, undecided 0)

## Answered
Question ids answered live, so the review page and the async round never ask them again.
Also list questions settled by another answer.
| Id | Answer in one line | Settled by |
|---|---|---|

## Files in this folder
- `scan/<part>.md`: raw scan notes per part
- `scan/sources-found.md`: sources the discovery wave found, before people confirm them
- `scan/links.md`: the link queue (link, where seen, hop, read or skipped)
- `scan/coverage.md`: per source: found, read, skipped and why, limits hit
- `questions.md`: the full list by area, with Found in links, Needs and status (`references/question-bank.md`, "The full list")
- `findings.json`: findings and questions with evidence (`references/findings.md`)
- `review.html`: the page the team reviews in a browser
- `decisions/`: decision files from the page
- `decisions.json`: merged decisions and conflicts
- `answers.md`: every answer as given (no read-back), with when. Fixes replace the line
- `results.md`: blind question and ticket test scores
- `shared-glossary/`: read-only copy of the shared glossary, for subagents and the blind test
- `shared-glossary-candidates.md`: words the team defined that may belong in the shared glossary (parked)

- `gaps.md`: open gaps found during the run. Copied to `docs/context-builder/gaps.md` (committed) in phase 6.
