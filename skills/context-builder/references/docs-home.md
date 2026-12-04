# docs/context-builder/: the skill's home in the repo

The skill keeps a short, committed record in the target repo, so the next run, an audit or a quick add starts from what the team already said.

| Folder | Committed | Holds |
|---|---|---|
| `docs/context-builder/` | Yes | The record: sources, sessions, open gaps. Short |
| `.agents/skills/context-builder/` | Yes | The installed skill, so re-runs and audits use the same version. Nothing else goes in it |
| `.context-builder/` | Never | Scratch for one run: scan notes, findings, review page, decisions, answers, state |

## Layout

```
docs/context-builder/
  sources.md               the team's sources, written by setup
  gaps.md                  open items, with who might know
  sessions/<yyyy-mm-dd>.md one file per run day: answers, decisions, test scores
```

These files are the skill's record, not context for coding agents. Don't link them from AGENTS.md (rule 13 of `agents-md-rules.md` does not apply here) and don't count them in the size limits.

## What gets written when

| Mode | Reads first | Writes |
|---|---|---|
| `setup` | `sources.md` if it exists | `sources.md` (uncommitted; start or audit commits it) |
| `start` | `sources.md`, `gaps.md`, the repo glossary, the shared glossary | Nothing here during the run: gaps collect in `.context-builder/gaps.md`. In phase 6 they are copied into `gaps.md` (next to the rows already there), and `sessions/<date>.md` is written |
| `audit` | Last session file, `gaps.md`, `sources.md`, the repo glossary, the shared glossary | Same as start |
| `add` | `gaps.md`, last session file, the repo glossary, the shared glossary | Edits `gaps.md`, adds a section to `sessions/<today>.md` |
| `resume` | `.context-builder/state.md`, then `gaps.md`, the repo glossary, the shared glossary | Same as the mode it resumes |

Every mode also reads the repo glossary and any shared glossary first (`glossary.md`, section 1).
"Reads first" means before any scan or question. Don't ask again what a session file already answered. If an answer looks out of date (the code changed since), ask it as a confirm question: "In <date> the team said X. Still true?"

Commit `docs/context-builder/` with the AGENTS.md files, in the same PR.
Commit the skill folder in the same PR too, as its own commit (subject in the repo's own style, for example `Add context-builder skill v<version>`), if it isn't tracked yet. Commit `skills-lock.json` with it if the installer wrote one. Never put run files (decisions, downloads, notes) in the skill folder.

## Rules for every file here

- Short lines, facts only. Link to the PR for detail. The session file lists every item still open; never cut it to save space.
- No names of people. Roles only, and only if useful.
- No secrets, tokens, customer data, chat transcripts or pasted tool output.
- No local IDs (F001, Q004). Name things by topic.
- Facts only from the run: what was asked, what was answered, what was written where.

## `gaps.md`

One table of what is still open. A row leaves the table when it is answered and written (by `add` or a run). The session file says where it went.

```markdown
# Open gaps

Things the team could not answer yet. Answer them with `/context-builder add`.

| Topic | Question | Why open | Who might know | Would go in | Since |
|---|---|---|---|---|---|
| Retry limit | Why do payment retries stop after 3? | Nobody knew in the session | Devs who built the payment client | `src/payments/AGENTS.md` Gotchas | 2026-12-01 |
| Glossary | What do "slot" and "hold" mean here? | Nobody in the session knew | Whoever writes the specs | `docs/glossary.md` | 2026-12-01 |
```

- One question per row. Split a list of terms into one row per term only if they need different people; else one row, terms as a list.
- "Who might know" is a role or a team, never a name.
- "Would go in" is the planned file and section, so `add` can place the answer fast.
- Process items (a source that wasn't read, a deep dive not done, a test not run) go in the session file, not here. `gaps.md` is only for knowledge. `finish` sorts open items the same way (SKILL.md, "`finish`").
- Open glossary terms live here, not in a second list in the repo glossary. If the glossary already has an "Open terms" table, move its rows here once. The glossary keeps confirmed terms, plus one short "Open words" line that points here, so agents don't guess them (`glossary.md`, section 4).

## `sessions/<yyyy-mm-dd>.md`

One file per day. A second run the same day adds a section to the same file. `add` adds an "Added" section.

```markdown
# Session 2026-12-01

Mode: start, full. Skill: v0.9.0. Tool: Copilot CLI, Claude Opus 5.5. Sittings: 2 (95 min in total). Finished early: no.
Took part: 5 people.
PR: <link>

## Sources
Found 14 (named 3, discovered 11), read 12, links followed 3 hops. Short copy of `.context-builder/scan/coverage.md`:
| Source | How found | Read | Trust |
|---|---|---|---|
| Wiki space <link> | README link | yes, 42 pages | low (the team said it is often wrong) |
| Tracker board <link> | ticket keys in commits | no (MCP not loaded) | |
| Chat channel <link> | named by the team | pasted by the team | |

## Answers
- Amounts: always in cents, never in units. Written to `AGENTS.md` Invariants, `docs/glossary.md`.
- Dependencies: a new dependency needs an OK. Nothing else is "ask first". Written to `AGENTS.md` Boundaries.
- Agents got wrong: stated a root cause with confidence, cost a day. Written to `AGENTS.md` Gotchas.

## Findings
64 shown. Accepted 58, fixed 4, wrong 2. Fixed ones:
- Schema version: bump when you remove a field, not when you add one.

## Test
Blind questions: 2 right, 1 partly ("why" question; the reason isn't written down). Ticket test: not run.

## Coverage
List: 52 items planned, 48 answered, 4 sent to gaps. Words: 31 found, 31 decided.

## Still open
4 rows added to `gaps.md`. Continue with `/context-builder resume`, or answer them with `/context-builder add`.
```

`add` appends:

```markdown
## Added (quick add, from PR <link> open questions)
- Glossary: "hold" defined. Written to `docs/glossary.md`. Gap closed.
- Retry limit: the limit comes from the provider; the reason for 3 is still unknown. Gap updated.
```

## `sources.md`

Written by `/context-builder setup` (`scripts/setup.mjs --save`): Jira projects, Confluence spaces, other repos, shared repos, and any other source type (chat channels, drive folders, design files, dashboards, specs), with access yes or no. People may edit it and add any row.
Start and audit read it in phase 1 and don't ask for those sources again. Their discovery wave still looks for more (`scan.md`). At the end of a run, add the confirmed sources the file doesn't have yet, so the next run starts from them. Older repos may still have a `prep.md` from v0.6; read it the same way.
