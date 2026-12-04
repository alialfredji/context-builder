# Context files: what goes where

Follow this when writing or editing any context file.
Based on current guidance (Nov 2026: agents.md, GitHub, VS Code, Anthropic, ETH Zurich and Meta studies) and Ali's ai-native-kit templates.

## The principle

Always-loaded files (AGENTS.md) stay small and hold only what an agent would get wrong and cannot find in the code.
Longer knowledge goes in a few `docs/` files that agents open when AGENTS.md tells them "read when ...".
Everything the team confirmed gets written somewhere. If nobody would keep a line current, write it anyway and name who owns it, or put it in `docs/` instead of AGENTS.md.

## Which file does what

| File | Content |
|---|---|
| `AGENTS.md` (root) | The always-loaded rules. 50 to 150 lines. Read by Copilot (VS Code, CLI, cloud agent), Claude Code, Codex, Cursor |
| `<folder>/AGENTS.md` | Only what is true for that folder and below. 15 to 60 lines. As many as the tree needs (see Nesting) |
| `.github/copilot-instructions.md`, `.github/instructions/` | Never create. If they exist, move their true lines into the right AGENTS.md and leave one line: "See AGENTS.md" |
| `CLAUDE.md` (root) | Only `@AGENTS.md`, and only if someone uses Claude Code older than v2.1.277. Otherwise leave out (Copilot CLI may load AGENTS.md twice) |
| The repo glossary | All domain terms and invariants. `docs/glossary.md`, or the glossary file the repo already has (`glossary.md`, section 1). Never two |
| `docs/architecture.md` | Optional. One page: the parts, who owns state, how data flows, the boundaries. A Mermaid diagram as text. Only what the team confirmed |
| `docs/decisions/<title>.md` | Only settled decisions with a reason that isn't obvious. As many as the team settled |
| `docs/howto/<task>.md` | When the team gives the steps for a recurring task in the session. Otherwise note the task on the gaps list |

What kind of context goes where:

