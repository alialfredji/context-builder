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

## What to tell your team

- An agent reads our code, docs, Jira and Confluence before the session.
- In the session it only asks what it can't find there: what our words mean, what must never happen, what trips people up.
- What the code shows, it takes as right. We don't spend time on that.
- Questions come one part of the product at a time, with links to where it found things, so we can look before we answer.
- At the end it writes AGENTS.md files and a glossary as a PR. Our coding agents read them, so they stop guessing.

## How to run a session

**New team (no AGENTS.md yet)**
1. Once per machine: `/context-builder setup`. It checks the tools and the access to GitHub, Jira and Confluence.
2. Before the session, alone (the day before, or an hour before): `/context-builder start prep <links to Jira, wiki, other repos>`. It confirms the sources with you, runs the scan and builds the question list. It stops when the list is ready.
3. The session, with the team: `/context-builder resume`. The first question comes at once. Say `pause` to stop, `finish` to write what you have.

**Established team (AGENTS.md files exist)**
1. Before the session, alone: `/context-builder audit prep <links>`. Same as above, plus a check of every line in the existing files.
2. The session, with the team: `/context-builder resume`.
3. Later, for one new fact or an answer to an open gap: `/context-builder add`.

No time to prep? Run `start` or `audit` in the session. The first questions come while the scan runs.

## Run

1. Pick a model. Any model works. For start and audit we recommend Claude Opus 5.5, GPT-6.2 Sol or GPT-6.2 Astra.
   - VS Code: model picker under the chat input.
   - Copilot CLI: `copilot --model claude-opus-5.5`
   - Claude Code: `/model opus`
2. Type the command. Only a person can start it; agents can't.

```
/context-builder setup                   first: is this machine ready? Exact steps for what's missing (1 min)
/context-builder start prep              before the session, alone: scan and build the list, then stop (the team starts with resume)
/context-builder audit prep              the same for a repo that has AGENTS.md files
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

1. **Checks.** Tools, access and a clean git branch.
2. **Scan.** Small subagents read the code, history, CI, docs, tracker and wiki. Each finding is marked as proof or guess.
3. **Questions.** One area at a time, each linked to where the fact was found. Say `pause` or `finish` any time.
4. **Confirm.** You accept, reject or fix the findings on a review page served from your machine.
5. **Write, test, PR.** Writes the AGENTS.md tree and `docs/`, checks every path and command, and opens a PR. Never merges.

Full step-by-step: [docs/how-it-works.md](docs/how-it-works.md).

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

## License

[MIT](LICENSE)
