# Scan

Goal: find everything the code, CI and the named sources can tell, so the team only spends time on what is in their heads.
All scan work is read-only. Never install, build into tracked folders, or change files outside `.context-builder/`.

## Parts (run in parallel as subagents if the tool allows)

Copilot: use the `task` tool (VS Code Copilot harness, Copilot CLI). Claude Code: the Agent tool.
Give each subagent the part below, the repo path, and the findings format from `findings.md`. A mid-tier model is fine for scan subagents.
Subagents do not see this chat. Give them everything they need in the task text.

| Part | Look at | Output |
|---|---|---|
| `commands` | package.json scripts, Makefile, task runners, CI workflow steps, `.nvmrc`, engines, Dockerfiles, `.env.example` | Install, dev, build, lint, typecheck, unit test, one test file, e2e. Which need env vars, services, VPN, logins. Run only lint, typecheck and one unit test file, one at a time, and record pass or fail and time. Never install, never run e2e or anything that needs a service. If dependencies are missing, say so; never pretend a test passed. Afterwards `git status` must be clean again |
| `structure` | top folders, workspaces, packages, entry points, generated or vendored folders, import graph between packages | A map of modules, candidates for nested AGENTS.md, folders that must not be edited |
| `conventions` | lint and format configs, tsconfig, editorconfig, 3 recent typical files per area, test file layout | Only rules that differ from framework defaults, each with a golden example file |
| `git` | last 100 commit subjects, branch names of last 30 PRs, PR template, last 15 merged PR bodies, last 50 review comments, CODEOWNERS, branch protection if visible | Commit format, branch naming, PR body pattern, top review topics, owners |
| `ci-release` | `.github/workflows`, release scripts, changelog, tags, environments | How code reaches users, who triggers it, what CI enforces (so it needs no prose) |
| `docs` | README files, `docs/`, ADRs, existing AGENTS.md or CLAUDE.md or copilot-instructions, comments with TODO or HACK or "do not" | What is written, what looks stale, links to Confluence |
| `atlassian` (only if named) | Jira: recent epics, bug clusters, labels, components, the team's open tickets. Confluence: the pages and spaces the team named, plus search for the repo and product names | Domain terms, decisions with reasons, known bugs, stale pages |
| `related-repos` (only if named) | Each related repo's README, package name, who depends on whom (search for the package name) | How the repos connect, what must change together |

## What to collect

- **Domain terms**: words in code, tickets and docs that a newcomer would not know. Candidate glossary.
- **Contradictions**: docs say X, code does Y. Two folders do the same thing in different ways. These are top questions.
- **Migrations in progress**: old and new patterns side by side. Ask which way new code should go.
- **Danger zones**: generated code, public APIs, file formats, translation keys, shared assets, anything consumers depend on.
- **Repeated mistakes**: reverts, "fix the fix" commits, bug tickets that come back, review comments that repeat.

## Size budget

Each part returns at most 20 findings and 10 questions, ranked by impact.
Put the raw notes in `.context-builder/scan/<part>.md`; only findings and questions go back to the main session, which merges them into `findings.json` (quick: about 30, at most 2 subagents; full: 40 to 80).
