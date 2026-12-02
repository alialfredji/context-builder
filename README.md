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

1. Pick a model. Any model works. For setup and audit we recommend Claude Opus 5.5, GPT-6.2 Sol or GPT-6.2 Astra.
   - VS Code: model picker under the chat input.
   - Copilot CLI: `copilot --model claude-opus-5.5`
   - Claude Code: `/model opus`
2. Type the command. Only a person can start it; agents can't.

```
/context-builder                         picks setup or audit, asks the rest
/context-builder setup quick             new repo, 1 or 2 people, 15 to 30 min
/context-builder setup full              new repo, a team session, 60 to 90 min
/context-builder audit                   AGENTS.md files exist, clean them up
/context-builder add                     answers after a session, or after a change
/context-builder check                   the day before: what to fix first, with install steps for your tool and computer
/context-builder prep                    days before: reads tracker, wiki, repos (driver alone)
/context-builder resume                  continue a stopped run
/context-builder setup quick https://<confluence page> ../other-repo docs/
```
Links and paths after the mode are read first. Without them, the repo is the only source.

## What happens

1. **Checks.** States its model. In setup and audit, if it isn't a recommended model, it adds a tip on how to switch and goes on. Clean git, new branch from `main` (or `master`), no worktree.
2. **Sources.** Reads what you gave it, asks where else knowledge lives.
3. **Scan.** Many small subagents in parallel (Haiku and Sonnet) read commands, folders, conventions, git history, CI, docs. Each finding is verified (proof) or inferred (guess).
4. **Questions.** Purpose and domain words always, then what only people know: never-do, gotchas, invariants, other repos.
5. **Confirm.** You accept, reject or fix the findings. Quick: in chat. Full: a review page for the whole team, served from your machine. What was answered live is shown as answered, never asked again. One button saves the decisions in the repo.
6. **Deep dive.** Optional, full only.
7. **Write.** Shows the file plan, then writes the AGENTS.md tree and `docs/`.
8. **Test.** Checks every path and command, then blind questions, each answered by a fresh subagent that only sees the new files.
9. **PR.** Commits only AGENTS.md files and `docs/`. Never merges.

Working notes go in `.context-builder/`, which is never committed.
A short record (prep, sessions, open gaps) goes in `docs/context-builder/` and is committed.

## What you get

```
AGENTS.md                      purpose, commands, boundaries, related repos, where to look
<area>/AGENTS.md               only what is different in that folder
<area>/<sub>/AGENTS.md         as deep as needed, never repeating the parent
docs/glossary.md               domain words with example and counterexample
docs/architecture.md           only if the team finds it useful
docs/decisions/*.md            only settled decisions with a non-obvious reason
docs/context-builder/          the skill's record: prep, sessions, open gaps
```

## Model

Works on any model. Recommended for setup and audit: Claude Opus 5.5, GPT-6.2 Sol or GPT-6.2 Astra. They judge findings best.
`check`, `prep` and `add` are fine on smaller models.
The skill doesn't switch the model. In setup and audit it names its model and, on another one, adds a one-line tip on how to switch. It never waits or blocks.

## Files

```
skills/context-builder/
  SKILL.md          the flow
  references/       preflight, check, prep, scan, findings, questions, AGENTS.md rules, audit, add, docs home, test
  assets/           review page, state template, audit workflow
  scripts/          render-review.mjs, merge-decisions.mjs, check-agents-md.mjs, check.mjs
evals/              scenario evals for maintainers, not installed with the skill
```

## Monthly audit

`assets/audit-workflow.yml` is a GitHub Action. Copy it to `.github/workflows/agents-md-audit.yml`. Once a month it checks every path and command in the AGENTS.md files and opens one issue when something is stale.

## Evals (maintainers)

Before a release, run the scenario evals in `evals/` (see `evals/README.md`). They are not installed with the skill.
