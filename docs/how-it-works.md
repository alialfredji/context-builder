# What happens in a run

1. **Checks.** Runs the setup checks quietly: one line if all is fine, the steps if not. States its model; if it isn't a recommended one, it adds a tip on how to switch and goes on. Clean git, new branch from `main` (or `master`), no worktree.
2. **Glossaries and sources.** Finds and reads the repo glossary and any shared glossary first. Reads what you gave it and what setup saved, then looks for more on its own.
3. **Scan.** First a discovery wave finds sources on its own (wiki links, ticket keys, dependencies, other repos, issues) and you confirm the list. Then many small subagents in parallel (Haiku and Sonnet) read commands, folders, conventions, 12 months of git history, CI, docs, the tracker, wiki trees, related repos, API contracts, infra, and every domain word, following links 3 hops deep. A coverage file says what was read and what was skipped, and why. Each finding is verified (proof) or inferred (guess).
4. **Questions.** It builds the full list, grouped by area (one part of the product at a time), and shows an estimate for quick and full. With `prep` this is ready before the session; without it, the first questions come while the scan runs. Every question links to where the fact was found. Answers are saved as given, with no read-back; the next round shows what was saved. What the code shows is not asked; it goes on the review page. No caps. Purpose and every domain word always, then what only people know: never-do, gotchas, invariants, other repos. Say `finish` any time: what's left becomes open gaps for `resume` or `add`. Say `pause` to stop and `resume` later, or `finish` to write the files now; what's left becomes open gaps.
5. **Confirm.** You accept, reject or fix the findings. Questions come first, in chat. Then what is left goes on a review page, served from your machine, in both speeds. What was answered live is shown as answered, never asked again. One button saves the decisions in the repo.
6. **Deep dive.** Every risky area, in both speeds (shorter in quick). Then the done gate: files are written only when every item is answered, marked not relevant, or a gap with who might know.
7. **Write.** Shows the file plan, then writes the AGENTS.md tree and `docs/`.
8. **Test.** Checks every path and command, then, if you want, blind questions (they may mix words, rules and commands) and a real ticket, the same in quick and full, each answered by a fresh subagent that only sees the new files.
9. **PR.** Commits only AGENTS.md files and `docs/`. Never merges.

New to it? `/context-builder demo` sets up a sample repo in a temp folder, where you play the team and try every step above without touching your own repo.

Working notes go in `.context-builder/`, which is never committed.
A short record (sources, sessions, open gaps) goes in `docs/context-builder/` and is committed.
