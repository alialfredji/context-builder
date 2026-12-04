# Scan

Goal: find everything the code, CI and the named sources can tell, so the team only spends time on what is in their heads.
All scan work is read-only. Never install, build into tracked folders, or change files outside `.context-builder/`.

## Fan out: many small subagents, in parallel

Speed comes from running the parts at the same time on cheap models. The main session (top model) only plans, merges, asks and writes.

- Start all parts in **one turn**, as background subagents, so they run in parallel. Copilot: the `task` tool with `mode: background`. Claude Code: the Agent tool with `run_in_background`.
- Start the code-only parts right after phase 0, so they run while the person answers the first questions.
- Big repo: split further, one subagent per top-level package or area for `structure` and `conventions`.
- Each subagent gets: its part, the repo path, the findings format from `findings.md`, and the rules below (read-only, write every fact with proof to the notes file, return a short summary). Subagents do not see this chat; put everything in the task text.
- While they run, keep talking to the user. Merge results as they arrive.

### Small models collect, the top model decides

Subagents gather facts with proof. They never decide what matters and never drop things for being "unimportant". The main session (top model) reads their notes and does the judging.

| Job | Who | Copilot `task` tool (`model`) | Claude Code Agent tool (`model`) |
|---|---|---|---|
| Collect facts: files, configs, scripts, commands, CI steps, git log, docs list, TODO/HACK/"do not" lines. Also lookups during the questions ("look in the code", checking an answer in the code) | Small | `claude-haiku-5.5` (agent type `general-purpose`, because it must write its notes file) | `haiku` |
| Read and weigh a lot of text: conventions per package, Jira and Confluence, related repos | Mid | `claude-sonnet-5.5` (agent type `general-purpose`) | `sonnet` |
| Blind test in phase 7 (a fresh agent that only sees the new files) | Mid | `claude-sonnet-5.5` | `sonnet` |
| Judge: contradictions, migrations in progress, repeated mistakes, stale docs, danger zones; pick the findings; spot-check proof; ask; write | Top | main session, never delegated | main session |

Rules for subagents:
- Read every file in full. If the tool shortens long output, read it in parts (line ranges), once. Don't re-read the same file whole.
- Write notes with the file tool to `.context-builder/scan/<part>.md` only. Never write to `/dev/stdout`, `/tmp` or any path outside the repo: Copilot asks the user for path access each time.
- Always write the notes file, even if there is little to say. A part without a notes file is not done; the main session asks it again.
- Write **every** fact with its proof (`path:line`, `ran: cmd -> result`, `git: <sha> subject`) to `.context-builder/scan/<part>.md`. No ranking, no cutting.
- Return a short summary: counts, and anything that looked odd (a doc that disagrees with code, a revert, a "do not" comment). Odd things are flagged, not judged.
- Say "read" or "ran" only for what was really read or run. Anything else is "guess".

Rules for the main session:
- Read the notes files, not only the summaries. Do the judging yourself.
- Before a fact becomes a hard rule (never, ask first, must always hold), open its proof yourself. Spot-check a few of the rest.
- Keep every finding that has evidence in `findings.json`. Merge duplicates; never cut for count. Glossary words are not findings and have no cap either.
- Don't read the repo yourself for lookups; send a small subagent with a precise question and read its answer.

If a model is not available, leave `model` unset (the tool picks its default small model). Never give a scan job to the top model. On Auto, subagents may ignore `model`, so the scan can cost more.

