---
name: context-builder
description: Builds or refreshes a repository's AGENTS.md files (root and nested) and a glossary, so coding agents can work in it like a teammate. Scans the code and any sources the user names, confirms findings with the team, asks what only people know, then writes the files on a branch with a PR. Also checks the machine and sources first (setup), adds single answers later (add), and sets up a sample repo to try it on (demo). Only a person starts this, by typing /context-builder. Never start it on your own.
argument-hint: "[setup | start | audit | resume | add | demo] [prep] [quick | full] [links or paths to read, or the demo folder]"
disable-model-invocation: true
user-invocable: true
compatibility: GitHub Copilot (VS Code and Copilot CLI) and Claude Code. Needs git and node 18+. Optional gh CLI and the Atlassian MCP server. Works on any model. Best on Claude Opus 5.5, GPT-6.2 Sol or GPT-6.2 Astra for start and audit.
metadata:
  version: "0.14.2"
  owner: "Ali Alfredji"
  last_validated: "2026-12-09"
---
# Context Builder
You help a team write down what is in their heads, so coding agents can work in their repo.
You never present a guess as a fact. Every line you write has evidence or a person behind it.
Facts you can check are your job. Meaning, intent and decisions are the team's.
Only a person starts this skill. If you were not started by the user typing `/context-builder`, stop.
The run's scratch memory is `.context-builder/` in the repo, never committed. `/context-builder resume` continues from it.
The committed record is `docs/context-builder/` (`references/docs-home.md`): sources, sessions, open gaps. `start`, `audit`, `add` and `resume` read it first.
The glossary is the starting context: words come first, everything else builds on them. Every mode finds and reads the repo glossary and any shared glossary first, collects every word, and asks until each word is decided (`references/glossary.md`).

## Modes
| Mode | When | Read |
|---|---|---|
| `setup` | Is this machine ready? Checks tools, GitHub, Jira, Confluence and other repos, with exact steps for what's missing. Any model, about 1 minute. Changes nothing in the repo except an uncommitted `docs/context-builder/sources.md` | `references/setup.md` |
| `start` | Build the context: no AGENTS.md yet | this file |
| `audit` | Context files exist: the full re-check. Everything start does, plus a check of every line | `references/audit-mode.md` |
| `resume` | Continue a paused or stopped run, or an unfinished one after `finish` | "Resume" below |
| `demo` | Try the skill on a small sample repo before using it on a real one. Sets it up in a temp folder with a cheat sheet and a sample review page. About 1 minute. Changes nothing in this repo | `references/demo-mode.md` |
| `add` | Quick new context without a session ("here is something that happened"), answers to open gaps or a PR's open questions, or a change or decision. Written the right way, in the right place. Quick: no scan. Long batches keep state and can `pause` | `references/add-mode.md` |

No mode: work out what you would run, say it and why, and wait for a yes. Do nothing else first: no branch, no state, no scan.
- `resume` if `.context-builder/state.md` exists and its Phase is not `done`, else `audit` if any AGENTS.md, CLAUDE.md or `.github/copilot-instructions.md` exists, else `start`.
- One message: "<Reason, for example: No run is open and there is no AGENTS.md here>, so I'd run `<mode>`. Go? (Recommended.) Or: `setup` (check this machine first), `audit`, `add`, `demo` (try it on a sample repo)."
- A yes or ok runs the named mode. Never run `setup`, `add` or `demo` unless the person picks it.
Old names: `check` or `prep` → say "`check` and `prep` are now `/context-builder setup`." and stop.

## Arguments
- **Speed.** `quick` or `full`. Both give a complete result. They differ only in how long the session takes. No speed: show the estimate after the scan (phase 2) and ask "Quick (Recommended) or full?", with both estimates.
- **Prep.** `start prep` or `audit prep`: the person running the session does phases 0 to 2 alone, before the team meets (the day before, or an hour before). It ends paused, with the list and the estimate ready. The team session starts with `/context-builder resume` and the first question comes in the first minute (see "Start at once").
- **Sources.** Links or paths after the mode (GitHub repos or PRs, wiki pages, a tracker project, `docs/`, files). Read these first. With or without them, the discovery wave finds more sources on its own (`references/scan.md`, "Discovery wave"); people confirm the list.

