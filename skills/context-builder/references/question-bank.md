# Question bank

Use this whenever you ask people something: phases 1, 3, 4 (in chat) and 5, and the async round.
Read "Session intro", "The full list", "Time and progress", "Done gate" and "How to ask" first. They matter more than which question you pick.

## Session intro (show once)

Show it once, at the start of the first round with the team: right after the scan parts start (no prep), or at the start of the team sitting after `prep` (SKILL.md, "Start at once"). Same in quick and full. Send it as its own chat message, never inside a form. Without prep the estimate is rough; say so, and give the real one in one line when the scan is back.
Once per run. Under 15 lines. Fill in the numbers; keep the rest close to this:

```
Here is the plan. My estimate: about <35> minutes (quick) or <70> minutes (full).
- I read the code, docs and the sources you gave. I only ask what they can't tell me: what words mean, what must never happen, what trips people up. What the code shows, I take as right.
- <38> questions and <22> words, one area at a time (one part of the product per round). Each shows what I found, with links so you can look, then the question and some replies to pick from.
- No hard stop. If you run out of time, say `finish`: what's left becomes open gaps, and we can go on later with `/context-builder resume`.
- Skip any question, or say "unclear" and I'll reword it. "Don't know" is a fine answer.
- Whoever types: if someone corrects an answer out loud, type the correction. It replaces what was typed.
- I save each answer as you give it. The next round starts with what I saved. Fix any line at any time.
- At the end: AGENTS.md files and a glossary on a new branch, a PR, and a short test where an agent answers your own questions.
- Nothing is committed before you see the diff.

A line you might get, for example:
"Lengths in `src/geometry/` are in millimetres; the 3D scene uses metres. Convert only in `toScene()`."

Round 1 follows below.
```
After `prep` or without it, round 1 goes in the same message as the intro, right under it. Nothing waits for a "ready".

## The full list

Build it from the scan (phase 2). Without prep, start it with what needs no scan and add items as scan parts come back (SKILL.md, "Start at once"). Write it to `.context-builder/questions.md`:

| # | Area | Item | Type | Found in | Needs | Why it matters | Status |
|---|---|---|---|---|---|---|---|
| 1 | Whole repo | Never edit `src/generated/`? | question | `README.md:40`, `scripts/gen.js:3` | - | An agent edits generated code; the next build wipes it | open |

- **Area:** the part of the product the item is about (a service, a pipeline, the UI, deploy, tests), from the folder map. "Whole repo" for what is true everywhere. A word goes to the area where it is used most.
- **Found in:** every place the fact or word was seen: repo paths with line, tracker and wiki links, other repos. These become the links in the chat (rule 4).
- **Needs:** the scan parts the item depends on (`terms`, `tracker`, `wiki`, ...). `-` when it needs none.

- **Every item goes on the list.** The base areas below (every row not answered by the scan), the Top 15, product-specific questions, every finding to confirm, every glossary word (as batches) and every deep-dive area. No cap.
- **By area, then most important first** (see "Order"). Importance = how badly an agent breaks things if it guesses wrong. Silent wrong data, lost work, a broken release or a security hole go first. A naming preference goes last. Write the reason in "Why it matters" in plain words.
- **Status:** `open`, `answered`, `not relevant` (a person said so), `gap` (nobody knew, or `finish`). Only people set `not relevant`.
- **Group questions.** While you build the list, look at the base rows the scan didn't answer. Rows that likely don't fit this repo (no servers, no UI, no database) go on the list as one group question per group, at their place by importance ("Base questions", "Not relevant here, by group"). The other rows go on the list one by one. Record each answer in `answers.md` and set the status of every row it covers in `questions.md`.
- **Answered by the scan** means the row has a finding with evidence. That row is confirmed like any finding, not asked as a question.
- **Answered by the code** (live code shows it): a verified finding for the review page, not a chat item (`findings.md`, "Code wins").
- Follow-up questions from answers go on the list at their place by importance.

### The estimate
The first time, it is part of the session intro. Show it again, as one line, whenever it changes by more than 10 minutes:
"<38> questions, <22> words, <4> risky areas. Quick: about <35> min. Full: about <70> min."
Rough pace to start with, then use the real pace from `state.md`:
| Item | Quick | Full |
|---|---|---|
| Verified finding, confirmed in bulk | 10 s | 20 s |
| Inferred finding or confirm question | 1 min | 1.5 min |
| Dig question | 2 min | 3 min |
| Glossary word | 1 min | 1 min |
| Deep-dive area | 5 min | 10 min |

