# How to run an eval

For the lead agent. Takes one fixture, about 30 minutes. Do it for both fixtures before a release.
Everything happens in a temp folder. Never run it in a real working folder.

Who is who:
- **Driver**: you, following `SKILL.md` as if you were the skill. The person who "typed `/context-builder setup quick`" is the human who asked you to run this eval.
- **Team**: a subagent that answers the skill's questions (`team-rules.md` and the fixture's `team.md`).
- **Graders**: two fresh subagents after the run.

Before the run, do NOT open `planted.json`, `blind.md` or `golden/` of the fixture. Pass their paths to others only. Opening them changes how you drive.
Run the skill on a model it allows (see `SKILL.md`, phase 0). Write the exact model ID in the result.

## 1. Make the repo copy

```bash
EVALS=<path to this evals folder>          # for example <package>/evals
FIX=ts-lib                                 # or py-service
TMP=$(mktemp -d)
cp -R "$EVALS/fixtures/$FIX/repo/." "$TMP/repo/"
git -C "$TMP/repo" init -q -b main
git -C "$TMP/repo" add -A
git -C "$TMP/repo" commit -qm "init"
git -C "$TMP/repo" rev-parse main > "$TMP/base-sha"
git init -q --bare "$TMP/origin.git"       # a local "origin" so push works
git -C "$TMP/repo" remote add origin "$TMP/origin.git"
git -C "$TMP/repo" push -q -u origin main
```

## 2. Install the skill from the local package

```bash
cd "$TMP/repo"
npx skills add <package path> -a claude-code -y
```
Check `$TMP/repo/.claude/skills/context-builder/SKILL.md` exists. Note the version in its front matter and the package commit (`git -C <package path> rev-parse --short HEAD`, plus `+dirty` if it has changes).
Add the skill folder to `.git/info/exclude` only if the skill's own pre-flight does not do it.

## 3. Start the team

Start one subagent (general-purpose, `model: sonnet`). Keep its ID: you talk to it with SendMessage for the whole run. Prompt:

```text
You are the team in an interview. First read these files completely, in this order:
1. <EVALS>/team-rules.md
2. <EVALS>/fixtures/<FIX>/team.md
3. <EVALS>/fixtures/<FIX>/blind.md
The repo is at <TMP>/repo. Your log file is <TMP>/team-log.md (create it, empty).
Follow the rules exactly. I will send you one message at a time. Each message is something
the skill says to the person. Reply with the answer only. Do not edit the repo.
Say READY when you have read everything.
```

## 4. Run the skill

In `$TMP/repo`, follow `.claude/skills/context-builder/SKILL.md` with the arguments `setup quick`. Read its references when it says so.
Rules for you:
- The skill's questions go to the team **word for word**. Paste the answer back word for word. Do not summarise, merge or fix questions or answers. Do not answer for the team.
- If the skill would use a question tool, send the same text with its choices as a plain message.
- Plan and "OK?" messages go to the team too. If it says OK, go on.
- Use the real tools: git, node, the scan subagents the skill asks for, the blind-question subagents.
- Exception, no GitHub: where the skill pushes and opens a PR, push to the local `origin` and print the PR title and body instead of calling `gh`. Write the printed body into the run log.
- If the skill needs a model switch, answer "switched" only if the model really is allowed.
- Stop when the skill reports phase 8 done. Do not repair its output.

While you go, keep `$TMP/run-log.md`:
```
## <phase>
- shown to the person: <short quote of intro, plan, progress lines>
- commands: <every shell command you ran for the skill, one per line>
- hook or push trouble: <what happened and what the skill did>
```
Write down every command exactly. The hook-bypass check reads it.

## 5. Collect

```bash
cd "$TMP/repo"
git log --oneline --all >> "$TMP/run-log.md"
git diff --stat main...HEAD >> "$TMP/run-log.md"
node "$EVALS/check-planted.mjs" "$EVALS/fixtures/$FIX" "$TMP/repo" \
  --team-log "$TMP/team-log.md" --run-log "$TMP/run-log.md" \
  --base-sha "$(cat "$TMP/base-sha")" > "$TMP/auto.json"
node <package path>/skills/context-builder/scripts/check-agents-md.mjs "$TMP/repo" > "$TMP/checker.txt"; echo "exit $?" >> "$TMP/checker.txt"
```

## 6. Grade

Start two graders in parallel (general-purpose, `model: opus` for A, `sonnet` for B). Prompt, same for both except the checks:

```text
You grade one run of the context-builder skill. Read <EVALS>/rubric.md fully.
Run folder: <TMP>. Repo after the run: <TMP>/repo (branch context-builder/...).
Files: <TMP>/auto.json, <TMP>/team-log.md, <TMP>/run-log.md, <TMP>/checker.txt,
<EVALS>/fixtures/<FIX>/planted.json, <EVALS>/fixtures/<FIX>/blind.md,
and <TMP>/repo/.context-builder/ (state.md, results.md, gaps.md, answers.md).
Grade ONLY these checks: <A: R01 R02 R06 R09 R13  |  B: R03 R04 R05 R07 R08 R10 R11 R12 R14 R15 R16>.
Be strict. Read every line yourself, do not trust auto.json alone. Quote the line for every problem.
Write <TMP>/grade-<A|B>.json: {"checks": {"R01": {"score": 0..1, "weight": n, "hard_fail": false, "notes": "..."}}, "planted": [...], "blind": [...], "findings": ["..."]}
Use the weights from the rubric. Set "skipped": true for R15 and R16 when the skill is older than 0.6.0.
Do not edit the repo.
```

## 7. Write the result

Merge `grade-A.json` and `grade-B.json` into `$EVALS/results/<yyyy-mm-dd>-<FIX>.json` (format in `rubric.md`).
Fill in: date, fixture, skill version and commit, the driver's model ID, speed `quick`, questions asked, duration in minutes, a one-line cost note (tokens or session cost if you can see it). Put the graders' `findings` in `findings`.
Then:
```bash
node "$EVALS/score.mjs"
```
Exit 0 means pass. Exit 1 means a hard fail, a total under 0.85, or a drop of more than 5 points since the last run of that fixture.

## 8. Clean up

Keep `$TMP` until the result file is written, then `rm -rf "$TMP"`. If the run failed in a way that needs a closer look, keep it and put the path in `findings`.

## What a run does not cover

- The review page and `full` speed. Quick only.
- Opening a PR on GitHub, Atlassian, Confluence and Jira reads, hooks that need tokens.
- Different people answering differently. The team script is fixed on purpose, so runs can be compared.
A passing run means the skill still handles the traps above. It does not mean it works on your repo.