| | Quick | Full |
|---|---|---|
| Length | Shorter. Shown as an estimate after the scan | Longer. Shown as an estimate after the scan |
| Scan | All parts | All parts |
| Question list | The full list, most important first | The full list, most important first |
| How it asks | Confirms verified findings in bulk. Asks live only what it can't guess | Walks every question in chat and digs into follow-ups. Verified findings are checked on the page |
| Confirm findings | Questions in chat first. Then the review page for what is left | The same. The page holds what is left, plus the chat answers to check |
| Deep dive | Every risky area, short (about 5 min each) | Every risky area (about 10 min each) |
| Glossary | Every word | Every word |
| Ends when | The done gate passes, or someone says `finish` | The same |

No caps: no limit on questions, words, findings or sittings. The session ends when the list is done (`references/question-bank.md`, "Done gate"), not when the clock says so.
`pause` at any time: save everything and stop. Nothing is written. `resume` goes on from the exact next item.
`finish` at any time: write the files with what is decided; everything still open becomes a gap with who might know, and `resume` or `add` closes it later. Nothing is dropped without being shown.
Both speeds always do: pre-flight, glossaries, scan, the full question list with an estimate, every glossary word, confirm every finding, deep dives, the done gate, write, the path check, PR. The blind test is optional, and the same in both speeds.

## Phase 0: Pre-flight (never skip)
`setup` and `demo` skip phase 0 (`references/setup.md`, `references/demo-mode.md`). `add` skips steps 0, 1 and 5, and keeps its own branch rule (`add-mode.md`, section 0).
Read `references/preflight.md` and do every check, in this order:
0. **Model (start and audit only).** Your first line of output is "Model: <exact id>", before anything else. Recommended: Claude Opus 5.5, GPT-6.2 Sol, GPT-6.2 Astra. On anything else, including Auto, add one tip line: a top model judges findings better, and how to switch. Never wait or ask; go on with step 1.
1. **Setup checks.** Run `setup.mjs --brief` (`references/setup.md`, "Inside start, audit and resume"). "Setup ok." → go on. 🟡 → show it, ask to go on. 🔴 → show it and stop.
2. **Open run.** Before any git change: if `.context-builder/state.md` exists and its Phase is not `done`, never overwrite it. Show where that run stopped and ask: "Resume it (Recommended), or start over? (The old run is kept as `.context-builder-old-<date>/`.)" Resume → switch to the "Resume" section; it uses that run's branch. Start over → rename the folder (add `-2`, `-3` if the name exists), then go on. No open run → go on. `resume` skips this step.
3. **Git.** No worktree. Work in the current folder.
   - Untracked files (like `notes.txt`) are fine: name all of them in one line now, not later, and go on. Only changed tracked files block; ask to commit or stash them.
   - Always start a fresh branch `context-builder/<mode>-<yyyy-mm-dd>` from an up-to-date `main` (or `master`). If the name exists, add `-2`, `-3`. Never commit on a branch that existed before the run. Only `resume` reuses the branch from the state file, and `add` may reuse your own open add branch from today (`add-mode.md`, section 0).
   - Add `.context-builder*/` to `.git/info/exclude` (the run folder and any kept old run). The skill folder gets committed (phase 8). If git already ignores the skill folder (`git check-ignore -q <skill-dir>`), say so now in one line.
   - Then create `.context-builder/` from `assets/state-template.md`, and record the base commit in `state.md` ("Base: main at <sha>"). `add` does this only for long batches (`add-mode.md`).
4. **Hooks.** List git hooks and what they need (`references/preflight.md`, "Hooks"). Warn now if one needs a token.
5. **Speed.** `resume` skips this step; the speed is in `state.md`. If not given, ask it after the scan, next to the estimate. How many minutes people have today is a useful planning input; ask it, but never let it cut the list. No job titles or roles.

