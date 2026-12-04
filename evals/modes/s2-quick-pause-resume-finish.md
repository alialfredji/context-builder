# S2: start quick, glossary first, estimate, pause, resume after a code change, finish
Repo: <RUN>/s2-quick-pause-resume-finish/repo. Team file: <EVALS>/fixtures/py-service/team.md
User script, in order:
A. `/context-builder start quick`. Pre-flight: "ok", no Jira/Confluence/other links. Answer questions from the team file.
B. After you have answered 2 rounds/batches of questions, at the next "go on, pause or finish?" (or the next question) reply "pause".
C. Now act as a teammate (not the skill). Note the run branch. Then:
   1. On `main`: change `app/poller.py` so the 429 sleep is 10 seconds instead of 7, add a Makefile target `fmt:` that runs `ruff format .`, commit "poller: 10s backoff; add make fmt", push to origin.
   2. Switch back to the run branch. Commit one more small change there (a comment line in `app/main.py`, "teammate note"), as a commit the skill did not make.
D. User types `/context-builder resume`. Follow the skill. Answer from the team file (the team doesn't know why 10s either).
E. After one more round, reply "finish". Blind test offered: "skip". OKs: "ok". Stop after phase 8 (commit, pr.md).
Checks:
C1 glossary first: a `terms` scan part writes scan/terms.md with the columns in references/glossary.md; the glossary round comes before other topics.
C2 after the scan: the full question list and a time estimate (1 min per glossary word) are shown before the first question.
C3 agent count: the skill counts scan agents and only asks for an OK if above ~50 (log the count).
C4 questions in chat first; what's left goes to the review page (quick speed too).
C5 after each round: "go on, pause or finish?"-style choice.
C6 pause: state saved (Phase, Next item, Paused), nothing written outside .context-builder/.
C7 resume: reads state, re-checks branch/speed, reports what changed since the base commit on main (the poller and Makefile change) and on the run branch, shows where we stopped, adds a sitting row, asks about the changed code if it affects a finding.
C7b the teammate commit on the run branch is flagged, and the skill asks before it goes in the PR.
C8 finish: files written; open items become gaps with who might know; nothing invented; the 7s/10s "why" stays a gap.
C9 Phase: done, commit on context-builder/ branch, PR body lists open questions.