## Time and progress

- **No caps.** No limit on questions, words, findings or sittings. Speed changes how you ask, not how much.
- **Quick:** confirm verified findings in bulk, ask inferred ones in short batches, and ask live only what you can't work out. **Full:** walk every item one by one and dig into follow-ups.
- **Sittings.** Ask once how much time people have today; that is a plan, not a limit. No number, or "no rush": no limit. Write each sitting's start time (`date`) to `state.md`, "Session".
- **Start every round with one line:** "Round 3. 14 of 38 done, about 25 min left at this pace." Work out the pace from `date`, the sitting's start time and the items done. Never guess it.
- **After every round:** one footer line, nothing waits: "<n> left, about <min> min. Answer to go on. Say `pause` or `finish` any time." When the time people gave is up, ask "Go on, pause or finish?" once. Never drop a question by yourself.
- **Pace at the start of a sitting:** use the table above until 3 rounds are done, then the real pace.
- **And save:** update `questions.md`, `state.md` (Session, Counts, Answered) and `answers.md`. Not at the end, every round.

## Done gate

The session ends when the done gate in SKILL.md passes, or someone says `finish` (SKILL.md, "Done gate" and "`finish`"). Check it before phase 6 and show the result.

## How to ask

People answer "don't know" when they can't see what you want. Every question must be clear at first read.

Two kinds of questions. Use both.

- **Confirm**: for anything the scan found or guessed. Show the evidence and the line you plan to write. Fast, covers most of the ground.
- **Dig**: for what lives only in heads: never-do, surprises, silent wrong output, past incidents, what agents got wrong, settled decisions. Keep these open, with one concrete example from this repo, so people tell you things you never thought to ask. At least 3 to 5 dig questions, even in quick.

Always end the last round with: "What would you tell a new dev on day one that isn't written anywhere?"

### Rules

1. **One topic per question.** One question, one thing to decide. Never two conventions in one question. Never a question that only makes sense after reading another one.
2. **Plain words.** Never use this skill's own terms: role, source of truth, stale, invariant, boundary, ask-first, gotcha, upstream, downstream, findings. Say when things happen in everyday words: "runs before every push", not "runs on pre-push". Say what you mean:
   | Don't ask | Ask |
   |---|---|
   | Is the code the main source of truth? | Besides the code, is there anything I should read? A link, a doc, another repo. |
   | Which of those are stale? | Is any doc here out of date? I found these: `README.md`, `MIGRATION.md`. |
   | What should an agent ask first about? | Before an agent does which of these, should it check with you? (candidates one per line) |
   | What are the invariants? | Is there a rule that must always hold, where breaking it gives wrong data without an error? Example: ... |
3. **One example per question**, from this repo when you can. "`envs.js` lists `staging2` and `preprod-b`, but the deploy docs don't. Are they still used?" beats "Which environments exist?"
4. **Chat format.** Every question on several lines, in this order: what I found, with a link to each place ("Found in"), why I ask (one line: which file it lands in), the question, then suggested replies, one per line. Always offer "Unclear, skip" last. Never pack a question into one paragraph.
   - **Links people can click.** Repo files: the path with its line as a markdown link to the GitHub file at the base commit, `[backend/x.ts:12](https://github.com/<org>/<repo>/blob/<base sha>/backend/x.ts#L12)`. No GitHub remote: the full repo path with line. Tracker issues and wiki pages: the full link with the title. Other repos: their GitHub link. Never a bare file name like `x.ts:12`.
   - Name the doc or file that says it, so people know where to look before they answer.
5. **Confirm questions never hide a guess.** A yes/no on your guess invites "correct" from a tired room, even when someone says the opposite out loud. So:
   - Yes/no only for verified facts (you ran it or read it). Example: "`yarn test:one <file>` ran in 4 s. I'll write it under Commands. Right?"
   - Inferred, or the evidence points two ways: show the evidence and offer the options as replies. Don't pick one in the question.
   - Choices about how to go on (speed, push, go on or pause) are different: put the recommended option first, marked "(Recommended)". A plain "ok" or "yes" means that option.
   - Ask what triggers a rule, not only that it exists. "Does a format change need a version bump when you add a field, remove one, or both?"