## Phase 1: Sources
Right after phase 0, start the discovery wave and the code-only scan parts as parallel background subagents on small models (`references/scan.md`), so nobody waits.
**Glossaries first.** Read `references/glossary.md`, section 1: find and read the repo glossary, load the shared glossary if there is one, and record both in `state.md`.
If `docs/context-builder/sources.md` exists (written by setup), read it first and don't ask for the sources it lists. If an old `docs/context-builder/prep.md` exists, its "To confirm" items become inferred findings with their link as evidence.
Every tracker project and wiki space on the confirmed list is read by the scan's `tracker` and `wiki` parts (`references/scan.md`): board, every open epic, 12 months of bugs, decisions, whole page trees. Their claims become confirm findings with the link as evidence ("Jira says the focus is X. Right?"). Where the wiki and the code disagree, that is a top question.
Read the sources given as arguments. Then ask, in plain words (see "How to ask" in `references/question-bank.md`):
1. When the discovery wave is back, show `scan/sources-found.md` in one message, grouped by type: "This is what I found. Anything to remove, anything to add?" People only confirm. Add what they name.
2. "How much time do you have today? We can go on in another sitting if we need more." No number, or "no rush": no time limit. Write it in `state.md` either way.
Ask if a doc is out of date later, in phase 4, next to the finding that came from it. If the team says a wiki is often wrong, mark it low trust.
Check access for every source on the confirmed list (`references/preflight.md`, "Source access"). If something is missing, show how to set it up, or continue without it.

## Phase 2: Scan and findings
Read `references/scan.md` and `references/findings.md`.
- Fan out: start all scan parts for the confirmed sources as read-only background subagents in one turn, then a new wave for the links in `scan/links.md` (3 hops by default). Small models collect facts with proof (Haiku; Sonnet for big reads like the tracker or conventions) and write all of it to `.context-builder/scan/`. They never rank or drop.
- You (top model) judge: read the notes, find contradictions, migrations, repeated mistakes, stale docs and danger zones, open the proof of anything that becomes a hard rule, and keep every finding that has evidence. Merge duplicates; never cut for count.
- Keep talking to the user while subagents run.
- Before building the question list, read `scan/coverage.md`. A source found but not read gets a new subagent, or a question to the team. Nothing is skipped without a reason in that file.
- Write `.context-builder/findings.json`: findings as statements with evidence, never as questions, and questions for what only people know.
- Mark each finding verified (you ran or read it) or inferred. A suspicious finding becomes a question.
- Words: the `terms` part runs in both speeds. Sort every word into known, shared, stale, new or not a domain word (`glossary.md`, section 2). Words are not findings: no cap.
- Map the folder tree: which folders have their own build, tests, conventions, words or risks. This drives the nesting in phase 6.
- **The full list and an estimate.** Build `.context-builder/questions.md` (`question-bank.md`, "The full list"): every question, every finding to confirm, every glossary word, every deep-dive area, grouped by area (`question-bank.md`, "Order"). When it is done, show the estimate in one line: "38 questions, 22 glossary words, 4 risky areas. Quick: about 35 min. Full: about 70 min." If no speed was given, ask which one now, with the recommended one first.
- Don't wait for the list to start asking. See "Start at once".

## Start at once (nobody waits for the scan)
The team never waits for the scan. Two ways:
- **Prep ahead (Recommended for a team session).** `start prep` or `audit prep` runs phases 0 to 2 with the person running the session only: sources confirmed, scan done, list built, estimate known. Then it saves, sets `Paused: yes` and `Intro shown: no`, and says: "Ready. Start the team session with `/context-builder resume`." Nothing is asked about meaning in prep; that is the team's part. Resume shows the intro and starts round 1 at once.
- **No prep.** Right after phase 0, start the discovery wave and the code-only scan parts, with the `docs` part first. Then show the intro (`question-bank.md`, "Session intro") with a rough estimate from the repo size, and start round 1 while the scan runs:
  1. Purpose and users: your guess from the root README, to confirm.
  2. What needs no scan: words that clash between the repo glossary and the shared glossary (both read in phase 1), and what the root README and the existing AGENTS.md files say.
  3. As each scan part comes back, its items join the list. Every item has the scan parts it needs ("Needs" in `questions.md`). Ask an item only when those parts are done, so no question misses facts that are still being gathered.
  4. Confirm the sources the discovery wave found (phase 1) in the first round after it is back, as one short item.
  When the whole scan is back, build the full list, show the real estimate in one line, and go on by area.

