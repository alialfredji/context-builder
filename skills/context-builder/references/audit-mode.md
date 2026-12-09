# Audit mode

Use when the repo already has AGENTS.md, CLAUDE.md, `.github/copilot-instructions.md` or `.github/instructions/` files.
Goal: keep what is true and useful, fix what is stale, cut what is noise, fill the gaps.
Audit is the full re-check. It does everything start does, with no caps, and adds the line check (A1 to A3). Only what the files or the session record already settle is skipped.

| Step | Same as start |
|---|---|
| Phases 0 and 1 | Yes: pre-flight, glossaries, the discovery wave (`scan.md`), confirmed sources |
| Phase 2 scan | Yes: every part, including `terms` and the source parts. Then compare the findings against the existing files |
| Question list and estimate | Yes: `questions.md` with every item, most important first, and the estimate |
| Phases 3 to 5 | Yes: purpose, every base area, glossary rounds, review page, deep dives |
| Done gate, `pause`, `finish`, `resume` | Yes. `state.md` keeps "Audit step" (A0 to A4) |
| Phases 6 to 8 | Yes, plus the audit counts in the PR body |

Then:
## A0. Read the record
If `docs/context-builder/` exists, read it first (`docs-home.md`): the last session, `gaps.md`, `sources.md`. Don't re-ask what a session settled. Open gaps become questions.

## A1. Inventory

List every context file with its line count:
```
find . \( -name AGENTS.md -o -name CLAUDE.md -o -name copilot-instructions.md -o -name '*.instructions.md' \
  -o -iname 'glossary.md' -o -iname 'terms.md' -o -path './docs/context-builder/*' \) \
  -not -path '*/node_modules/*' -not -path './.context-builder*' -not -path './.claude/skills/*' -not -path './.agents/*' | xargs wc -l
```
If the repo glossary has another name (`glossary.md`, section 1), add it to the list.
Also note `.claude/`, `.github/agents/`, `.github/skills/`, `.cursor/`, and any `docs/` the files link to.
The repo glossary and any glossary-like sections are part of the inventory (`glossary.md`, section 1). So is the shared glossary, if there is one.
True lines in `copilot-instructions.md` or `*.instructions.md` move into the right AGENTS.md; the old file keeps one line: "See AGENTS.md".
Write the list to `.context-builder/scan/inventory.md`.

## A2. Check every line

Split the files across subagents (one per area). For each line or rule, decide:

| Verdict | Test | Action |
|---|---|---|
| `ok` | Still true, not derivable from code, useful | keep |
| `incomplete` | Still true, but misses something new (a list of migrations without the newest one) | keep the line, ask what to add |
| `stale` | Path, script, package or pattern no longer exists, or the code now does something else | `stale_line` finding: "this is outdated, the truth is X?" |
| `derivable` | The agent can read it from code, lint, types or CI | propose to cut |
| `duplicate` | Same rule in a parent file or another file | keep it at the highest level where it is true |
| `conflict` | Contradicts another file, or a nested file contradicts the parent | question for the team. Contradicts live code: code wins, a `stale_line` with the fix (`findings.md`, "Code wins") |
| renamed in a Never line | A path or command in a "Never" or "Ask first" line was renamed or moved | its own question: "Same rule for `<new path>`?" Never carry the rule over on a guess |
| `unclear` | Vague ("write clean code"), or no way to act on it | propose to cut or ask for the concrete rule |
| `misplaced` | True only for one folder, but sits at root (or the reverse) | propose to move |

Also check:
- Size against the limits in `agents-md-rules.md`.
- Folders that deserve a nested file and have none (own build or tests, own conventions, risky code).
- Nested files that do not deserve to exist (fold them into the parent).
- Run `scripts/check-agents-md.mjs` for broken paths and scripts.
- Git history: what changed in the code since each file was last touched. Compare commits, never dates: `sha=$(git log -1 --format=%H -- <file>)`, then `git log --oneline $sha..HEAD -- <folder>` and `git diff --stat $sha..HEAD -- <folder>`.
- The glossary, every word: is the "In code" name or path still there, is the word still used, does a shared glossary now define it (then link, don't copy), does it clash with another file. Run the `terms` scan part (`scan.md`) and sort every word as in `glossary.md`, section 2. New, stale, shared and clashing words are asked in phase 3. No cap.

## A3. Show the audit

One table per file: line, verdict, proposed action, source.
Then build the full list (`question-bank.md`, "The full list") with:
- every `stale`, `incomplete`, `conflict`, `unclear`, `derivable`, `misplaced` and `duplicate` line, and every rename in a Never line, as a finding or a question;
- every scan finding the files don't already hold;
- purpose and every base area the files or the session record don't already answer;
- every open gap in `gaps.md`;
- every word that isn't known (`glossary.md`, section 3).
Show the estimate and run phases 3 to 5 as in start: questions in chat first, then the review page. The done gate applies. `pause`, `finish` and `resume` work the same way.

## A4. Write and test

Same as phases 6 to 8. In the PR body, list: lines kept, changed, cut, moved, and new files, with a count for each, and the coverage line (items planned, answered, sent to gaps; sources read and skipped).