| Context | Where |
|---|---|
| Commands, verify-before-done | Root Commands |
| Conventions that differ from defaults | Root or nested Conventions, each with an example file. If a linter could enforce it, propose a lint rule instead |
| Gotchas, silent wrong output | Root or nested Gotchas |
| Invariants (units, coordinates, tolerances, business rules) | 3 to 5 that bite in root Invariants, all in the repo glossary |
| Domain words | Root Domain words: 3 to 5 that bite, then a pointer. All in the repo glossary. Never repeat the glossary in AGENTS.md. Words from a shared glossary: link to it, don't copy (`glossary.md`, section 4) |
| Other repos of the product | Root Related repos (an agent in this repo can't see the others) |
| Settled decisions, migrations in progress | One line each in root Settled decisions, link to `docs/decisions/` if long |
| Architecture | Root Where to look (a short table). `docs/architecture.md` only if confirmed |
| Security, privacy | Root Boundaries. Org-wide basics belong in Copilot organization instructions, not in every repo |
| Performance budgets | Root Gotchas, or the nested file of the hot folder |
| UX, accessibility, design system | Nested AGENTS.md in the UI folder, pointing to the design system docs |
| Confluence, Figma, Jira pages | Root Docs index with "read when". Copy every line agents must always know into the repo, since many agents can't open Confluence |
| Testing strategy | Root Commands and Boundaries (Always). Test rules for one area in that folder's AGENTS.md |
| Who to ask | One line with team handles or the support channel, never personal names |

## Rules

1. AGENTS.md is the single source of truth. Other tool files only point to it.
2. Every line must pass: would the agent get this wrong without it, and can it not find it in the code? If not, cut it.
3. Root 50 to 150 lines. Nested 15 to 60. Hard stop at 200. The lower numbers are a guide: a short file with only confirmed lines is fine (for example after `finish`). Never pad. Over a limit: move lines to a nested AGENTS.md or a `docs/` file with a "read when" pointer. Never drop a line the team confirmed to fit a limit.
4. Commands first, exact, with flags. Include "test one file" and "typecheck". Only commands that were run and passed, or that the team confirmed.
5. No directory tree, no dependency list, no general overview. A short "Where to look" table for non-obvious places is fine.
6. Boundaries in three lists: Always, Ask first, Never. "Ask first" and "Never" hold only what the team said or picked. Nothing from the scan alone. The same goes for any line that starts with "Never", including Gotchas: a scan finding says what happens ("`deploy.sh` skips approval"), not "Never ...".
7. Point, don't paste. Link docs with one line "read when ...". No pasted code longer than 5 lines.
8. Nest as deep as the context needs (see Nesting). A folder gets its own file when it has something an agent would get wrong there and nowhere else.
9. Nested files add or narrow. They never repeat or contradict the parent. Start with "Root rules apply. This folder adds:".
10. Put each rule at the highest level where it is true for everything below, and only there.
11. Rules that must hold 100% belong in tooling (lint, types, CI, hooks). The file may name the command.
12. Plain words, short bullets. No IMPORTANT or MUST stacking, no persona text.
13. Every `docs/` file is linked from AGENTS.md with "read when ...". Except `docs/context-builder/`: the skill's own record, not for coding agents (`docs-home.md`).
14. Each file ends with a "Keep this file current" line that names when to update it.
15. No local finding IDs (F001, Q001) and no personal names.


## Nesting

The AGENTS.md files form a tree. An agent reads the root plus every AGENTS.md on the path to the file it edits, so each level only adds.
Goal: every folder an agent may work in is covered by the files on its path, with nothing repeated.

How to plan it (phase 2 maps the tree, phase 6 shows the plan):
1. Walk the tree top-down: root, then apps and packages, then the main areas inside them (for example `src/core`, `src/3d`, `infrastructure/stacks`).
2. A folder gets its own file if it has any of: its own build, test or deploy commands; its own conventions or patterns; its own domain words or invariants; risky code (money, data, prod, geometry, security); mistakes people or agents made there.
3. Put each rule at the highest folder where it is true for everything below, and only there.
4. No file for a folder that would only repeat its parent or describe what the code shows. Merge thin siblings into the parent with a line like "In `x/`: ...".
5. Show the plan as a tree with one line per file before writing.

## Root `AGENTS.md` skeleton

```markdown
# <Repo name>

<One sentence: what this is and who uses it.>

## Commands
- Install: `<cmd>`
- Dev: `<cmd>`
- Typecheck: `<cmd>`
- Lint: `<cmd>`
- Test one file: `<cmd> <path>`
- Test all: `<cmd>`
Run typecheck and the tests for touched files before you say a task is done. Show the output.

## Conventions (only where we differ from defaults)
- <Rule>. Example: `<path>`

## Gotchas
- <Trap>, and what to do instead.

## Invariants
- <Rule that must always hold>. Enforced in `<path>` (or: not enforced, be careful).
- All invariants: `<repo glossary path>`.

## Domain words
- **<Term>**: <meaning here>. Code: `<path or type>`. Not the same as <term>.
- All terms: `<repo glossary path>`.

## Related repos
| Repo | Role | Contract | Changes together with |
|---|---|---|---|
| <owner/repo> | <upstream/downstream, what it does> | <package, API, version> | <when both must change, in which order> |

## Settled decisions
- <Decision> (reason in `docs/decisions/<title>.md`). Don't reopen without asking the team.
- Migration in progress: new code uses <new>, not <old>.

## Where to look
| Task | Start here |
|---|---|
| <non-obvious task> | `<path>` |

## Docs (read when relevant)
- `docs/architecture.md`: read before changing how <A> and <B> talk.
- <Confluence page link>: read when <situation>. Needs the Atlassian MCP.

## Boundaries
- Always: <...>
- Ask first: <new dependency, public API change, file format, translations, assets>
- Never: <edit generated folder, commit secrets, run deploy>

## Who to ask
<roles or team handles, and the support channel>

## Keep this file current
Update in the same PR when you change scripts, folders, or a rule above.
To add new context (something that happened, a rule, a word), run `/context-builder add` instead of editing these files by hand. It puts it in the right place.
```

## Nested `<folder>/AGENTS.md` skeleton

```markdown
# <folder>: <one-line purpose>

Root rules apply. This folder adds:

## Commands (only if different from root)
## Conventions here
## Gotchas
## Boundaries
## Read when relevant

## Keep this file current
Update in the same PR when you change <the thing this file describes>.
```

## `docs/glossary.md` template

Keep the existing file's name and place if the repo has one. The size limits for AGENTS.md don't apply to the glossary.

```markdown
# Glossary

Words that change behaviour.
Shared glossary: <where it lives and how to load it>. Same meaning as there: <WORD>, <WORD>. (Leave out if there is none.)

| Term | Meaning here | In code | Not the same as | Example | Counterexample | Source |
|---|---|---|---|---|---|---|

## Invariants
Rules that must always hold. Each one can be proven false by a test.
| Rule | Where enforced | Test |
|---|---|---|

Open words, don't guess: <WORD>, <WORD>. See `docs/context-builder/gaps.md`. (Leave out if there are none.)
```
Open words get no row here. Their details live in `docs/context-builder/gaps.md`, so there is one list; the last line only names them.

## `docs/decisions/<title>.md` template

```markdown
# <Decision as a short sentence>
Status: settled (YYYY-MM-DD).
## Why
## Alternatives we dropped
## What this means for new code
```

## Before you finish

- Count lines of every file against the limits.
- Run `scripts/check-agents-md.mjs`. Every path and script must exist.
- Read each line once more with rule 2.
