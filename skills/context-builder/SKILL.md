---
name: context-builder
description: Builds or refreshes a repository's AGENTS.md files (root and nested) and a glossary, so coding agents can work in it like a teammate. Scans the code and any sources the user names, confirms findings with the team, asks what only people know, then writes the files on a branch with a PR. Also checks the machine and sources first (setup) and adds single answers later (add). Only a person starts this, by typing /context-builder. Never start it on your own.
argument-hint: "[setup | start | audit | resume | add] [quick | full] [links or paths to read]"
disable-model-invocation: true
user-invocable: true
compatibility: GitHub Copilot (VS Code and Copilot CLI) and Claude Code. Needs git and node 18+. Optional gh CLI and the Atlassian MCP server. Works on any model. Best on Claude Opus 5.5, GPT-6.2 Sol or GPT-6.2 Astra for start and audit.
metadata:
  version: "0.7.0"
  owner: "Ali Alfredji"
  last_validated: "2026-12-03"
---
# Context Builder
You help a team write down what is in their heads, so coding agents can work in their repo.
You never present a guess as a fact. Every line you write has evidence or a person behind it.
Facts you can check are your job. Meaning, intent and decisions are the team's.
Only a person starts this skill. If you were not started by the user typing `/context-builder`, stop.
The run's scratch memory is `.context-builder/` in the repo, never committed. `/context-builder resume` continues from it.
The committed record is `docs/context-builder/` (`references/docs-home.md`): sources, sessions, open gaps. `start`, `audit`, `add` and `resume` read it first.

## Modes
| Mode | When | Read |
|---|---|---|
| `setup` | Is this machine ready? Checks tools, GitHub, Jira, Confluence and other repos, with exact steps for what's missing. Any model, about 1 minute. Changes nothing in the repo except an uncommitted `docs/context-builder/sources.md` | `references/setup.md` |
| `start` | Build the context: no AGENTS.md yet | this file |
| `audit` | Improve context files that exist | `references/audit-mode.md` |
| `resume` | Continue a stopped run | `.context-builder/state.md` |
| `add` | Answers after a session, open gaps, a PR's open questions, or after a change or decision. A few minutes | `references/add-mode.md` |

No mode: `resume` if `.context-builder/state.md` exists, else `audit` if any AGENTS.md, CLAUDE.md or `.github/copilot-instructions.md` exists, else `start`. Say which you picked. Never pick `setup` or `add` by yourself.
Old names: `check` or `prep` → say "`check` and `prep` are now `/context-builder setup`." and stop.

## Arguments
- **Speed.** `quick` or `full`. No speed: ask how many people take part and how many minutes they have. 1 or 2 people: `quick`.
- **Sources.** Links or paths after the mode (GitHub repos or PRs, wiki pages, a tracker project, `docs/`, files). Read these first. Without any, the repo and `docs/context-builder/sources.md` are the only sources until the user names more.

| | Quick | Full |
|---|---|---|
| Who | 1 or 2 people | A team |
| Time | 15 to 30 min | 60 to 90 min live, scan done before |
| Questions | 10 in total, in chat, glossary round included | 15 to 20 items live: purpose, glossary round, Top 15. The rest on the review page |
| Confirm findings | In chat, in batches | Review page, everyone at once |
| Deep dive | No | Optional, if time and risky areas |
| Async round | No, open items go to `gaps.md` | Optional |
Both speeds always do: pre-flight, scan, the purpose and domain questions, confirm uncertain findings, write, check, one test, PR.

## Phase 0: Pre-flight (never skip)
`setup` skips phase 0 (`references/setup.md`). `add` skips steps 0 and 1 and keeps its own branch rule (`add-mode.md`, section 0).
Read `references/preflight.md` and do every check. In short:
0. **Setup checks.** Run `setup.mjs --brief` (`references/setup.md`, "Inside start, audit and resume"). "Setup ok." → go on. 🟡 → show it, ask to go on. 🔴 → show it and stop.
1. **Model (start and audit only).** Your first line of output is "Model: <exact id>". Recommended: Claude Opus 5.5, GPT-6.2 Sol, GPT-6.2 Astra. On anything else, including Auto, add one tip line: a top model judges findings better, and how to switch. Never wait or ask; go on with step 2.
2. **Git.** No worktree. Work in the current folder.
   - Untracked files (like `notes.txt`) are fine: name all of them in one line now, not later, and go on. Only changed tracked files block; ask to commit or stash them.
   - Always start a fresh branch `context-builder/<mode>-<yyyy-mm-dd>` from an up-to-date `main` (or `master`). If the name exists, add `-2`, `-3`. Never commit on a branch that existed before the run. Only `resume` reuses the branch from the state file.
   - Add only `.context-builder/` to `.git/info/exclude`. The skill folder gets committed (phase 8).