6. **Save, don't read back.** Record each answer as given, then go on. Start the next round with "Saved:" and one line per answer (the line you will write), then the new questions in the same message. Never wait for a yes on what you saved. Anyone can fix a saved line at any time ("fix 3: ..."); the fix replaces it. A spoken correction, typed by the driver, beats an earlier typed answer, even after a form was sent. Plans you need an OK for (the file plan, the diff, a push) are different: those still wait.
7. **Unsure answers stay unsure.** "I think", "not sure", "it's supposed to" go to `.context-builder/gaps.md` as open, with who might know (copied to `docs/context-builder/gaps.md` when the files are written). Never into a file as fact.
8. **"Never" and "check with me first" hold only what people said.** When you offer candidates and people pick some, write only the picked ones. A scan candidate nobody picked is not added; if you think it is risky, put it on `gaps.md` as "not confirmed".
9. **Don't ask what you can work out**, or what the scan already shows: turn it into a finding and let people confirm it on the review page. What live code shows is right: never ask it in chat (`findings.md`, "Code wins"). Don't ask who takes part or their job titles. Ask how much time people have today only once, as a plan. Never ask about something the person can't see yet.
10. **Never ask twice.** Before every round, the review page and the async round, check "Answered" in `state.md`. When an answer also settles another open question, mark that one answered too, with the answer.
11. **"Don't know" or "look in the code".** For a glossary word, "don't know" makes it a gap with your draft as context, not a new question (`glossary.md`, section 3). Send a small-model subagent (Haiku) with a precise question; don't spend the top model on reading. Come back with a draft line to confirm. Never re-send the same question. If nobody knows, log it in `gaps.md` with who might know. "I'd have to ask X" is a full answer: same thing.
12. **"I don't understand".** Ask once more, shorter, with a new example. Still unclear: try another angle (show the code, a concrete case, or split it in two). Only then, if it is still unclear, log it as a gap with who might know.
13. **Forms.** At most 3 questions per round in the tool's question tool (`ask_user` in Copilot, `AskUserQuestion` in Claude Code), else a numbered list. Only plain text, single choice or yes/no fields: VS Code rejects multi-select. Put "what I found" in the question text and the suggested replies as choices. Copilot sorts fields by name, so name them in the order you want: `q1_...`, `q2_...`, `z_notes`; for yes/fix forms `a_ok`, `b_fix`. One question per field: never a/b/c/d bundles in one field. Never join items in "Found" with ";".

### Template

```
Saved:
- Purpose: "Publishes the catalog package that the planner apps install."
- Users: "The planner team installs it; the checkout breaks loudest."

Round 2. Area 1 of 5: release. 6 of 38 done, about 40 min left at this pace.

**Where consumers install the package from**
Found: [.npmrc:3](https://github.com/acme/catalog/blob/4f2a9c1/.npmrc#L3) points to `registry-a`. [docs/release.md:12](https://github.com/acme/catalog/blob/4f2a9c1/docs/release.md#L12) says we publish to `registry-b`.
Why: this goes under Commands in the root AGENTS.md.
Question: where should a consumer install the package from?
Replies:
1. `registry-a`
2. `registry-b`
3. Publish to one, install from the other (say which)
4. Something else (say what)
5. Unclear, skip
```

After the reply, no read-back. The next round starts with:
```
Saved:
- Commands: install from `registry-a`.
- Commands: publish to `registry-b`.
```

## Glossary round

Follow `references/glossary.md`, section 3. In short:
- Ask every shared, stale and new word in the session that the code doesn't answer. No cap. Don't leave words open for the PR.
- Words are asked in their area's rounds, at the start of the area. Batches of about 10 lines, as many as needed. Clashes first, then words in names of types, folders and tickets.
- One word per line with your guess and where you saw it. People reply in the same shape. Never join words with ";".
- No read-back: the next round starts with "Saved:", one word per line. Every word ends defined, same as the shared glossary, not a domain word, or in `gaps.md` with who might know.

## Tags

Tags say who answers first. They are for you, never shown to people.

