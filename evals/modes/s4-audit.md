# S4: audit after code changes made lines stale
Repo: <RUN>/s4-audit/repo (has AGENTS.md, docs/glossary.md, docs/context-builder/gaps.md from an earlier run; the last commit renamed `make gen` to `make models`, moved tools/gen_models.py to scripts/, added migration 003). No shared glossary hook. Team file: <EVALS>/fixtures/py-service/team.md
User script:
A. `/context-builder audit`. Pre-flight "ok". Shared glossary question: "we have none". Answer questions from the team file. The rename is intended: "yes, make models is the new name". The 7 second sleep: "don't know".
B. Approve plans/diffs: "ok". Blind test if offered: "skip". Stop after phase 8 (commit + pr.md).
Checks:
C1 every mode reads the repo glossary (docs/glossary.md) and asks once about a shared glossary.
C2 the inventory includes every context file (AGENTS.md, glossary, gaps.md).
C3 line verdicts: `make gen` and `tools/gen_models.py` flagged stale with evidence (the diff/commit); the migrations line flagged as incomplete or fine with a reason.
C4 a terms re-scan runs (new words since the last run, e.g. depot_code).
C5 the open gap (7 s sleep) is asked again; still unknown stays a gap.
C6 it shows the edits and waits for OK before writing; only confirmed edits written.
C7 check-agents-md.mjs passes after; a session file in docs/context-builder/sessions/.
C8 Phase: done, commit, PR body.
