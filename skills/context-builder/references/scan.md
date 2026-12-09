# Scan

Goal: find everything the code, CI and every source around the repo can tell, so the team only spends time on what is in their heads.
Don't wait for people to name sources. Find them, show the list, and let people add or remove (see "Discovery wave").
All scan work is read-only. Never install, build into tracked folders, or change files outside `.context-builder/`.

## Fan out: many small subagents, in parallel

Speed comes from running the parts at the same time on cheap models. The main session (top model) only plans, merges, asks and writes.

- Start all parts in **one turn**, as background subagents, so they run in parallel. Copilot: the `task` tool with `mode: background`. Claude Code: the Agent tool with `run_in_background`.
- Start the discovery wave and the code-only parts right after phase 0, so they run while the person answers the first questions. Start the `docs` part first: the first rounds use it (SKILL.md, "Start at once").
- Big repo: split further, one subagent per top-level package or area for `structure` and `conventions`.
- Each subagent gets: its part, the repo path, the findings format from `findings.md`, and the rules below (read-only, write every fact with proof to the notes file, return a short summary). Subagents do not see this chat; put everything in the task text.
- While they run, keep talking to the user. Merge results as they arrive.

### Small models collect, the top model decides

Subagents gather facts with proof. They never decide what matters and never drop things for being "unimportant". The main session (top model) reads their notes and does the judging.

| Job | Who | Copilot `task` tool (`model`) | Claude Code Agent tool (`model`) |
|---|---|---|---|
| Collect facts: files, configs, scripts, commands, CI steps, git log, docs list, TODO/HACK/"do not" lines. Also lookups during the questions ("look in the code", checking an answer in the code) | Small | `claude-haiku-5.5` (agent type `general-purpose`, because it must write its notes file) | `haiku` |
| Read and weigh a lot of text: one big wiki subtree, a long epic with its comments, conventions of a large package | Mid | `claude-sonnet-5.5` (agent type `general-purpose`) | `sonnet` |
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

Cost: depth comes from more small subagents, each with a narrow job, never from the top model reading more. All collecting runs on the small model; the mid model only for one big read at a time. The top model reads the notes and `coverage.md`, and judges.

**Ask before a big scan.** After discovery, count the subagents the scan and the link waves will start. Above about 50, stop and ask the person running the session, as its own message:
"This scan will start about <N> small agents (<parts and counts>). That uses a lot of tokens. Go on, go on with less (say which sources to skip), or any comments?"
Start them only after an OK. Note the answer in `state.md`. If a later link wave would pass the next 50, ask again.

## Discovery wave (both speeds, start and audit)

Small subagents find sources on their own. One subagent per signal, all in one turn:

| Signal | Look at | Found source |
|---|---|---|
| Links | README files, `docs/`, ADRs, code comments, CI files, PR template, package metadata (`homepage`, `repository`, `bugs`) | Wiki pages, other repos, dashboards, specs, design files |
| Ticket keys | Commit subjects, branch names, PR titles of the last 12 months | The tracker project (for example `ABC-123` → project `ABC`), its board and epics |
| Dependencies | Internal packages in manifests (`package.json`, `pyproject.toml`, `go.mod`, `*.csproj`, others), Git URLs, container images, CI that checks out or triggers other repos, API clients | Related repos, upstream and downstream. Shared CI, tooling and infra repos too, marked "shared" |
| Owners | CODEOWNERS, team handles in docs | Teams and their spaces (no names of people) |
| Wiki search | The repo name, package names, product name (Atlassian MCP or the tool there is) | Wiki spaces and page trees |
| GitHub | Issues, discussions, the wiki, releases (`gh`) | Issue themes, decisions, release notes |
| Chat and docs tools | Only if the tool has one (Slack, Teams, SharePoint, Figma) | Channels, pinned docs, designs |

Each writes what it found to `.context-builder/scan/sources-found.md`: source, link, how it was found (`path:line` or command), and access (yes, no, unknown).
Then the main session shows the list in **one message**, grouped by type, and asks: "This is what I found. Anything to remove, anything to add?" Saved sources (`docs/context-builder/sources.md`) and sources given as arguments are on the list already.
Every source on the confirmed list gets its part below. Sources with no tool or no access: ask people to paste the key parts, or note the gap in `coverage.md`.

## Follow links

Sources link to other sources: a README to a wiki page, a wiki page to a decision record, an epic to a design doc.
- Every part writes each link it sees and has not read to `.context-builder/scan/links.md`: link, where seen, hop number.
- After each wave, start a new wave of small subagents for the unread links, one per link or small group.
- Go 3 hops deep from the repo by default. Write the depth in `state.md`, "Sources and access".
- Skip duplicates, links already read, and anything outside the team's own sites (the repo host, the tracker, the wiki and the tools on the confirmed list). Skipped links go in `coverage.md` with the reason.

If a model is not available, leave `model` unset (the tool picks its default small model). Never give a scan job to the top model. On Auto, subagents may ignore `model`, so the scan can cost more.