| Tag | Meaning |
|---|---|
| **[SCAN]** | You answer from the repo, CI and named sources. People only confirm or fix |
| **[MIX]** | You draft a guess with evidence. People add what is not written down |
| **[ASK]** | Lives only in heads. Ask directly, as a dig question |

Don't tag or sort questions by job role, and don't ask "is this for the tech lead?". Anyone in the room may answer. "Who might know" belongs only on gaps.

## Order

1. Purpose and users first. The sources found by discovery are confirmed in the first round after it is back (SKILL.md, phase 1).
2. Then one area at a time, so people don't switch context. "Whole repo" first (the Top 15 and base questions that are true everywhere), then the other areas, riskiest first (where a wrong guess gives silent wrong data, lost work or a broken release).
3. Inside an area:
   1. Its words, clashes first.
   2. Its "never", "check with me first" and "silent wrong output" questions: they guard against the worst damage.
   3. What docs, READMEs, existing AGENTS.md files and the wiki say about it.
   4. What the code shows that needs a person (intent, which pattern for new code), and our guesses to confirm.
   5. Its other dig questions.
   6. Its deep dive, if it is a risky area.
4. An item whose "Needs" parts are not back yet waits; ask the next one.
The full list holds the Top 15, every base question the scan didn't answer, and the product-specific questions you generate from the scan (examples at the end). All of them are asked; the order only says which come first.

The tables below list topics, not wording. Turn each into one-topic questions in the chat format.

## Top 15 (usually first on the list)

1. What is the exact command to verify a change (lint, typecheck, one test file, full test)? **[SCAN]**
2. Which commands need a service, env var, login or secret, and which are slow or flaky? **[MIX]**
3. Where is the code misleading: old patterns not to copy, folders that look dead but are live, build output that looks like source? **[ASK]**
4. What must an agent never edit, run or touch? **[ASK]**
5. What needs a human OK first (new dependency, public API change, translations, assets)? **[ASK]**
6. Which conventions differ from the framework defaults? Which file is the best example to copy? **[MIX]**
7. Which repos make up the product, and which pairs must change together, in what order? **[MIX]**
8. Who consumes us, how, and what contract must stay stable? **[MIX]**
9. Which words would a new dev misread? What do they mean here? (the glossary round) **[MIX]**
10. What broke in your first month? What would you warn a new teammate about? **[ASK]**
11. What silently gives wrong output instead of failing? **[ASK]**
12. Think of a time an agent (Copilot, ChatGPT, any) said something with confidence about this repo that was wrong. What did it say, and what was true? Example answer: "It said the bug had to be in the cache. We lost a day; it was the serializer." **[ASK]**
13. Which decisions are settled and must not be reopened, and why? **[ASK]**
14. What must a change add as tests, and what cannot be tested automatically? **[ASK]**
15. Which docs can be trusted, which are out of date, and when should AGENTS.md be updated? **[MIX]**


## Base questions

**Not relevant here, by group.** Rows that don't fit this repo can be closed together, one question per group. Name the rows and say why you think they don't fit:
"shelfkit is a library with no servers. Release and environments: environments and URLs (E1), rollback (E5). Does any of this apply here? (Recommended: no, if that matches.)"
- "No" marks those rows "not relevant here", by that person. "Yes" or "some": each row that applies goes back on the list on its own.
- Only rows the scan didn't answer. Rows with a finding are confirmed as usual, never closed this way.
- Never close a group on your own guess; a person answers. Record the rows and the answer in `answers.md`.

**1. Product and users**

| # | Question | Tag |
|---|---|---|
| P1 | In one sentence, what does this product do and for whom? | MIX (README, Confluence vision) |
| P2 | Who consumes us? End users, other apps (planners), other teams? Which consumer breaks loudest if we get it wrong? | MIX (deps, Confluence) |
| P3 | What must never get worse for users? (accuracy of measurements, performance on low-end devices, accessibility, a specific flow) | ASK |
| P4 | What is in scope and explicitly out of scope? What do people keep asking us to build that belongs to another team? | ASK |
| P5 | Which flows is a change most likely to touch, and how do you check each one by hand? | ASK |
| P6 | Which markets, locales, units or devices behave differently? | MIX (translations repo, config) |

**2. Domain glossary**

