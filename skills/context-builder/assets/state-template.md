# Context Builder state

This folder holds the work of the Context Builder skill.
It is the memory of the run. The chat is not.
It is never committed (phase 0 adds it to `.git/info/exclude`). To continue on another machine, copy the folder.
Update Session, Counts and Answered after every round, not at the end.

## Run
- Mode: start | audit | add
- Phase: 0
- Started: YYYY-MM-DD
- Branch: context-builder/<mode>-<date>

## Pre-flight
- Tool and model:
- Git:
- Hooks (when they run, what they need):
- Ticket key: asked | none given (never guessed)
- Sources and access:

## Session
- People in the room: <count>
- Time box: <minutes>
- Start time: <HH:MM from `date`>
- Rounds planned: 0
- Rounds done: 0
- Time left at last round: <minutes, from `date` minus start time>
- Intro shown: no (yes only after the intro message is on screen)

## Sources
| Source | Link | Trust (current / partly stale / don't trust) | Access |
|---|---|---|---|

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
- `findings.json`: findings and questions with evidence (`references/findings.md`)
- `review.html`: the page the team reviews in a browser
- `decisions/`: decision files from the page
- `decisions.json`: merged decisions and conflicts
- `answers.md`: every answer, read back and confirmed, with when
- `results.md`: blind question and ticket test scores

Open gaps are not kept here: they go to `docs/context-builder/gaps.md` (committed).
