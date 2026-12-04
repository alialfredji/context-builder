# Audit mode

Use when the repo already has AGENTS.md, CLAUDE.md, `.github/copilot-instructions.md` or `.github/instructions/` files.
Goal: keep what is true and useful, fix what is stale, cut what is noise, fill the gaps.

Phases 0 and 1 are the same as start. Then:
## A0. Read the record
If `docs/context-builder/` exists, read it first (`docs-home.md`): the last session, `gaps.md`, `sources.md`. Don't re-ask what a session settled. Open gaps become questions.

## A1. Inventory

List every context file with its line count:
```
find . -name AGENTS.md -o -name CLAUDE.md -o -name copilot-instructions.md -o -name '*.instructions.md' | grep -v node_modules
```
Also note `.claude/`, `.github/agents/`, `.github/skills/`, `.cursor/`, and any `docs/` the files link to.
The repo glossary and any glossary-like sections are part of the inventory (`glossary.md`, section 1). So is the shared glossary, if there is one.
True lines in `copilot-instructions.md` or `*.instructions.md` move into the right AGENTS.md; the old file keeps one line: "See AGENTS.md".
Write the list to `.context-builder/scan/inventory.md`.

## A2. Check every line

Split the files across subagents (one per area). For each line or rule, decide:

| Verdict | Test | Action |
|---|---|---|
| `ok` | Still true, not derivable from code, useful | keep |
| `stale` | Path, script, package or pattern no longer exists, or the code now does something else | `stale_line` finding: "this is outdated, the truth is X?" |
| `derivable` | The agent can read it from code, lint, types or CI | propose to cut |
| `duplicate` | Same rule in a parent file or another file | keep it at the highest level where it is true |
| `conflict` | Contradicts code, another file, or a nested file contradicts the parent | question for the team |
| `unclear` | Vague ("write clean code"), or no way to act on it | propose to cut or ask for the concrete rule |
| `misplaced` | True only for one folder, but sits at root (or the reverse) | propose to move |

Also check:
- Size against the limits in `agents-md-rules.md`.
- Folders that deserve a nested file and have none (own build or tests, own conventions, risky code).
- Nested files that do not deserve to exist (fold them into the parent).
- Run `scripts/check-agents-md.mjs` for broken paths and scripts.
- Git history: what changed in the code since each file was last touched (`git log -1 --format=%cs -- <file>` against the folder's latest commits).
- The glossary, every word: is the "In code" name or path still there, is the word still used, does a shared glossary now define it (then link, don't copy), does it clash with another file. Run the `terms` scan part (`scan.md`) and sort every word as in `glossary.md`, section 2. New, stale, shared and clashing words are asked in phase 3. No cap.

## A3. Show the audit

One table per file: line, verdict, proposed action, source.
Then turn every `stale`, `conflict` and `unclear` line into a finding or a question in `findings.json`, render the review page, and run phases 3 to 5 as in start, but only for these, for the gaps found, and for every word that isn't known (`glossary.md`, section 3).

## A4. Write and test

Same as phases 6 to 8. In the PR body, list: lines kept, changed, cut, moved, and new files, with a count for each.