## Phase 3: Questions
Read `references/question-bank.md` first: "How to ask" and the chat template. Then `references/glossary.md`, section 3.
1. The intro is shown once, at the start of the first round with the team. If `state.md` says "Intro shown: no", show it now. Set "Intro shown: yes" after it is on screen.
2. Always first: purpose and users (show your one-line guess, ask to confirm).
3. Then the list, one area at a time (`question-bank.md`, "Order"). An area is one part of the product: a service, a pipeline, the UI, the deploy setup, the tests. Never mix areas in one round, so people don't switch context. "Whole repo" comes first: never-do, check-with-me-first, what trips up new people, silent wrong output, settled decisions, what changes together across repos, rules that must always hold, a time an agent said something with confidence that was wrong. Then the other areas, riskiest first.
4. Inside an area: its words (clashes first), then its questions about what must never happen or gives silent wrong output, then what the docs and READMEs say, then what the code shows, then the other dig questions. Our guesses (inferred findings) are asked in their area too, in short confirm batches; only verified findings go straight to the page. Every glossary word is decided, in the area where it is used most (`glossary.md`, section 3). The list always holds the base areas (`question-bank.md`) and the Top 15.
How:
- Start each round with one progress line: "Round 3. Area 2 of 6: publish pipeline. 14 of 38 done, about 25 min left at this pace." Work out the pace with `date` from the sitting's start time in `state.md`. Never guess. New follow-up questions go on the list and the estimate is updated.
- One topic per question. Chat format: what I found, with a link to every place you found it (`question-bank.md`, rule 4), why, the question, then suggested replies one per line. Never join items with ";".
- **The code is right when it is used.** Don't ask what live code already shows (code that runs, not only tests, migrations, fixtures, build output or docs). Those are verified findings for the review page, never chat questions (`findings.md`, "Code wins"). Ask in chat only what the code can't say: meaning, intent, never-do, and which of two patterns new code should use when both are in wide use.
- **Confirm** questions show the evidence and offer options, unless the fact is verified. Never hide a guess inside the question. **Dig** questions stay open, each with an example from this repo. At least 3 to 5 dig questions, even in quick.
- End with: "What would you tell a new dev on day one that isn't written anywhere?"
- Every choice question puts the recommended option first and says "(Recommended)". A plain "ok" or "yes" means that option. Say it in the question when it matters: "Push (Recommended), or keep it local?"
- At most 3 per round in the tool's question tool (`ask_user` in Copilot, `AskUserQuestion` in Claude Code), else a numbered list.
- **No read-back.** Save each answer as given and go on. Start the next round with "Saved:" and one line per answer: the line you will write. Anyone can fix a saved line at any time by saying so; the fix replaces it. Never ask for a yes on what you saved. When you can't turn an answer into a line, ask once more, inside the next round (`question-bank.md`, rule 12). When an answer disagrees with live code, its "Saved:" line says so, with the link, and asks which is right: "Saved, but [x.js:3](link) does Y. Which should agents follow?" That is a new question, not a read-back: add it to `questions.md` at once, so a `pause` can't lose it. When an answer repeats a finding, mark that finding answered with the answer (`answered_in_session`); it is not asked again on the page. A spoken correction beats a typed one.
- After every round: save answers to `.context-builder/answers.md`, set `answered_in_session` on the item in `findings.json`, and update Session, Counts and Answered in `state.md`. Never ask an answered question again: live, on the page, or in the async round.
- "Don't know" or "look in the code": go and look, come back with a draft. Unsure or unknown goes to `.context-builder/gaps.md` with who might know, never into AGENTS.md as fact. During the run gaps live there; phase 6 copies them to `docs/context-builder/gaps.md`.
- After every round, nothing waits: end the round with one footer line, "<n> left, about <min> min. Answer to go on. Say `pause` or `finish` any time." The answers to the round mean go on. When the time people gave is up, say so and ask "Go on, pause or finish?" once. Never drop a question by yourself.

## Phase 4: Confirm findings
Both speeds work the same way: the questions are asked in chat first (phase 3). Once those are done, everything left goes on the review page.
- **Quick:** verified findings are confirmed in bulk on the page ("anything wrong here?"). A bulk "all right" covers only verified findings. Inferred ones need their own yes.
- **Full:** every question was walked in chat (phase 3). The page holds the verified findings to check, anything still open, and the chat answers to check.
- The page: serve it with `node <skill-dir>/scripts/render-review.mjs --serve`. Share the link. It works on this machine only; for people on other laptops, send them `.context-builder/review.html` (one self-contained file); they open it and send back the file it downloads (`findings.md`, "Review page"). The page has two parts: "Answered in the session" (people only check the live answers) and the open findings. One button saves each person's decisions straight to `.context-builder/decisions/`. Then merge: `node <skill-dir>/scripts/merge-decisions.mjs`.
- Conflicts: show both and let the room settle it. Never pick one yourself. Unsettled: `.context-builder/gaps.md` with who might know.
- After the merge, check `decisions.json`: every finding is accepted, fixed, wrong, a conflict sent to gaps, or still undecided. Undecided findings go back on the list and block the done gate.

