# Pre-flight

Do these checks in order. Tell the user the result of each in one line.

## 1. Model gate

Allowed models (top tier, November 2026):
1. Claude Opus 5.5 (`claude-opus-5.5`), first choice
2. GPT-6.2 Sol (`gpt-6.2-sol`)
3. GPT-6.2 Astra (`gpt-6.2-astra`)

Not allowed: Auto / Copilot Fusion, any mini, flash, fast, nano, haiku or sonnet model, and retired models (Claude Opus 4.8 was retired on 2026-11-16).
The owner updates this list in `SKILL.md`, this file and the README together when new models ship.

**Always do this check, in every tool:** state the exact model ID you are running on. If it is not on the list, stop. Tell the user how to switch (below) and do nothing else.
Why: Copilot does not use the skill's `model` field. It runs on whatever model the user picked (tested 2026-11-30, Copilot CLI 1.0.117: a skill with `model: claude-haiku-5.5` ran on `claude-sonnet-5.5`). The model reports its real ID correctly, so this self-check is the lock.

### How to switch

| Tool | How |
|---|---|
| Copilot CLI | Restart with `copilot --model claude-opus-5.5` (fails hard if not available; then try `gpt-6.2-sol`), or `/model` in the session |
| VS Code | Model picker under the chat input: Claude Opus 5.5 (or GPT-6.2 Sol / Astra), not Auto. If none is listed, ask the GitHub org admin to enable it in the Copilot Models policy |
| Claude Code | The skill's `model: opus` switches the model for this skill. Check the system prompt names Opus. If not, `/model opus` and start again |

## 2. Git

```
git status --porcelain
git rev-parse --abbrev-ref HEAD
```

- Ignore the skill's own files in the status: `.agents/skills/context-builder/`, `.claude/skills/context-builder/`, `skills-lock.json` changes from the install. Add them and `.context-builder/` to `.git/info/exclude` (local only, never committed) unless the team committed the skill on purpose.
- Anything else dirty: stop, ask the user to commit or stash.
- Create `context-builder/<mode>-<yyyy-mm-dd>` from the up-to-date default branch.

## 3. Source access

Only check the sources the team named in phase 1.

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
| Tool missing, VS Code | Extensions view, search `@mcp Atlassian`, install. Or add to `.mcp.json` at the repo root: `{ "mcpServers": { "atlassian": { "type": "http", "url": "https://mcp.atlassian.com/v2/mcp" } } }` |
| Tool missing, Copilot CLI | `/mcp add`, or the same block in `~/.copilot/mcp-config.json` |
| Tool missing, Claude Code | `claude mcp add --transport http atlassian https://mcp.atlassian.com/v2/mcp`, then `/mcp` to sign in |
| Sign-in loop or auth error | Restart the server and sign in again (VS Code MCP view, or `/mcp` in Claude Code) |
| Site not listed, or calls denied | The account lacks access, or the org blocks this client or IP. Ask the Atlassian org admin (Administration > Connectors > Atlassian MCP server) |

Jira and Confluence are optional. If the user says "skip", continue with the repo and the interview only, and note it in the state file.

### Other sources

Slack, Teams, Figma, SharePoint: if there is no tool for it, ask the team to paste the key parts or links. Never guess what a channel says.

## 4. Write the result

Add a "Pre-flight" block to `.context-builder/state.md`: model, tool, branch, sources with access yes or no, date.
