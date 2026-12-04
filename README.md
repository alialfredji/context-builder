# Context Builder

A skill that helps a team put what is in their heads into the repo, so coding agents can work in it like a teammate.
It scans the code, asks the team only what the code can't tell, and writes AGENTS.md files (root and nested) and a glossary in a PR.

Works in GitHub Copilot (VS Code and CLI) and Claude Code.

## Install

From the repo you want to work on:
```
npx skills add alialfredji/context-builder
```
This puts the skill in `.agents/skills/context-builder/` (Copilot reads it there) and `.claude/skills/context-builder/` (Claude Code).
Nothing else is added. Commit it: the run adds it to its PR, so re-runs and audits use the same version.

## Run

1. Pick a model. Any model works. For start and audit we recommend Claude Opus 5.5, GPT-6.2 Sol or GPT-6.2 Astra.
   - VS Code: model picker under the chat input.
   - Copilot CLI: `copilot --model claude-opus-5.5`
   - Claude Code: `/model opus`
2. Type the command. Only a person can start it; agents can't.

```
/context-builder setup                   first: is this machine ready? Exact steps for what's missing (1 min)
/context-builder start quick             build the context: a shorter session, same complete result
/context-builder start full              build the context: a longer session that digs into every item
/context-builder audit                   AGENTS.md files exist: the full re-check, everything start does plus every line
/context-builder resume                  continue a paused or stopped run from the exact next item
/context-builder add                     add new context quickly, the right way: something that happened, answers, a change (no scan)
/context-builder demo                    try it first: a sample repo with the skill installed, a sample review page, a cheat sheet (1 min)
/context-builder                         picks resume (open run), audit or start
/context-builder start quick https://<confluence page> ../other-repo docs/
```
Links and paths after the mode are read first. Without them, the repo and the sources setup saved are the only sources.

## What happens

1. **Checks.** Runs the setup checks quietly: one line if all is fine, the steps if not. States its model; if it isn't a recommended one, it adds a tip on how to switch and goes on. Clean git, new branch from `main` (or `master`), no worktree.
2. **Glossaries and sources.** Finds and reads the repo glossary and any shared glossary first. Reads what you gave it and what setup saved, then looks for more on its own.
3. **Scan.** First a discovery wave finds sources on its own (wiki links, ticket keys, dependencies, other repos, issues) and you confirm the list. Then many small subagents in parallel (Haiku and Sonnet) read commands, folders, conventions, 12 months of git history, CI, docs, the tracker, wiki trees, related repos, API contracts, infra, and every domain word, following links 3 hops deep. A coverage file says what was read and what was skipped, and why. Each finding is verified (proof) or inferred (guess).
4. **Questions.** After the scan it builds the full list, most important first, and shows an estimate for quick and full. No caps. Purpose and every domain word always, then what only people know: never-do, gotchas, invariants, other repos. Say `finish` any time: what's left becomes open gaps for `resume` or `add`. Say `pause` to stop and `resume` later, or `finish` to write the files now; what's left becomes open gaps.
5. **Confirm.** You accept, reject or fix the findings. Questions come first, in chat. Then what is left goes on a review page, served from your machine, in both speeds. What was answered live is shown as answered, never asked again. One button saves the decisions in the repo.
6. **Deep dive.** Every risky area, in both speeds (shorter in quick). Then the done gate: files are written only when every item is answered, marked not relevant, or a gap with who might know.
7. **Write.** Shows the file plan, then writes the AGENTS.md tree and `docs/`.
8. **Test.** Checks every path and command, then, if you want, blind questions (they may mix words, rules and commands) and a real ticket, the same in quick and full, each answered by a fresh subagent that only sees the new files.
9. **PR.** Commits only AGENTS.md files and `docs/`. Never merges.

New to it? `/context-builder demo` sets up a sample repo in a temp folder, where you play the team and try every step above without touching your own repo.

Working notes go in `.context-builder/`, which is never committed.
A short record (sources, sessions, open gaps) goes in `docs/context-builder/` and is committed.

## What you get

```
AGENTS.md                      purpose, commands, boundaries, related repos, where to look
<area>/AGENTS.md               only what is different in that folder
<area>/<sub>/AGENTS.md         as deep as needed, never repeating the parent
docs/glossary.md               every domain word, with example and counterexample (or the glossary file the repo already has)
docs/architecture.md           only if the team finds it useful
docs/decisions/*.md            only settled decisions with a non-obvious reason
docs/context-builder/          the skill's record: sources, sessions, open gaps
```

## Model

Works on any model. Recommended for start and audit: Claude Opus 5.5, GPT-6.2 Sol or GPT-6.2 Astra. They judge findings best.
`setup` and `add` are fine on smaller models.
The skill doesn't switch the model. In start and audit it names its model and, on another one, adds a one-line tip on how to switch. It never waits or blocks.

## Files

```
skills/context-builder/
  SKILL.md          the flow
  references/       setup, preflight, scan, findings, questions, glossary, AGENTS.md rules, audit, add, docs home, test
  assets/           review page, state template, audit workflow
  scripts/          render-review.mjs, merge-decisions.mjs, check-agents-md.mjs, setup.mjs
evals/              scenario evals for maintainers, not installed with the skill
```

## Monthly audit

`assets/audit-workflow.yml` is a GitHub Action. Copy it to `.github/workflows/agents-md-audit.yml`. Once a month it checks every path and command in the AGENTS.md files and opens one issue when something is stale.

## Evals (maintainers)

Before a release, run the scenario evals in `evals/` (see `evals/README.md`). They are not installed with the skill.
After each change, run the quick mode checks in `evals/modes/` (one Sonnet subagent per mode, about $2 to $4).
