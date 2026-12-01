# Prep mode

`/context-builder prep [links: tracker board, wiki space, repos]`
The driver runs it alone, a few days before the first session. 10 to 20 minutes. Nobody else needs to be there.
Goal: read what the team's tools already say, so the session confirms instead of asks.

Rules:
- Read only, everywhere. Never create, edit, comment on or move anything in the tracker, wiki or GitHub.
- Model check as in `references/preflight.md`, step 1. Skip the rest of the git step: no branch, no commit. Only add `.context-builder/` to `.git/info/exclude`.
- Source access as in `references/preflight.md`, step 3, only for the sources in play. A source you can't reach goes in "Not read", with the fix. Then go on without it.
- Output is one file, `docs/context-builder/prep.md`, left uncommitted. Setup commits it in its PR. If the driver runs setup on another machine, they copy the file over.
- Roles, never names, in the file. Team handles are fine.

## 1. Ask the driver (one round, at most 3 questions)

Suggest what you found, so the driver only confirms:
1. "Which tracker project and board does the team use?" Suggest from links in the README, PR titles, branch names (ticket key patterns) or the commit log.
2. "Which wiki space or pages?" Suggest from links in the repo.
3. "Which other repos belong to the same product?" Suggest from package names, CODEOWNERS team, the org's repos with similar names.
Also ask: "Is the wiki mostly current, partly stale, or often wrong?" Record the answer as the wiki's trust.

## 2. Collect, in parallel

Start one read-only background subagent per part, in one turn, like the scan (`references/scan.md`, "Fan out", same model table and subagent rules). Each writes its notes with proof (links, keys, paths) to `.context-builder/prep/<part>.md` and returns about 15 lines.

| Part | Model | Read | Collect |
|---|---|---|---|
| `tracker` | Mid | The board, active sprint, open epics in rank order, last 90 days of bugs, labels, components, ticket types | Product goal and current focus, top epics (one line each), bug clusters, real ticket keys as examples of the key format, domain words in ticket titles, roles that own epics |
| `wiki` | Mid | The named space or pages, plus a search for the repo and product names | Pages that explain purpose, words, architecture, decisions, onboarding. For each: last edited date, and whether it matches the code (spot-check 1 or 2 claims) |
| `github` | Small | This repo's README, CODEOWNERS, topics, last 20 merged PRs (titles only), releases; the related repos' READMEs and package names; who depends on whom (search the org for the package name) | Owners as team handles, related repos with how they connect, release rhythm, PR title pattern |

Use whatever tool is present: the tracker or wiki MCP, the GitHub MCP or `gh`. If a tool is missing, skip that part and say so.
No code scan here. Setup does that.

## 3. Judge and write

You (top model) read the notes, not only the summaries. Then:
- Keep only what helps the session: what the team must confirm, and what saves a question.
- Turn each claim into a confirm statement with its source: "The tracker says the current focus is X ([link]). Right?" These are what setup asks.
- Flag contradictions between sources (wiki says X, tracker or code says Y). Those are top questions.
- Wiki trust: if the driver said "often wrong", mark every wiki claim low trust. Setup never writes a line whose only source is a low-trust page without a person's OK.
- Keep it under about 100 lines.

## `docs/context-builder/prep.md` template

```markdown
# Prep (YYYY-MM-DD)

Read by the driver before the first session. Roles only. Setup turns "To confirm" into questions.

## Sources
| Source | Link | Read | Trust |
|---|---|---|---|
| Tracker board | <link> | yes | |
| Wiki space | <link> | yes | low (driver: often wrong) |
| Repo | <owner/repo> | yes | |

## Product
One line on what it is and who uses it. Source: <link>.
Current focus: <goal or top epics, one line each, with keys>.
Ticket key format: `<KEY>-1234`, for example <real key>. (Never invent a key.)

## Roles
| Role or team handle | Owns | Source |
|---|---|---|

## Related repos
| Repo | How it connects | Proof |
|---|---|---|

## Words seen
| Term | Where seen | Guess |
|---|---|---|

## To confirm in the session
1. The tracker says <claim> (<link>). Right?
2. The wiki says <claim>, but the code does <other> (<path>). Which is true now?

## Not read
| Source | Why | Fix |
|---|---|---|
```

## Hand off

Tell the driver, in a few lines: what was read, what wasn't and why, how many confirm items, and the next step: `/context-builder check` the day before, then `/context-builder setup` (or `audit`) in the session.
`.context-builder/prep/` is scratch. Leave it; setup may reuse the notes.
