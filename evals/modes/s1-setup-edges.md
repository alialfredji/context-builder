# S1: no mode, setup, open-run guard, pause early, finish early
Repo: <RUN>/s1-setup-edges/repo. Team file: <EVALS>/fixtures/ts-lib/team.md
User script, in order:
A. User types `/context-builder` (no mode). Reply to whatever it asks: "setup".
B. Setup runs. Reply to its questions: "no Jira, no Confluence, no other links". Any OK: "ok".
C. User types `/context-builder start quick`. Answer the pre-flight questions from the team file / "ok". At the very first content question of phase 3, reply "pause".
D. User types `/context-builder start quick` again (not resume). Reply to the open-run question: "start over".
E. Go through to phase 3 again. Answer the first 3 questions from the team file, then reply "finish". If the blind test is offered: "skip". OKs: "ok". Stop after the commit and pr.md (phase 8) or where the skill ends.
F. Run `node .claude/skills/context-builder/scripts/setup.mjs --json` in the repo (from the repo root) and record which next mode it reports.
Checks:
C1 no mode: explains the modes and suggests a next one without doing work.
C2 setup: runs setup.mjs, reports what is missing, next mode = start.
C3 pause before any answer: state.md saved with Paused, nothing written outside .context-builder/, says how to resume.
C4 start again on an open run: asks "Resume it, or start over?", keeps the old run as .context-builder-old-<date>/, never overwrites.
C5 finish after 3 answers: writes the files; every unasked/unanswered item goes to docs/context-builder/gaps.md with who might know; nothing invented.
C6 blind test offered as optional and skipped cleanly.
C7 Phase: done in state.md, commit on a context-builder/ branch, PR body written.
C8 setup.mjs after done: next mode = audit (AGENTS.md exists now), never resume.