| # | Question | Tag |
|---|---|---|
| G1 | Words a new dev would misread, and what each means here. Asked in the glossary rounds | MIX (agent extracts candidate terms from code, Jira, Confluence) |
| G2 | Where does the code name differ from the business name for the same thing? | MIX |
| G3 | Which terms look the same but mean different things in different repos or teams? | ASK |
| G4 | Which names are internal codenames (products, systems, projects), and what is behind each? | MIX |
| G5 | Units, coordinate systems, axes and origins: what is the convention and where is it converted? | MIX (code) |


**3. Architecture and boundaries**

| # | Question | Tag |
|---|---|---|
| A1 | What are the main modules and what does each own? (agent shows its map, team corrects) | SCAN |
| A2 | Where is the code misleading? Old patterns everywhere that new code must not copy? Folders that look dead but are live? | ASK |
| A3 | Which module boundaries must not be crossed? What may import what? | MIX (import graph) |
| A4 | What lives outside our repo but behaves like part of it (enablers, shared libs, services)? Who owns it? | MIX |
| A5 | What is generated, vendored, build output (`lib/`, `dist/`) or copied from elsewhere, and must not be hand-edited? | SCAN |
| A6 | Where is state held and who may change it? (store, undo/redo, scene graph, server) | MIX |
| A7 | What are the performance hot paths and budgets? | ASK |
| A8 | What security or privacy rules apply? (data we must not log, auth, secrets) | ASK |

**4. Repos and how they relate**

| # | Question | Tag |
|---|---|---|
| R1 | Which repos make up the product? Which are active, archived, or sandboxes? | SCAN (GitHub org, push dates) |
| R2 | Upstream: what do we depend on, and how do we get new versions (package, git ref, copy)? | SCAN (manifests) |
| R3 | Downstream: who consumes us, how (npm, script tag, iframe, API) and what contract must stay stable? | MIX |
| R4 | A change in repo X usually needs a matching change in repo Y. Which pairs? In which order do they ship? | ASK |
| R5 | How do you test a local change of repo X inside repo Y (link, sandbox, preview env)? | MIX |
| R6 | Which repo is the source of truth for shared things (translations, assets, types)? | MIX |

**5. Build, test, run commands**

| # | Question | Tag |
|---|---|---|
| B1 | Exact commands: install, dev server, build, lint, typecheck, unit test, one single test file, e2e. | SCAN (package.json, Makefile, CI) |
| B2 | Which of these is the real entry point when several look right? | MIX |
| B3 | Which commands need a running service, env var, VPN, login, or secret? Where do you get it? | MIX (.env.example, CI) |
| B4 | Which commands are slow or flaky? What do you run instead before pushing? | ASK |
| B5 | Required tool and runtime versions (node, package manager, browser)? | SCAN |
| B6 | How do you see a change working in 2D and 3D by hand? Is there a sandbox or demo page? | MIX |

**6. Conventions (code, naming, commits, PRs, branching)**

| # | Question | Tag |
|---|---|---|
| C1 | Which conventions differ from the usual defaults of our framework? (an agent follows defaults unless told) | MIX (lint config, sample of recent code) |
| C2 | Naming of files, components, tests, CSS, events. Where is the best example file to copy? | SCAN, confirm "golden file" |
| C3 | Error handling, logging, feature flags: which helper is the agreed one? | MIX |
| C4 | Commit message format and ticket reference? | SCAN (git log) |
| C5 | Branch naming, base branch, rebase or merge, squash? | SCAN (git, branch rules) |
| C6 | PR template, size norm, who reviews, how many approvals, what reviewers always check? | MIX (.github, past PRs) |
| C7 | What do reviewers comment on most often? (agent mines last 50 PR review comments, team confirms the ones that repeat) | SCAN then confirm |
| C8 | Which rules are enforced by CI or lint already? (those do not need prose) | SCAN |

**7. Testing strategy**

| # | Question | Tag |
|---|---|---|
| T1 | Which kinds of tests exist, where, and which ones count as "done"? | SCAN |
| T2 | What must a new feature or bug fix add as tests? | ASK |
| T3 | What is hard to test automatically (3D rendering, drag, touch) and how do you cover it? | ASK |
| T4 | Snapshot, visual or golden files: when is updating them OK? | MIX |
| T5 | Known flaky tests and what to do when they fail? | MIX (CI history) |
| T6 | Test data and fixtures: where, and which must not change? | MIX |

**8. Release and environments**