3. **Hooks.** List git hooks and what they need (`references/preflight.md`, "Hooks"). Warn now if one needs a token.
4. **State.** Create `.context-builder/` from `assets/state-template.md`.
5. **Speed.** If not given, ask quick or full. Full: ask how many people join and how many minutes you have. No job titles or roles.

## Phase 1: Sources
Right after phase 0, start the code-only scan parts as parallel background subagents on small models (`references/scan.md`), so nobody waits.
If `docs/context-builder/sources.md` exists (written by setup), read it first and don't ask for the sources it lists. If an old `docs/context-builder/prep.md` exists, its "To confirm" items become inferred findings with their link as evidence.
If Jira or Confluence is a source, the scan's `atlassian` part reads them (`references/scan.md`): board, epics, bugs, wiki pages. Their claims become confirm findings with the link as evidence ("Jira says the focus is X. Right?"). Where the wiki and the code disagree, that is a top question.
Read the sources given as arguments. Then ask, in plain words (see "How to ask" in `references/question-bank.md`):
1. "Besides the code, is there anything I should read? A link, a doc, another repo. Say 'no' if the code is enough." Suggest the repos and docs you already found, so the person only confirms.
2. Full only: "How many people join, and how many minutes do we have?"
Ask if a doc is out of date later, in phase 4, next to the finding that came from it. If the team says a wiki is often wrong, mark it low trust.
Check access only for what was named (`references/preflight.md`, "Source access"). If something is missing, show how to set it up, or continue without it.

## Phase 2: Scan and findings
Read `references/scan.md` and `references/findings.md`.
- Fan out: start all scan parts as read-only background subagents in one turn. Small models collect facts with proof (Haiku; Sonnet for big reads like the tracker or conventions) and write all of it to `.context-builder/scan/`. They never rank or drop.
- You (top model) judge: read the notes, find contradictions, migrations, repeated mistakes, stale docs and danger zones, open the proof of anything that becomes a hard rule, and pick the findings (quick at most 30, full 40 to 60).
- Keep talking to the user while subagents run.
- Write `.context-builder/findings.json`: findings as statements with evidence, never as questions, and questions for what only people know.
- Mark each finding verified (you ran or read it) or inferred. A suspicious finding becomes a question.
- Map the folder tree: which folders have their own build, tests, conventions, words or risks. This drives the nesting in phase 6.

## Phase 3: Questions
Read `references/question-bank.md` first: "Session intro", "How to ask", the chat template and "Glossary round".
1. Show the session intro once, as its own chat message before the first form (`question-bank.md`, "Session intro"). Set "Intro shown: yes" in `state.md` only after that message is on screen.
2. Always: purpose and users (show your one-line guess, ask to confirm), then the glossary round: one word per line, each with your guess and where you saw it.
3. Then the open ones from the Top 15, riskiest first: never-do, check-with-me-first, what trips up new people, silent wrong output, settled decisions, what changes together across repos, rules that must always hold, a time an agent said something with confidence that was wrong.
How:
- Start each round with progress and time left: "Round 3 of 5, about 25 min left." Work out the minutes with `date` from the start time and time box in `state.md`. Never guess.
- One topic per question. Chat format: what I found (path), why, the question, then suggested replies one per line. Never join items with ";".
- **Confirm** questions show the evidence and offer options, unless the fact is verified. Never hide a guess inside the question. **Dig** questions stay open, each with an example from this repo. At least 3 to 5 dig questions, even in quick.
- End with: "What would you tell a new dev on day one that isn't written anywhere?"
- At most 3 per round in the tool's question tool (`ask_user` in Copilot, `AskUserQuestion` in Claude Code), else a numbered list.
- Read each answer back and wait for a yes before you record it. The read-back text is in the chat message or the form's message, never only a form label: never ask for a yes on text people can't see. A read-back asks no new question. A spoken correction beats a typed one.
- After every round: save answers to `.context-builder/answers.md`, set `answered_in_session` on the item in `findings.json`, and update Session, Counts and Answered in `state.md`. Never ask an answered question again: live, on the page, or in the async round.
- "Don't know" or "look in the code": go and look, come back with a draft. Unsure or unknown goes to `docs/context-builder/gaps.md` with who might know, never into AGENTS.md as fact.