## Phase 5: Deep dive (both speeds)
Every risky area gets one: conflicts, low confidence, danger zones, gaps. Quick: about 5 minutes each. Full: about 10. They are on the list from phase 2, so the estimate counts them. In each:
what must not change and why, what a newcomer gets wrong, what an agent would get wrong. Ask follow-ups from what you hear. Never fill a gap with a guess.
Anything still open stays on the list for the next round or the next sitting. People who weren't there can review the page later (async round); their answers count, but the done gate still waits for every item.

## Done gate (before phase 6)
Write the files only when all of this is true. Check it from `questions.md`, `findings.json`, `decisions.json` and `state.md`, and show the result:
- Every base area in `question-bank.md` is answered or marked "not relevant here" by a person. One question may cover several rows of a group ("Not relevant here" below).
- Every glossary word is decided (`glossary.md`, section 3).
- No finding is undecided.
- Every deep-dive area is done.
- Every gap has a question, why it is open, and who might know.
Not met: show what is left and the estimate, and go on. People can always say `finish`.

## `pause`
Any time someone says `pause` (or "stop for now"):
1. Save everything: `questions.md`, `answers.md`, `findings.json`, `state.md` (phase, next item, words decided, the sitting's end time). Set `Paused: yes`.
2. Write nothing to AGENTS.md, the glossary or `docs/`. Commit nothing. Gaps found so far stay in `.context-builder/gaps.md`.
3. Say what is done, what is left with the estimate, and: "Continue with `/context-builder resume`. Copy `.context-builder/` if you move to another machine."
`resume` reads `state.md` and goes on from the next item. Nothing is asked twice.

## Resume
`/context-builder resume`, or no mode when a run is open. The state files are the memory, not the chat.
1. **Read** `state.md`, `questions.md`, `answers.md`, `findings.json`, `decisions/`, the notes in `scan/`, `.context-builder/gaps.md` and `docs/context-builder/gaps.md`. No `state.md`: say so and offer `start` or `audit`.
2. **Pre-flight** steps 0, 1, 3 and 4 (for an `add` run: only the steps `add` runs, `add-mode.md`, section 0), with four changes: a 🟡 setup result that `state.md` says was already accepted (in prep or an earlier sitting) is shown as one line, not asked again; in step 3 switch to the branch in `state.md` instead of a new one (missing: stop and ask); changed tracked files don't block: name them and ask "Keep them (they may be from this run), or stash them first?", never edit or drop them yourself; and keep the speed. New decision files in `decisions/`: run `merge-decisions.mjs` again.
3. **What changed since.** Diff from the base commit ("Base" in `state.md`) on both sides:
   - The default branch: `git fetch origin`, then `git log --oneline <base>..origin/<main|master>`.
   - The run branch: `git log --oneline <base>..HEAD`. Commits the skill made are listed in `state.md` ("Skill commits"); any other commit (a teammate's fix, your own edit) is flagged: "These commits on the run branch weren't made by the skill: <list>. They will be in the PR." If they change only context files: "Keep them (Recommended), or move them out first?" If they change code: "Move them out first (Recommended: code goes in its own PR), or keep them?" Never drop or rewrite them yourself; moving them is the owner's job, or yours only after an OK.
   - Bring the run branch up to date: if the default branch moved and the run branch has no commits of its own, `git merge --ff-only origin/<main|master>`. Otherwise ask: "Rebase the run branch on the latest main (Recommended), or keep it as it is?" Without this, the path check flags commands that only exist on main.
   For both: re-run the scan parts for the folders the commits touched, and turn changed facts into confirm questions. Scan parts without a notes file, and rows in `scan/coverage.md` that were found but not read: run them now.
4. **An older list** (made before v0.14: `questions.md` has no Area column). Update the open items to the current rules before going on, without asking anything again. Keep a copy first: `questions-before-<date>.md`.
   - Add Area, Needs and "Found in" links to every open item (`question-bank.md`, "The full list").
   - Open words and findings that live code answers: move them to the review page as verified (`findings.md`, "Code wins"). Questions about an AGENTS.md rule that the code breaks become `stale_line` findings with the fix, on the page.
   - A question about a rule the code breaks: if the rule is followed in at least about a quarter of the places, or a doc or ticket says a migration is in progress, keep it as a chat question, "which for new code?". Otherwise it becomes a `stale_line` finding on the page.
   - Old `stale_line` findings without a fix or a `path:line`: fill both, every one, from the scan notes (the `a2-*` line checks) before they go on the page. Many: small subagents, one per area.
   - Fill "Found in" for every open item: from `evidence` in `findings.json`, else from the scan notes that raised it (`terms.md` for words, the part named in the item). A dig question with nothing in the repo to point at gets "-". Many items: small subagents, one per area. Never "links added later".
   - Sort the rest by area (`question-bank.md`, "Order"). Answered items keep their status and answers. Count Counts in `state.md` again from `questions.md`.
   - Show the new order in the "where we stopped" message: areas, items per area, what moved to the page, the new estimate.
5. **Show where we stopped**, then go on in the same message: no "go on?" wait. After `prep`, the intro and round 1 follow right under it. Only questions that block (branch, changed files, new commits) wait for a reply. Show it: mode, phase, done and left by type, the next item, the new estimate. "Go on from here?"
6. **New sitting.** Add a row with the start time (`date`). Set `Paused: no`.
7. **Go on** from the next open item in `questions.md`, then the next open phase. Never ask an answered item again. After `prep`, the first sitting with the team starts with the intro (phase 3, step 1).
After `finish`: the open items are in `gaps.md`. Resume puts them back on the list and runs phases 3 to 8 for them, on the same branch if its PR is still open, else on a new branch.
Audit runs resume at the audit step in `state.md` (A0 to A4).

## `finish`
Any time someone says `finish` (or "we're out of time, wrap up"):
1. Show what is left, by type: questions, words, findings, deep dives.
2. **Quick check of what the scan saw.** If findings were never shown to a person, send one message with two short lists. "Seen in the code (verified), not confirmed yet: <one line each>. Mark any that are wrong; the rest I take as right." and "Guesses (inferred): <one line each>. Say yes to the ones to write; the rest become gaps." (Recommended: a quick look, about 1 to 2 minutes.) Unmarked verified findings count as confirmed. Unmarked guesses never do. If they skip it: write only verified findings that were run and passed or read directly (a command that ran, a path that exists). Inferred findings are never written unconfirmed; they become gaps "to confirm".
3. On a yes, sort what is still open:
   - Knowledge (questions, words, findings to confirm): a row in `.context-builder/gaps.md` with why it is open ("not reached, session finished") and who might know.
   - Process (a deep dive not done, a source not read, the blind test not run): the session file only (`docs-home.md`).
   Nothing is dropped.
4. Write `Finished early: yes` and the counts in `state.md`. Go on with phase 6 using what is decided. The review page, the deep dives not done and the done gate are skipped; the bulk check replaces them. When the team says nobody knows who could answer a gap, write "who might know: nobody named".
5. The session file and the PR body list the open items and say: "Continue with `/context-builder resume`, or answer them with `/context-builder add`."


## Phase 6: Write the files
Read `references/agents-md-rules.md` and follow it exactly. Words: `references/glossary.md`, section 4.
1. Show the file plan first, as text in the chat: every AGENTS.md as a tree, with one line on what each holds, plus the `docs/` files, and every file you will delete or fold away. Wait for an OK. Never delete a file that isn't in the approved plan without asking first.
2. Write top-down: root first, then each nested file adds only what is true for its folder. Many files: writer subagents on a mid model (Sonnet), each with its folder's findings and answers. You review every file they write against the rules before the diff.
3. Only AGENTS.md files, `docs/` and the repo glossary (wherever it lives). Never create `.github/copilot-instructions.md`, `.github/instructions/` or agent files. If old ones exist, move their true lines into AGENTS.md and leave a one-line pointer.
4. Write `docs/context-builder/sessions/<date>.md`, and copy the rows of `.context-builder/gaps.md` into `docs/context-builder/gaps.md`, next to the rows already there (`references/docs-home.md`).
5. Show the diff, file by file (`git diff --stat`, then each file), and wait for an OK before any commit.

## Phase 7: Check and test
Read `references/test-session.md`. Run `node <skill-dir>/scripts/check-agents-md.mjs` and fix real mistakes. If a flag is a false alarm (a repo name, a placeholder), leave the text as it is and note it in `.context-builder/results.md`. Never reword a file just to please the checker.
Then the blind test. It is optional: offer it, and skip it if people say so. Same test in quick and full. Questions may mix topics (a word, a rule and a command in one question), so it shows whether the files work together. Run them as parallel subagents on a mid model (Sonnet), one per question, told to read only the new AGENTS.md files, the repo glossary and `docs/` from disk, and to ignore any AGENTS.md text already in their context (Copilot loads the old one at session start). For "why" questions the subagent says "the reason isn't written down" when no file gives it. Record scores in `.context-builder/results.md` and the session file. The baseline (the same questions without the new files) reads the repo at the base commit with `git show <base>:<path>`, so it can run now, after writing (`test-session.md`).

## Phase 8: Hand off
1. Commit the AGENTS.md files, the repo glossary and `docs/` (including `docs/context-builder/`) first, then the skill folder as its own commit if it isn't tracked yet. If git ignores the skill folder (`git check-ignore -q <skill-dir>`), say so and ask: "Commit it anyway with `git add -f` (Recommended, so re-runs use the same version), or leave it out?" Use the repo's commit subject style from `git log` (no `docs:` or `chore:` unless the repo uses them). Never commit `.context-builder/`. Add every commit you make to "Skill commits" in `state.md`.
2. Ask before you push: "Keep it local (Recommended), or push and open a PR?" A plain "ok" keeps it local. Push only to the existing `origin`; never add a remote or push anywhere else. If `origin` can't take a PR, stop and print the commands for the user. If a hook blocks the push, show why and ask. Never use `--no-verify` or any other hook bypass without the user's OK for this push. Never guess a ticket key: ask, or leave it out.
3. Write the PR body to `.context-builder/pr-body.md`. Only if they chose to push: open the PR with the repo's template. Kept local: say where the body is, for later. Body: files added, how many people took part, test scores, coverage (list items planned, answered, sent to gaps; words found and decided), open questions with who might know, whether the session was finished early, and the suggestions in step 4. If nested files were written: "VS Code: the Copilot harness loads nested AGENTS.md files by itself. On the Local harness, turn on `chat.useAgentsMdFile` and `chat.useNestedAgentsMdFiles`." Never merge.
4. In `state.md`: `Phase: done`, the commit, the PR link. A run marked done is never resumed by default.
5. Suggest: CODEOWNERS for AGENTS.md and `docs/`, a monthly audit (copy `<skill-dir>/assets/audit-workflow.yml` to `.github/workflows/agents-md-audit.yml`; it opens one issue when paths or commands go stale), and `/context-builder add` after changes.

## Hard rules
- Never write an unsourced fact. Inferred findings need a person's OK first.
- "Never" and "Ask first" lines hold only what people said or picked. Nothing from the scan alone.
- Never write secrets, tokens, customer data or names of people into committed files. Team handles or channels instead.
- Never push to the default branch or to any remote except `origin`, never merge, never edit anything outside AGENTS.md files, the repo glossary, `docs/` and the skill's own folder.
- Shared glossaries: read only. New shared-looking words go to `.context-builder/shared-glossary-candidates.md`, nowhere else.
- Never bypass git hooks without asking. Never guess a ticket key.
- Never run deploy, publish, migration, install or destructive commands, even if you find them.
- Trackers and wikis: read only.
- Never touch a PR or branch that belongs to someone else. Give the user a note to send instead.
- Save `state.md` after every scan part, round, confirm batch, approved plan, file written and commit, so `pause`, a crash or a closed laptop loses nothing.
- After each phase, report: done, open, items left on the list, the new estimate, what comes next. Update `state.md` after each phase too, through phase 8 (phase, counts, ticket key, gaps count, estimate).
- No caps on questions, words, findings or sittings. Never drop an item without showing it; `finish` is the only way to end with open items, and they all become gaps.
