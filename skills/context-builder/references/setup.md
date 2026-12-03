# Setup mode

`/context-builder setup [owner/repo or folder ...]`
Answers one question: can the skill run at its best on this machine? If not, it shows exact steps for this tool and computer.
Anyone can run it, any time. About 1 minute. Runs on any model.

Rules:
- Read only. No branch, no `.context-builder/`, no installs, no edits to settings or config. The only file it may write is `docs/context-builder/sources.md` (left uncommitted; start or audit commits it).
- Skip phase 0 of `SKILL.md`.
- **The script writes the output. You never write your own.** No summary before it, no comments after it, no table. Paste it in a code block, exactly as printed. The same machine must give the same output every time.

## Steps

1. **Sources (one question).** Find what the team uses, then ask once, in one message:
   ```
   I found these sources. Reply "ok" or fix them:
     Jira project   <KEY>            (from <where>)
     Confluence     <space or none>  (from <where>)
     Other repos    <owner/repo>     (from <where>)
   ```
   This message is the whole turn: no question before or after it, one line each for Jira, Confluence and other repos (several repos on the same line, comma-separated).
   Other repos are repos of the same product (code that calls this one or is called by it). Not shared CI, workflow or tooling repos.
   Find them in: README and docs links, ticket keys in branch names and commit subjects, package names, CODEOWNERS, `docs/context-builder/sources.md` if it exists (then just show it and ask "still right?"). Write "none found" for what you can't find. Add what the user names as arguments.
   If the user says the team doesn't use Jira or Confluence, use `--atlassian skip`.
2. **Atlassian tools (only if Jira or Confluence is in the sources).** The script only sees config files. You see your tools. Pick one value:
   - `not-loaded`: no tool like `atlassianUserInfo` in your tool list.
   - `auth`: the tool is there, but `atlassianUserInfo` fails.
   - `no-site`: `atlassianUserInfo` works, but `getAccessibleAtlassianResources` doesn't list the team's site.
   - `ok`: both work and the site is listed.
3. **Run the script** from the repo root:
   ```
   node <skill-dir>/scripts/setup.mjs --tool <claude-code|copilot-cli|vscode> --model "<your exact model id>" --atlassian <value> [--jira <KEY>] [--confluence <space>] --save [owner/repo or folder ...]
   ```
   Always pass `--tool` (the tool you run in) and `--model` (your exact ID, or `unknown`, or `auto`). Leave out `--save` if there are no sources.
   If Node is missing, say only: "Node is missing. Install it (macOS `brew install node`, Windows `winget install OpenJS.NodeJS.LTS`), then run `/context-builder setup` again." Nothing else.
4. **Show the output** as it is, in a code block. Stop there.

## What the output looks like

```
Context Builder setup · Claude Code · macOS
🟡 Start works, but can't read Jira or Confluence. 1 step.

Step 1. Connect Jira and Confluence
  ...exact steps for this tool and computer...

✓ Node  ✓ Git  ✓ GitHub  ✓ Model claude-opus-5.5

Then: /context-builder setup to check again
Or go on as it is: /context-builder start
```

- 🟢 nothing to do. 🟡 start works but reads less (Jira, a related repo). 🔴 start can't run (Node, git, changed files, remote, GitHub login, access to this repo).
- Steps come in the order to do them, 🔴 first. Fine checks are one ✓ line.
- The model is a tip line, never a step.
- The last line names the next mode: `resume` if a run is stopped, `audit` if context files exist, else `start`.

## Inside start, audit and resume

Phase 0 runs the same checks quietly: `node <skill-dir>/scripts/setup.mjs --tool <tool> --model "<id>" --atlassian <value> --brief`.
- "Setup ok." (one line) → go on. The model tip is phase 0, step 1, not here.
- 🟡 → show the output, ask "Go on without it?", go on if yes.
- 🔴 → show the output and stop.

## Old mode names

`check` or `prep`: say "`check` and `prep` are now `/context-builder setup`." and stop.