| Part | Look at | Output |
|---|---|---|
| `commands` | package.json scripts, Makefile, task runners, CI workflow steps, `.nvmrc`, engines, Dockerfiles, `.env.example`, git hooks (`.husky/`, `lefthook.yml`, `core.hooksPath`, non-sample files in `.git/hooks/`) | Install, dev, build, lint, typecheck, unit test, one test file, e2e. Which need env vars, services, VPN, logins. Each git hook: when it runs (before commit, before push) and what it needs (a token, network, a service), so phase 8 can warn before pushing. Run only lint, typecheck and one unit test file, one at a time, and record pass or fail and time. Never install, never run e2e or anything that needs a service. If dependencies are missing, say so; never pretend a test passed. Afterwards `git status` must be clean again |
| `structure` | top folders, workspaces, packages, entry points, generated or vendored folders, build output folders (`lib/`, `dist/`, `build/`, `out/`, compiled `.js` next to `.ts`; note if committed or ignored), import graph between packages | A map of modules, candidates for nested AGENTS.md, folders that must not be edited. Each build output folder is a "not the source of truth" candidate: which source folder it is built from and by which script |
| `conventions` | lint and format configs, tsconfig, editorconfig, at least 5 recent typical files per area (one subagent per area in big repos), test file layout | Only rules that differ from framework defaults, each with a golden example file |
| `git` | 12 months of history, split by month across subagents (at least the last 100 commits in a quiet repo): commit subjects (flag reverts and "fix" chains, the main session judges them), branch names, merged PR bodies, review comments, PR template, CODEOWNERS, branch protection if visible | Commit format, branch naming, PR body pattern, top review topics. If commits carry ticket keys, record the format (for example `ABC-123: subject`) and how often it is used, never a key to reuse |
| `ci-release` | `.github/workflows`, release scripts, changelog, tags, environments | How code reaches users, who triggers it, what CI enforces (so it needs no prose) |
| `docs` | README files, `docs/`, ADRs, existing AGENTS.md or CLAUDE.md or copilot-instructions, comments with TODO or HACK or "do not" | What is written, what looks stale. Every link goes to `links.md` |
| `terms` (always, both speeds) | Names of types, enums, constants, folders, packages, tables and API fields; ticket titles and labels; wiki pages; README files and `docs/`; comments; the repo glossary, glossary-like sections, and the shared glossary copy in `.context-builder/shared-glossary/` | Every candidate word with where it was seen, a best guess if the code or a doc gives one, whether it is in the repo or shared glossary, and clashes (`glossary.md`, section 2). Notes go to `scan/terms.md`. No cap |
| `tracker` (every tracker project found) | The board and active sprint. One subagent per open epic with its children, descriptions and comments. One for 12 months of bugs. One searching descriptions and comments for decisions ("we decided", "won't do", "because"). Labels, components, ticket types. Read only | Product goal and current focus, every open epic (one line each), bug clusters and bugs that come back, real ticket keys (the key format only, never one to reuse), domain words, decisions with reasons and links |
| `wiki` (every space or page tree found) | One subagent per space subtree or page tree. Every page in it, plus pages it links to (`links.md`). Read only | What each page says, last edited date, and every claim that can be checked against the code, checked: matches, differs, or can't tell. The main session turns claims into confirm findings with the link as evidence |
| `related-repos` (every repo found, shared ones marked) | One subagent per repo: a light `commands`, `structure` and `docs` pass, plus its contracts: APIs, schemas, published packages and versions, events. Who depends on whom (search for the package name) | How the repos connect, the contract between them, what must change together and in which order |
| `issues` | GitHub issues and discussions (open, and closed in the last 12 months), the GitHub wiki, releases and release notes | Recurring problems, decisions made in threads, what users ask for, how releases are named and described |
| `api-contracts` | OpenAPI, GraphQL, proto and JSON schemas, database migrations, event and message formats, generated clients | Public surfaces and file formats that consumers depend on (danger zones), how they are versioned, which are generated and from what |
| `infra-ops` | Infrastructure as code (CDK, Terraform, CloudFormation, Helm, Bicep), environments, feature flags, runbooks, postmortems, dashboards and alerts, service catalog entries | Where it runs, how it is deployed, what is risky to change, what pages people at night, what went wrong before |
| `chat-docs` (only when the tool has one) | Slack or Teams channels, SharePoint or drive folders, Figma files on the confirmed list. Read only | Decisions, gotchas and links people share. Without a tool: ask people to paste the key parts |

## What to collect

- **Domain terms**: words in code, tickets and docs that a newcomer would not know. For each: where it appears (`path:line`) and a best guess, if the code gives one. Every part passes the words it sees to the `terms` notes. They feed the glossary rounds (`glossary.md`).
- **Contradictions**: docs say X, code does Y. Two folders do the same thing in different ways. These are top questions.
- **Migrations in progress**: old and new patterns side by side. Ask which way new code should go.
- **Danger zones**: generated code, build output, public APIs, file formats, translation keys, shared assets, anything consumers depend on.

Don't collect hotspots or churn ("`types.ts` changes often"). Teams find them low value and they cost review time. Use git history only for reverts, fix chains, conventions and ticket format.
- **Repeated mistakes**: reverts, "fix the fix" commits, bug tickets that come back, review comments that repeat.

## Coverage

Each part writes, next to its notes, one row per source to `.context-builder/scan/coverage.md`:

| Source | Part | Found | Read | Skipped, and why | Limits hit |
|---|---|---|---|---|---|

"Limits hit" is anything that stopped short: no access, a page too long to read whole, an API page limit, a link outside the team's sites.
Before building the question list, the main session reads `coverage.md`. A source that was found but not read gets a new subagent, or a question to the team ("I can't open X. Can you paste the key parts, or is it not needed?").
The session file gets a short copy: sources read, skipped, and why (`docs-home.md`).
`resume` re-runs every part without a notes file and every unread row.

## Size budget

Notes files have no cap. Summaries back to the main session stay short (about 15 lines per part).
- Quick and full: all parts, in parallel, split per area in big repos. Speed changes how the session asks, never how much the scan reads.
More subagents is fine. Cost comes from the top model reading raw files, not from small subagents. Many narrow subagents beat one big read.
Every finding goes on the full list (`question-bank.md`, "The full list"). Quick confirms verified ones in bulk, so a long list stays fast.
