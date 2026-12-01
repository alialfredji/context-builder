# Record mode

Use after a change: a merged PR, a branch, or a decision the team just made.
Goal: keep the context files true with as few edits as possible. A study in Nov 2026 found agents follow stale instructions and do not fix the file on their own, so this step must be asked for.

## Steps

1. Ask what to record: a PR link, a branch, a diff, or a decision in words.
2. Read the change. Find every context file on the path from the changed folders up to the root.
3. For each file, check:
   - Commands, paths or scripts the change renamed, moved or removed.
   - New conventions, new danger zones, new folders with their own build or tests.
   - Decisions: if the change settles a question, add one line, or a file in `docs/decisions/` if it needs a reason.
4. Propose the smallest edit. Show it as a diff with the reason for each line.
5. If something is unclear, ask. Do not guess.
6. After an OK: edit, run `scripts/check-agents-md.mjs`, and commit on the same branch as the change if there is one. Otherwise make a branch and a PR.

Skip the model gate only if the change is small (one file, one line). Otherwise phase 0 applies.
