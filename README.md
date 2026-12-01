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

1. Pick a top model: Claude Opus 5.5, GPT-6.2 Sol or GPT-6.2 Astra. Not Auto.
   - VS Code: model picker under the chat input.
   - Copilot CLI: `copilot --model claude-opus-5.5`
   - Claude Code: the skill switches to Opus by itself.
2. Type the command. Only a person can start it; agents can't.

```
/context-builder                         picks setup or audit, asks the rest
/context-builder setup quick             new repo, 1 or 2 people, 15 to 30 min
/context-builder setup full              new repo, a team session, 60 to 90 min
/context-builder audit                   AGENTS.md files exist, clean them up
/context-builder add                     answers after a session, or after a change
/context-builder check                   the day before: model, git, gh, MCP, settings
/context-builder prep                    days before: reads tracker, wiki, repos (driver alone)
/context-builder resume                  continue a stopped run
/context-builder setup quick https://<confluence page> ../other-repo docs/
```
Links and paths after the mode are read first. Without them, the repo is the only source.

## What happens

1. **Checks.** States its model. If it isn't a top model, it shows the list and waits until you switch, then checks again. Clean git, new branch from `main` (or `master`), no worktree.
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

The skill only runs on Claude Opus 5.5, GPT-6.2 Sol or GPT-6.2 Astra.
Claude Code honours the skill's `model: opus`. Copilot ignores a skill's model (tested in Copilot CLI 1.0.117), so the skill checks its own model ID first. On another model it shows the allowed list, waits for you to switch, and checks again.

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
