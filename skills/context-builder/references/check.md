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
   node <skill-dir>/scripts/check.mjs [owner/repo or folder ...]
   ```
   Pass the related repos the user named as arguments. The script covers Node, git (clean, current and default branch, remote reachable), `gh auth`, access to this repo and each related repo, Copilot CLI, Claude Code and VS Code versions, the VS Code AGENTS.md settings, Atlassian MCP config files, the skill folder, `.context-builder/` and `docs/context-builder/`.
   If Node is missing, run the same checks by hand with `git` and `gh` and say the script could not run.
2. **Model.** State your exact model ID. Compare it with the allowed list in `references/preflight.md`, step 1. On the list: PASS. Else: WARN with the "How to switch" line for this tool. Also ask: "Can you pick one of the allowed models in your tool's model picker?" If none is listed, the fix is the org admin's Copilot model policy.
3. **Atlassian MCP.** Only if the team uses Jira or Confluence. The script only sees config files. You see the tools:
   - Installed: a tool like `atlassianUserInfo` is in your tool list. If the config exists but the tool is not in your list, the tool needs a restart: the user restarts the session (or the MCP server) and runs `check` again. Never call it a pass before the tools load.
   - Signed in: call `atlassianUserInfo`. Then `getAccessibleAtlassianResources`; the team's site must be listed.
   - Read only: list the loaded Atlassian tools that can write (create, edit, update, transition, comment, delete, and `executeWrite` or `executeDestructive` if present). If any are loaded, WARN: "write tools are loaded; the skill only reads, but nothing enforces it". Fix per tool: VS Code, turn them off in the chat tool picker; Copilot CLI, start with `--deny-tool='<server>(<tool>)'` for each; Claude Code, add them to `permissions.deny` in `.claude/settings.json`. Use the real tool names you see.
   - Fixes for install and sign-in: the table in `references/preflight.md`, "Atlassian".
4. **GitHub MCP.** If the tool has a GitHub MCP and no `gh`, try one read (the repo's default branch). Either one is enough.
5. **Nested AGENTS.md in VS Code.** The script reads the settings. Explain the result in one line: the Copilot harness loads nested AGENTS.md files by itself; the Local harness (deprecated) needs `chat.useAgentsMdFile` and `chat.useNestedAgentsMdFiles` both on. Copilot CLI and Claude Code need nothing.

## Output

One table, then the fixes. Nothing else.

```
| Check | Status | Detail |
|---|---|---|
| Model | PASS | claude-opus-5.5 |
| gh auth | FAIL | not logged in |
...

Fixes (run from the repo root):
1. gh auth
   gh auth login
```

- Status is PASS, WARN, FAIL or INFO. FAIL blocks the session. WARN works with less (for example no Jira).
- Every WARN and FAIL has a fix the user can copy. Name where to run it.
- End with one line: "Ready for the session" if no FAIL, else "Fix the FAIL lines, then run `/context-builder check` again".
