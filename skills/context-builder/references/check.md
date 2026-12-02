# Check mode

`/context-builder check [owner/repo or folder ...]`
For the driver, the day before a session. Anyone who joins can run it too. Takes about 2 minutes.
Goal: find setup problems before the session, not during it.

Rules:
- Runs on any model. Never block on the model here. Only report it.
- Changes nothing. No branch, no `.context-builder/`, no installs, no edits to settings or config. Only read and print.
- Skip phase 0 of `SKILL.md`. This mode replaces it for the day before.

## Steps

1. **Machine checks.** Run, from the repo root:
   ```
   node <skill-dir>/scripts/check.mjs --tool <claude-code|copilot-cli|vscode> [owner/repo or folder ...]
   ```
   Always pass `--tool` with the tool you run in, so the install steps fit it. The script finds the computer (macOS, Windows, Linux) itself. Pass the related repos the user named as arguments. The script covers Node, git (clean, current and default branch, remote reachable), `gh auth`, access to this repo and each related repo, Copilot CLI, Claude Code and VS Code versions, the VS Code AGENTS.md settings, Atlassian MCP config files, the skill folder, `.context-builder/` and `docs/context-builder/`.
   If Node is missing, run the same checks by hand with `git` and `gh` and say the script could not run.
2. **Model.** State your exact model ID as INFO, never WARN or FAIL. It is an extra row in the table. If it is not on the recommended list in `references/preflight.md`, step 1, add the "How to switch" line for this tool as a tip for setup and audit.
3. **Atlassian MCP.** Only if the team uses Jira or Confluence. The script only sees config files. You see the tools:
   - Installed: a tool like `atlassianUserInfo` is in your tool list. If the config exists but the tool is not in your list, the tool needs a restart: the user restarts the session (or the MCP server) and runs `check` again. Never call it a pass before the tools load.
   - Signed in: call `atlassianUserInfo`. Then `getAccessibleAtlassianResources`; the team's site must be listed.
   - Read only: list the loaded Atlassian tools that can write (create, edit, update, transition, comment, delete, and `executeWrite` or `executeDestructive` if present). If any are loaded, WARN: "write tools are loaded; the skill only reads, but nothing enforces it". Fix per tool: VS Code, turn them off in the chat tool picker; Copilot CLI, start with `--deny-tool='<server>(<tool>)'` for each; Claude Code, add them to `permissions.deny` in `.claude/settings.json`. Use the real tool names you see.
   - Fixes for install and sign-in: the script's "Atlassian MCP" fix, which is written for this tool and computer. If the script passed but the tools are not loaded, use that same fix line.
4. **GitHub MCP.** If the tool has a GitHub MCP and no `gh`, try one read (the repo's default branch). Either one is enough.
5. **Nested AGENTS.md in VS Code.** The script reads the settings. Explain the result in one line: the Copilot harness loads nested AGENTS.md files by itself; the Local harness (deprecated) needs `chat.useAgentsMdFile` and `chat.useNestedAgentsMdFiles` both on. Copilot CLI and Claude Code need nothing.

## Output

Show the script's output, with your rows (Model, Atlassian MCP tools, GitHub MCP) merged into the same table. Nothing else.

```
Tool: Copilot CLI (given). Computer: Windows.
🔴 1 fix first, 🟡 1 should fix, ⚪ 4 info, 🟢 8 ok

| Status | Check | Detail |
|---|---|---|
| 🔴 Fix first | gh auth | not logged in |
| 🟡 Should fix | Atlassian MCP | not set up for Copilot CLI |
| ⚪ Info | Model | claude-opus-5.5 |
| 🟢 OK | Node | v24.11.0 |
...

Fixes, most important first (run from the repo root unless it says otherwise):

1. 🔴 gh auth
   gh auth login

2. 🟡 Atlassian MCP
   ...

🔴 1 to fix first, 1 should fix. Fix them, then run check again.
```

- Order: 🔴 Fix first (blocks the session), then 🟡 Should fix (works with less, for example no Jira), then ⚪ Info, then 🟢 OK. Show every row, OK rows too.
- Inside a group, what blocks more goes first: Node, git, GitHub, related repos, the AI tool, Model, Atlassian, GitHub MCP, settings, skill folder.
- Keep the dots and words. They are the colour in chat. In a terminal the script also colours them.
- Every 🔴 and 🟡 has a fix the user can copy, in the same order, for this tool and computer. Name where to run it (terminal, or inside the tool).
- End with the verdict line, counted again with your rows: "🟢 Ready for the session.", "🟡 Ready for the session, N to look at." or "🔴 N to fix first. Fix them, then run `/context-builder check` again."
