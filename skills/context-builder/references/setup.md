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
     Jira project   <KEY>, <KEY>         (from <where>)
     Confluence     <space>, <space>     (from <where>)
     Other repos    <owner/repo>, ...    (from <where>)
     Shared repos   <owner/repo>, ...    (from <where>)
     Other          <type>: <link>, ...  (from <where>)
   ```
   This message is the whole turn: no question before or after it, one line per type (several on the same line, comma-separated). "Other" is anything else: a chat channel, a drive folder, a design file, a dashboard, an API spec.
   Other repos are repos of the same product (code that calls this one or is called by it). Shared repos are CI, workflow, tooling or infra repos this one uses; they are included, marked "shared".
   Find them in: README and docs links, ticket keys in branch names and commit subjects, package names, CODEOWNERS, `docs/context-builder/sources.md` if it exists (then just show it and ask "still right?"). Write "none found" for what you can't find. Add what the user names as arguments.
   If the user says the team doesn't use Jira or Confluence, use `--atlassian none` with `--save`. It writes "Jira and Confluence: none" in `sources.md`, and later runs (also `--brief`) don't check or warn again. `--atlassian skip` means "not now", for this run only.
2. **Atlassian tools (only if Jira or Confluence is in the sources).** The script only sees config files. You see your tools. Pick one value:
   - `not-loaded`: no tool like `atlassianUserInfo` in your tool list.
   - `auth`: the tool is there, but `atlassianUserInfo` fails.
   - `no-site`: `atlassianUserInfo` works, but `getAccessibleAtlassianResources` doesn't list the team's site.
   - `ok`: both work and the site is listed.
   - `none`: the team doesn't use them (remembered, see step 1). `skip`: not now.
3. **Run the script** from the repo root:
   ```
   node <skill-dir>/scripts/setup.mjs --tool <claude-code|copilot-cli|vscode> --model "<your exact model id>" --atlassian <value> [--jira <KEY>]... [--confluence <space>]... [--source <type>=<link>]... --save [owner/repo or folder ...]
   ```
   Always pass `--tool` (the tool you run in) and `--model` (your exact ID, or `unknown`, or `auto`). `--jira`, `--confluence` and `--source` can be given many times; mark a shared repo with `--source shared-repo=<owner/repo>`. Leave out `--save` if there are no sources.
   Start and audit don't depend on this list: their discovery wave finds sources again and people confirm them (`scan.md`).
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

Phase 0, step 1 runs the same checks quietly: `node <skill-dir>/scripts/setup.mjs --tool <tool> --model "<id>" --atlassian <value> --brief`.
- `--atlassian`: the value from step 2 above. If `sources.md` says "Jira and Confluence: none", the script knows; pass `none` or leave it out. If the user says now that the team has none, pass `none --save`.
- "Setup ok." (one line) → go on. The model line comes before this, in phase 0, step 0.
- 🟡 → show the output, ask "Go on without it? (Recommended: go on.)", go on if yes or ok.
- 🔴 → show the output and stop.

## Old mode names

`check` or `prep`: say "`check` and `prep` are now `/context-builder setup`." and stop.
