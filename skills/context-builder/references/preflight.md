# Pre-flight

Do these checks in the order of SKILL.md, phase 0: the model line first, then the setup checks, the open-run check, git, hooks. Tell the user the result of each in one line.
The section numbers here are names, not the order.

## 1. Model (start and audit only)

Recommended models (top tier, November 2026):
1. Claude Opus 5.5 (`claude-opus-5.5`), first choice
2. GPT-6.2 Sol (`gpt-6.2-sol`)
3. GPT-6.2 Astra (`gpt-6.2-astra`)

Any other model works. Mid models (Sonnet) are fine to try; they judge findings and phrase rules less well. Small ones (mini, flash, nano, Haiku) and Auto give weaker results. On Auto, subagents may also ignore their `model`, so the scan can cost more.
The owner updates this list in `SKILL.md`, this file and the README together when new models ship.

This is a suggestion, never a gate. Do it only in `start` and `audit` (and `resume` of those).
- State the exact model ID you are running on, in one line. If your tool doesn't tell you, say "Model: unknown".
- On the list: go on.
- Not on the list, or unknown: add one tip line with how to switch (table below) and go on. Don't wait, don't ask, don't repeat the tip later.

Why only a tip: Copilot ignores the skill's `model` field (tested 2026-11-30, Copilot CLI 1.0.117), and quick tries on smaller models are useful. The user picks.

### How to switch

| Tool | How |
|---|---|
| Copilot CLI | Restart with `copilot --model claude-opus-5.5` (or `gpt-6.2-sol`), or `/model` in the same session |
| VS Code | Model picker under the chat input: Claude Opus 5.5 (or GPT-6.2 Sol / Astra), not Auto. If none is listed, ask the GitHub org admin to enable it in the Copilot Models policy |
| Claude Code | `/model opus` in the same session |

## 2. Git

Work in the repo folder the user opened. Never create a git worktree or a copy of the repo, even if the tool offers one. Just a new branch.
Check for an open run first (SKILL.md, phase 0, step 2), before any git change. If the user resumes it, switch to its branch instead of making a new one.

```
git status --porcelain
git rev-parse --abbrev-ref HEAD
```

- Ignore the skill's own files in the status: `.agents/skills/context-builder/`, `.claude/skills/context-builder` (a symlink, so no trailing slash or git will not match it), `skills-lock.json` changes from the install. Don't exclude them: the run commits the skill folder in its own commit, so re-runs and audits use the same version (`docs-home.md`). Only `.context-builder*/` goes in `.git/info/exclude` (the run folder and any kept old run; local only, never committed).
- If the repo already ignores the skill folder (`git check-ignore -q <skill-dir>` exits 0, for example a `.claude/` line in `.gitignore`), say so in one line now. Phase 8 asks before it uses `git add -f`. Never change `.gitignore` for it.
- An untracked or changed `docs/context-builder/sources.md` is expected (written by `setup`). Carry it to the new branch.
- Untracked files (such as `.npmrc` or local notes) are fine: they stay out of the PR, because only AGENTS.md files and `docs/` are committed. Name them in one line and go on. Stop only if an untracked AGENTS.md or `docs/` file is in the way.
- Changed tracked files: ask the user to commit or stash them, because switching to the base branch would carry them along.
- Find the base branch: `main` if it exists, else `master`. If neither exists, ask the user which branch to start from.
- Branch out from it, up to date:

```
git fetch origin
git switch <main|master>
git pull --ff-only
git switch -c context-builder/<mode>-<yyyy-mm-dd>
```

- Do this even if you are already on another branch at the same commit. Never commit on a branch that existed before the run.
- If the branch name exists already (a second run the same day), add `-2`, `-3`. For `resume`, switch to the existing branch from the state file instead.

### Hooks

Find the git hooks now, not at push time: `.husky/`, `lefthook.yml`, `git config core.hooksPath`, non-sample files in `.git/hooks/`.
For each: when it runs (before commit, before push) and what it needs (a token, network, a service). Note it in `state.md`.
If a hook will need something the user may not have, say so now in one line, so they can get it before phase 8.

## 3. Source access

Check every source on the confirmed list: what people named, what `sources.md` lists, and what the discovery wave found (`scan.md`). Record access yes or no per source in `state.md` and `scan/coverage.md`.

### GitHub (PRs, issues, review comments)

Use the GitHub MCP if the tool has it, else the `gh` CLI.
- `gh` missing: macOS `brew install gh`, Windows `winget install GitHub.cli`, then `gh auth login`.
- `gh auth status` must pass.
- `gh repo view <owner>/<repo>` must work. A `403 ... SAML enforcement` error means the token is not authorised for the org. Tell the user: run `gh auth refresh -h github.com -s repo` and approve the org in the browser.

### Atlassian (Jira, Confluence)

The Atlassian remote MCP server URL is `https://mcp.atlassian.com/v2/mcp`. The old `/v1/sse` URL stopped working after 2026-06-30.

Check:
1. A tool named like `atlassianUserInfo` exists (names are prefixed per tool, for example `atlassian/atlassianUserInfo` or `mcp__atlassian__atlassianUserInfo`).
2. Call `atlassianUserInfo`. It must return the user.
3. Call `getAccessibleAtlassianResources`. The team's site must be in the list. Keep its `cloudId` for later calls.

If a check fails, tell the user how to fix it:

| Problem | Fix |
|---|---|
| Tool missing | Run `node <skill-dir>/scripts/setup.mjs --tool <your tool> --model "<id>" --atlassian not-loaded` and show its output as it is. It has the steps for their tool and computer |
| Sign-in loop or auth error | Restart the server and sign in again (VS Code MCP view, or `/mcp` in Claude Code) |
| Site not listed, or calls denied | The account lacks access, or the org blocks this client or IP. Ask the Atlassian org admin (Administration > Connectors > Atlassian MCP server) |

Jira and Confluence are optional. If the user says "skip", continue with the repo and the interview only, and note it in the state file.
If the team doesn't use them at all, run setup once with `--atlassian none --save` (`setup.md`). It writes "Jira and Confluence: none" in `sources.md`, and later runs don't check or warn again.

### Other sources

Slack, Teams, Figma, SharePoint, drives: if the tool has an MCP or CLI for it, check it the same way (it runs, it returns the team's channel or folder) and the `chat-docs` scan part reads it. If there is no tool, ask the team to paste the key parts or links. Never guess what a channel says.

## 4. Rules for the whole run

- **Never bypass a hook.** No `--no-verify`, `-n`, `HUSKY=0`, `SKIP=...` or a changed `core.hooksPath` unless the user says so for this push. If a hook fails, show the error and ask: fix it, the user runs the push, or the user OKs the bypass. If they OK it, say so in the PR body.
- **Never guess a ticket key.** Not from a link, a branch name or an old commit. If the commit or PR format needs one, ask: "Which ticket should this go under? Say 'none' to leave it out." No answer: leave it out.
- **Write only what people said.** "Never" and "ask first" lines hold only what someone said or picked in the session (`question-bank.md`, rule 8).
- **Keep `state.md` current.** Update Session, Counts and Answered after every round, not at the end.

## 5. Write the result

Add a "Pre-flight" block to `.context-builder/state.md`: model, tool, branch, hooks and what they need, sources with access yes or no, date.
The session intro comes once, at the start of the first round with the team (SKILL.md, "Start at once").