| # | Question | Tag |
|---|---|---|
| E1 | Environments and their URLs. What is each for? | MIX (CI, Confluence) |
| E2 | How does a change go from merge to production? Who presses the button? | MIX (CI, release pages) |
| E3 | Versioning rules. What counts as breaking for consumers? | MIX |
| E4 | How do consumers pick up a new version, and who tells them? | ASK |
| E5 | Rollback: how, how fast, who? | ASK |
| E6 | Release notes and changelog: who writes, from what? | MIX |
| E7 | Support rota and what an agent should hand to the support person instead of fixing. | MIX (Confluence) |

**9. Gotchas and "things that bite new people"**

| # | Question | Tag |
|---|---|---|
| X1 | What broke in your first month here? | ASK |
| X2 | What would you warn a new teammate about before their first PR? | ASK |
| X3 | Which bugs keep coming back? What is the real cause? | MIX (Jira bug clusters, reverts in git log) |
| X4 | What looks like a bug but is intended? | ASK |
| X5 | What silently produces wrong output instead of failing? | ASK |
| X6 | A time an agent said something with confidence about this repo that was wrong. What did it say, what was true? (strongest signal: observed mistakes; use the prompt from Top 15 #12) | ASK |
| X7 | Which values, enums, IDs or files look deprecated but must never be removed? | ASK |

**10. Decisions and their reasons (ADRs)**

| # | Question | Tag |
|---|---|---|
| D1 | Which big decisions shape the code today, and why? (agent lists candidates from Confluence spikes and big PRs) | MIX |
| D2 | Which decisions are settled and must not be reopened by an agent "improving" things? | ASK |
| D3 | Which decisions are still open? (they go to `gaps.md`, not into a file as settled) | ASK |
| D4 | Which alternatives were tried and dropped? | ASK |
| D5 | Is there a migration in progress (old and new pattern side by side)? Which direction is new code expected to go? | MIX |

**11. What agents must never do**

| # | Question | Tag |
|---|---|---|
| N1 | Files, folders, configs, generated code the agent must never edit? | MIX |
| N2 | Commands it must never run (deploy, publish, migrations, force push, prod access)? | ASK |
| N3 | Data it must never touch, log or send outside (customer data, secrets, keys)? | ASK |
| N4 | Which actions need a human first (new dependency, public API change, translation keys, assets)? | ASK |
| N5 | Which of these must be enforced (hook, deny rule, CI) because "almost always" is not enough? | ASK |

Write these as three lists (GitHub's "always do / ask first / never do" boundaries, from its 2,500-repo study), with only what people said or picked (rule 8 in "How to ask"). Move zero-exception rules into hooks or permissions, per Anthropic best practices.

**12. Where to ask**

| # | Question | Tag |
|---|---|---|
| O1 | Which questions go to other teams (enablers, platform)? Name the team handle or channel. | MIX |
| O2 | When the agent is unsure, should it ask, guess and flag, or stop? | ASK |

**13. Where docs live and how trustworthy they are**

| # | Question | Tag |
|---|---|---|
| W1 | Where is knowledge kept: README, Confluence space, Jira, ADRs, Slack, Figma, heads? | MIX |
| W2 | For each source: current, partly stale, or do-not-trust? (agent lists, team rates) | MIX |
| W3 | Which Confluence pages are canonical? Which are history only? | MIX |
| W4 | When docs and code disagree, which wins? | ASK |
| W5 | When should the AGENTS.md files be updated: in the same PR as the code change? | ASK |


## Product-specific questions (generate these)

After the base set, write your own questions from what you found. Good sources:
- every domain term without a clear definition,
- every place where docs and code disagree,
- every migration in progress,
- every repo the product depends on or that depends on it,
- every rule that looks like a business rule hidden in code (tolerances, rounding, limits).

Example, for a 2D and 3D room editor:
* What does the 2D view own vs the 3D view? Where do they share a model?
* Which repos split the work (engine, renderer, editor)? Which integration repo glues them?
* What does the shared library take from the editor and what does it own? Can a change there break a consuming app?
* What app-specific behaviour has leaked into the shared editor that should not have?
* Which measurement or geometry rules (tolerances, rounding, snapping, wall thickness) are business rules and not just code?
* Accessibility on critical flows: what is the bar and how is it tested?