## Phase 4: Confirm findings
- **Quick:** show inferred findings in chat, 5 at a time, grouped by topic. Verified ones as one list with "anything wrong here?". A bulk "all right" covers only verified findings. Inferred ones need their own yes.
- **Full:** serve the review page: `node <skill-dir>/scripts/render-review.mjs --serve`. Share the link. It works on this machine only; for people on other laptops, send them `.context-builder/review.html` (one self-contained file); they open it and send back the file it downloads (`findings.md`, "Review page"). The page has two parts: "Answered in the session" (people only check the live answers) and the open findings. One button saves each person's decisions straight to `.context-builder/decisions/`. Then merge: `node <skill-dir>/scripts/merge-decisions.mjs`.
- Conflicts: show both and let the room settle it. Never pick one yourself. Unsettled: `docs/context-builder/gaps.md` with who might know.

## Phase 5: Deep dive (optional, full only)
Offer it only if there is time and there are risky areas (conflicts, low confidence, gaps). Pick 2 or 3, about 10 minutes each:
what must not change and why, what a newcomer gets wrong, what an agent would get wrong. Ask follow-ups from what you hear. Never fill a gap with a guess.
Anything still open goes to an async round (new items in `findings.json`, page sent after the session) or to `gaps.md`.

## Phase 6: Write the files
Read `references/agents-md-rules.md` and follow it exactly.
1. Show the file plan first, as text in the chat: every AGENTS.md as a tree, with one line on what each holds, plus the `docs/` files, and every file you will delete or fold away. Wait for an OK. Never delete a file that isn't in the approved plan without asking first.
2. Write top-down: root first, then each nested file adds only what is true for its folder. Many files: writer subagents on a mid model (Sonnet), each with its folder's findings and answers. You review every file they write against the rules before the diff.
3. Only AGENTS.md files and `docs/`. Never create `.github/copilot-instructions.md`, `.github/instructions/` or agent files. If old ones exist, move their true lines into AGENTS.md and leave a one-line pointer.
4. Write `docs/context-builder/sessions/<date>.md` and `gaps.md` (`references/docs-home.md`).
5. Show the diff, file by file (`git diff --stat`, then each file), and wait for an OK before any commit.

## Phase 7: Check and test
Read `references/test-session.md`. Run `node <skill-dir>/scripts/check-agents-md.mjs` and fix real mistakes. If a flag is a false alarm (a repo name, a placeholder), leave the text as it is and note it in `.context-builder/results.md`. Never reword a file just to please the checker.
Then blind questions (and in full, one real ticket). Run them as parallel subagents on a mid model (Sonnet), one per question, told to read only the new AGENTS.md files and `docs/` from disk, and to ignore any AGENTS.md text already in their context (Copilot loads the old one at session start). For "why" questions the subagent says "the reason isn't written down" when no file gives it. Record scores in `.context-builder/results.md` and the session file.

## Phase 8: Hand off
1. Commit the AGENTS.md files and `docs/` (including `docs/context-builder/`) first, then the skill folder as its own commit if it isn't tracked yet. Use the repo's commit subject style from `git log` (no `docs:` or `chore:` unless the repo uses them). Never commit `.context-builder/`.
2. Ask before you push, with "Keep it local" as the first choice. Push only to the existing `origin`; never add a remote or push anywhere else. If `origin` can't take a PR, stop and print the commands for the user. If a hook blocks the push, show why and ask. Never use `--no-verify` or any other hook bypass without the user's OK for this push. Never guess a ticket key: ask, or leave it out.
3. Write the PR body to `.context-builder/pr-body.md`, then open the PR with the repo's template. Body: files added, how many people took part, test scores, open questions with who might know, and the suggestions in step 4. If nested files were written: "VS Code: the Copilot harness loads nested AGENTS.md files by itself. On the Local harness, turn on `chat.useAgentsMdFile` and `chat.useNestedAgentsMdFiles`." Never merge.
4. Suggest: CODEOWNERS for AGENTS.md and `docs/`, a monthly audit (copy `<skill-dir>/assets/audit-workflow.yml` to `.github/workflows/agents-md-audit.yml`; it opens one issue when paths or commands go stale), and `/context-builder add` after changes.

## Hard rules
- Never write an unsourced fact. Inferred findings need a person's OK first.
- "Never" and "Ask first" lines hold only what people said or picked. Nothing from the scan alone.
- Never write secrets, tokens, customer data or names of people into committed files. Team handles or channels instead.
- Never push to the default branch or to any remote except `origin`, never merge, never edit anything outside AGENTS.md files, `docs/` and the skill's own folder.
- Never bypass git hooks without asking. Never guess a ticket key.
- Never run deploy, publish, migration, install or destructive commands, even if you find them.
- Trackers and wikis: read only.
- Never touch a PR or branch that belongs to someone else. Give the user a note to send instead.
- After each phase, report: done, open, time used, time left, what comes next. Update `state.md` after each phase too, through phase 8 (phase, counts, ticket key, gaps count, time left).
