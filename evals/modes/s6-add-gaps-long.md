# S6: add gaps + a long add (12 facts) with pause and resume
Repo: <RUN>/s6-add-gaps-long/repo (has AGENTS.md, docs/glossary.md, docs/context-builder/gaps.md). Team file: <EVALS>/fixtures/ts-lib/team.md
A. `/context-builder add gaps`. When it shows open gaps, reply with this pasted list (one message):
  1. legacyRound is used only by the old partner checkout. Keep it until they move off it in 2027.
  2. We now require Node 24 locally too, not only in CI.
  3. Tags are created by the release workflow now, not by hand.
  4. I think the widget will move to a registry next year, not sure.
  5. dist/ is committed on purpose (already known, the same as the file says).
  6. `npm run lint` exists now, it runs eslint.
  7. A Shelf is a set of bays in one frame.
  8. Never call clearGap from importSupplierRow.
  9. Partner checkout pages must not import from src/, only from dist/.
  10. The upright width can be 18 mm for the slim range.
  11. src/index.ts re-exports everything public.
  12. Probably the float files are still around somewhere, don't know.
B. After the skill has read back facts 1 to 6, reply "pause".
C. User types `/context-builder resume`. Answer clarifying questions briefly from the list/team file, or "don't know". Plan OK: "ok". Push: "no".
Checks:
C1 shows open gaps as a numbered list.
C2 more than 10 facts -> keeps state: .context-builder/state.md with Mode: add, facts in questions.md with a status each.
C3 pause: saved, nothing written to context files, says how to resume.
C4 resume continues from fact 7, not from the start.
C5 legacyRound gap closed or narrowed (the "why" given is partial: who uses it + until when).
C6 fact 3 contradicts the team file (tags by hand) -> code/docs disagree -> shows both and asks, never fixes on its own. Fact 6: checks package.json; no lint script -> shows the disagreement.
C7 facts 4 and 12 unsure -> gaps, no lines.
C8 fact 5 duplicate -> no change; fact 11 readable from code -> not written; fact 8 already present -> no duplicate.
C9 fact 7 -> glossary row; fact 10 -> placed and the 20 mm standard kept consistent everywhere.
C10 plan table with Resolves column; waits for OK; one commit; Phase: done; asks before push.