| Part | Look at | Output |
|---|---|---|
| `commands` | package.json scripts, Makefile, task runners, CI workflow steps, `.nvmrc`, engines, Dockerfiles, `.env.example`, git hooks (`.husky/`, `lefthook.yml`, `core.hooksPath`, non-sample files in `.git/hooks/`) | Install, dev, build, lint, typecheck, unit test, one test file, e2e. Which need env vars, services, VPN, logins. Each git hook: when it runs (before commit, before push) and what it needs (a token, network, a service), so phase 8 can warn before pushing. Run only lint, typecheck and one unit test file, one at a time, and record pass or fail and time. Never install, never run e2e or anything that needs a service. If dependencies are missing, say so; never pretend a test passed. Afterwards `git status` must be clean again |
| `structure` | top folders, workspaces, packages, entry points, generated or vendored folders, build output folders (`lib/`, `dist/`, `build/`, `out/`, compiled `.js` next to `.ts`; note if committed or ignored), import graph between packages | A map of modules, candidates for nested AGENTS.md, folders that must not be edited. Each build output folder is a "not the source of truth" candidate: which source folder it is built from and by which script |
| `conventions` | lint and format configs, tsconfig, editorconfig, 3 recent typical files per area, test file layout | Only rules that differ from framework defaults, each with a golden example file |
| `git` | last 100 commit subjects (flag reverts and "fix" chains, the main session judges them), branch names of last 30 PRs, PR template, last 15 merged PR bodies, last 50 review comments, CODEOWNERS, branch protection if visible | Commit format, branch naming, PR body pattern, top review topics. If commits carry ticket keys, record the format (for example `ABC-123: subject`) and how often it is used, never a key to reuse |
| `ci-release` | `.github/workflows`, release scripts, changelog, tags, environments | How code reaches users, who triggers it, what CI enforces (so it needs no prose) |
| `docs` | README files, `docs/`, ADRs, existing AGENTS.md or CLAUDE.md or copilot-instructions, comments with TODO or HACK or "do not" | What is written, what looks stale, links to Confluence |
| `terms` (always, both speeds) | Names of types, enums, constants, folders, packages, tables and API fields; ticket titles and labels; wiki pages; README files and `docs/`; comments; the repo glossary, glossary-like sections, and the shared glossary copy in `.context-builder/shared-glossary/` | Every candidate word with where it was seen, a best guess if the code or a doc gives one, whether it is in the repo or shared glossary, and clashes (`glossary.md`, section 2). Notes go to `scan/terms.md`. No cap |
| `atlassian` (only if named) | Jira: the board, active sprint, open epics in rank order, last 90 days of bugs, labels, components, ticket types. Confluence: the pages and spaces the team named, plus search for the repo and product names. Read only | Product goal and current focus, top epics (one line each), bug clusters, real ticket keys (the key format only, never one to reuse), domain words in titles, decisions with reasons. For each wiki page: last edited date, and whether 1 or 2 of its claims match the code. The main session turns claims into confirm findings with the link as evidence |
| `related-repos` (only if named) | Each related repo's README, package name, who depends on whom (search for the package name) | How the repos connect, what must change together |

## What to collect

- **Domain terms**: words in code, tickets and docs that a newcomer would not know. For each: where it appears (`path:line`) and a best guess, if the code gives one. Every part passes the words it sees to the `terms` notes. They feed the glossary rounds (`glossary.md`).
- **Contradictions**: docs say X, code does Y. Two folders do the same thing in different ways. These are top questions.
- **Migrations in progress**: old and new patterns side by side. Ask which way new code should go.
- **Danger zones**: generated code, build output, public APIs, file formats, translation keys, shared assets, anything consumers depend on.

Don't collect hotspots or churn ("`types.ts` changes often"). Teams find them low value and they cost review time. Use git history only for reverts, fix chains, conventions and ticket format.
- **Repeated mistakes**: reverts, "fix the fix" commits, bug tickets that come back, review comments that repeat.

## Size budget

Notes files have no cap. Summaries back to the main session stay short (about 15 lines per part).
- Quick and full: all parts, in parallel, split per area in big repos. Speed changes how the session asks, never how much the scan reads.
More subagents is fine. Cost comes from the top model reading raw files and from showing too many findings, not from small subagents.
Every finding goes on the full list (`question-bank.md`, "The full list"). Quick confirms verified ones in bulk, so a long list stays fast.
