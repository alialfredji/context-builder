# Question bank

Use this in phases 1, 3 and 5. Read "How to ask" first. It matters more than which question you pick.

## How to ask

People answer "don't know" when they can't see what you want. Every question must be easy to understand at first read.

There are two kinds of questions. Use both. Keep the whole bank below; "How to ask" only changes the wording.

- **Confirm**: for anything the scan found or guessed. Show it, show the line you plan to write, ask "right, or what would you change?". Fast, covers most of the ground.
- **Dig**: for what lives only in heads and leaves no trace in the code: never-do, surprises, silent wrong output, past incidents, what agents got wrong, settled decisions. Keep these open, so people can tell you things you never thought to ask. Make each one easy to answer with a concrete example from this repo. Example: "Has a script ever done something you didn't expect, like writing when you thought it only read? Which one?" Ask at least 3 to 5 dig questions, even in quick.

Always end the last round with: "What would you tell a new dev on day one that isn't written anywhere?"

Guesses stay guesses. Anything the agent worked out itself ("look in the code") is marked inferred and shown to a person before it goes into a file. If nobody confirms it, it goes on the gaps list, never into AGENTS.md as fact.

1. **Confirm questions: show what you found, then ask to confirm or fix.** Say what you saw and where, and the line you plan to write. The person reacts to a draft; they don't invent from nothing.
   - Bad: "What must an agent never do in this repo?"
   - Good: "`scripts/deleteOrders.js` deletes data and `config/envs.js` lists `prod` as production. I plan to write: 'Never run a script against prod. Only run scripts when the user says so.' Right, or what would you change?"
2. **Say why you ask**, in a few words: which file or line the answer ends up in.
3. **One thing per question.** Never a list of 12 words in one question. Glossary: at most 3 words per question, each with your best guess from the code.
4. **Plain words.** Never use this skill's own terms in a question: role, source of truth, stale, invariant, boundary, ask-first, gotcha, upstream, downstream, findings. Say what you mean:
   | Don't ask | Ask |
   |---|---|
   | Who takes part (roles)? | Is anyone else answering with you, or just you? |
   | Is the code the main source of truth? | Besides the code, is there anything I should read? A link, a doc, another repo. |
   | Which of those are stale? | Is any doc here out of date? I found these: `README.md`, `MIGRATION.md`. |
   | What should an agent ask first about? | Before an agent does which of these, should it check with you? (single choices, one per line) |
   | What are the invariants? | Is there a rule that must always hold, where breaking it gives wrong data without an error? Example: ... |
5. **Give an example answer** for every open (dig) question, taken from this repo when you can. Good dig questions are specific: "`envs.js` lists `staging2` and `preprod-b`, but the deploy docs don't. Are they still used?" beats "Which environments exist?"
6. **Don't ask what you can work out.** Quick speed means one or two people: don't ask who takes part or how much time. Never ask about something the person can't see yet (such as "which of those" before you listed them).
7. **Small rounds.** At most 3 questions per round. In forms use only plain text, single choice or yes/no fields. No multi-select fields: VS Code rejects them. Don't number field titles; Copilot may show them in another order.
8. **"Don't know" or "look in the code".** Go and look, in the code and in the sources the user named. Send a small-model subagent (Haiku) with a precise question; don't spend the top model on reading. Come back with a draft line to confirm. Never send the same question again. If nobody knows, log it in `gaps.md` with who might know.
9. **"I don't understand".** Ask once more, shorter, with a concrete example from this repo. If still unclear, drop it and log it as a gap.
10. **Read each answer back** in one line: "Got it: <what you will write>".

Tags say who answers first. Never ask people to retype what the repo already says: turn it into a finding in `findings.json` and let the team confirm it on the review page.
"I'd have to ask X" is a full answer. Put it on the gaps list with the name.

## Tags and roles
| Tag | Meaning | Who answers |
|---|---|---|
| **[SCAN]** | Agent answers from repo, CI, Jira, Confluence first. Humans only confirm or correct. | Agent, then any dev |
| **[MIX]** | Agent drafts a guess with evidence. Humans add the part that is not written down. | Agent plus the named role |
| **[ASK]** | Lives only in heads. Ask directly. | Named role |

Roles: **PO** (product owner), **Lead** (tech lead / most senior dev), **Dev** (all devs), **Ops** (whoever owns release / support rota), **New** (newest team member, best detector of gotchas).

Rule from Anthropic's manufacturing onboarding interview: any question the scan already answered is asked as **confirm or correct, naming the file**. Never ask people to retype what is in the repo. Accept "I'd have to ask X" as a full answer and put it on the gaps list with the owner.

## Order

1. Phase 1 questions (sources) come first. They are in SKILL.md.
2. Then the Top 15 below.
3. Then the rest of the base questions, area by area, skipping what the scan answered.
4. Then product-specific questions you generate from the scan (phase 5). Examples at the end.

## Top 15 (if time is short)

1. What is the exact command to verify a change (lint, typecheck, one test file, full test)? **[SCAN]**
2. Which commands need a service, env var, login or secret, and which are slow or flaky? **[MIX]**
3. Where is the code misleading: old patterns not to copy, folders that look dead but are live? **[ASK]**
4. What must an agent never edit, run or touch? **[ASK]**
5. What needs a human OK first (new dependency, public API change, translations, assets)? **[ASK]**
6. Which conventions differ from the framework defaults? Which file is the best example to copy? **[MIX]**
7. Which repos make up the product, and which pairs must change together, in what order? **[MIX]**
8. Who consumes us, how, and what contract must stay stable? **[MIX]**
9. Which words would a new dev misread? What do they mean here? **[MIX]**
10. What broke in your first month? What would you warn a new teammate about? **[ASK]**
11. What silently gives wrong output instead of failing? **[ASK]**
12. What has an AI agent already got wrong in this repo? **[ASK]**
13. Which decisions are settled and must not be reopened, and why? **[ASK]**
14. What must a change add as tests, and what cannot be tested automatically? **[ASK]**
15. Which docs can be trusted, which are stale, and who keeps AGENTS.md current? **[MIX]**


## Base questions

**1. Product and users**

| # | Question | Tag | Who |
|---|---|---|---|
| P1 | In one sentence, what does this product do and for whom? | MIX (README, Confluence vision) | PO |
| P2 | Who consumes us? End users, other apps (planners), other teams? Which consumer breaks loudest if we get it wrong? | MIX (deps, Confluence) | PO, Lead |
| P3 | What must never get worse for users? (accuracy of measurements, performance on low-end devices, accessibility, a specific flow) | ASK | PO |
| P4 | What is in scope and explicitly out of scope? What do people keep asking us to build that belongs to another team? | ASK | PO |
| P5 | What are the top 3 flows a change is most likely to touch, and how do you check them by hand? | ASK | PO, Dev |
| P6 | Which markets, locales, units or devices behave differently? | MIX (translations repo, config) | PO, Dev |

**2. Domain glossary**

| # | Question | Tag | Who |
|---|---|---|---|
| G1 | List the words you use daily that a new dev would misread. What does each mean here? | MIX (agent extracts candidate terms from code, Jira, Confluence) | All |
| G2 | Where does the code name differ from the business name for the same thing? | MIX | Dev, PO |
| G3 | Which terms look the same but mean different things in different repos or teams? | ASK | Lead |
| G4 | Which Swedish or product names are internal codenames, and what system is behind each? | MIX | All |
| G5 | Units, coordinate systems, axes and origins: what is the convention and where is it converted? | MIX (code) | Dev |


**3. Architecture and boundaries**

| # | Question | Tag | Who |
|---|---|---|---|
| A1 | What are the main modules and what does each own? (agent shows its map, team corrects) | SCAN | Lead |
| A2 | Where is the code misleading? Old patterns everywhere that new code must not copy? Folders that look dead but are live? | ASK | Lead, Dev |
| A3 | Which module boundaries must not be crossed? What may import what? | MIX (import graph) | Lead |
| A4 | What lives outside our repo but behaves like part of it (enablers, shared libs, services)? Who owns it? | MIX | Lead |
| A5 | What is generated, vendored or copied from elsewhere and must not be hand-edited? | SCAN | Dev |
| A6 | Where is state held and who may change it? (store, undo/redo, scene graph, server) | MIX | Dev |
| A7 | What are the performance hot paths and budgets? | ASK | Lead |
| A8 | What security or privacy rules apply? (data we must not log, auth, secrets) | ASK | Lead |

**4. Repos and how they relate**

| # | Question | Tag | Who |
|---|---|---|---|
| R1 | Which repos make up the product? Which are active, archived, or sandboxes? | SCAN (GitHub org, push dates) | Lead |
| R2 | Upstream: what do we depend on, and how do we get new versions (package, git ref, copy)? | SCAN (manifests) | Dev |
| R3 | Downstream: who consumes us, how (npm, script tag, iframe, API) and what contract must stay stable? | MIX | Lead, PO |
| R4 | A change in repo X usually needs a matching change in repo Y. Which pairs? In which order do they ship? | ASK | Lead |
| R5 | How do you test a local change of repo X inside repo Y (link, sandbox, preview env)? | MIX | Dev |
| R6 | Which repo is the source of truth for shared things (translations, assets, types)? | MIX | Dev |

**5. Build, test, run commands**

| # | Question | Tag | Who |
|---|---|---|---|
| B1 | Exact commands: install, dev server, build, lint, typecheck, unit test, one single test file, e2e. | SCAN (package.json, Makefile, CI) | Dev confirms |
| B2 | Which of these is the real entry point when several look right? | MIX | Dev |
| B3 | Which commands need a running service, env var, VPN, login, or secret? Where do you get it? | MIX (.env.example, CI) | Dev |
| B4 | Which commands are slow or flaky? What do you run instead before pushing? | ASK | Dev |
| B5 | Required tool and runtime versions (node, package manager, browser)? | SCAN | Dev |
| B6 | How do you see a change working in 2D and 3D by hand? Is there a sandbox or demo page? | MIX | Dev |

**6. Conventions (code, naming, commits, PRs, branching)**

| # | Question | Tag | Who |
|---|---|---|---|
| C1 | Which conventions differ from the usual defaults of our framework? (an agent follows defaults unless told) | MIX (lint config, sample of recent code) | Lead |
| C2 | Naming of files, components, tests, CSS, events. Where is the best example file to copy? | SCAN, confirm "golden file" | Dev |
| C3 | Error handling, logging, feature flags: which helper is the agreed one? | MIX | Dev |
| C4 | Commit message format and ticket reference? | SCAN (git log) | Dev |
| C5 | Branch naming, base branch, rebase or merge, squash? | SCAN (git, branch rules) | Dev |
| C6 | PR template, size norm, who reviews, how many approvals, what reviewers always check? | MIX (.github, past PRs) | Lead |
| C7 | What do reviewers comment on most often? (agent mines last 50 PR review comments, team confirms the top 5) | SCAN then confirm | Dev |
| C8 | Which rules are enforced by CI or lint already? (those do not need prose) | SCAN | Dev |

**7. Testing strategy**

| # | Question | Tag | Who |
|---|---|---|---|
| T1 | Which kinds of tests exist, where, and which ones count as "done"? | SCAN | Dev |
| T2 | What must a new feature or bug fix add as tests? | ASK | Lead |
| T3 | What is hard to test automatically (3D rendering, drag, touch) and how do you cover it? | ASK | Dev |
| T4 | Snapshot, visual or golden files: when is updating them OK? | MIX | Dev |
| T5 | Known flaky tests and what to do when they fail? | MIX (CI history) | Dev |
| T6 | Test data and fixtures: where, and which must not change? | MIX | Dev |

**8. Release and environments**

| # | Question | Tag | Who |
|---|---|---|---|
| E1 | Environments and their URLs. What is each for? | MIX (CI, Confluence) | Ops |
| E2 | How does a change go from merge to production? Who presses the button? | MIX (CI, release pages) | Ops |
| E3 | Versioning rules. What counts as breaking for consumers? | MIX | Lead |
| E4 | How do consumers pick up a new version, and who tells them? | ASK | PO, Ops |
| E5 | Rollback: how, how fast, who? | ASK | Ops |
| E6 | Release notes and changelog: who writes, from what? | MIX | PO |
| E7 | Support rota and what an agent should hand to the support person instead of fixing. | MIX (Confluence) | Ops |

**9. Gotchas and "things that bite new people"**

| # | Question | Tag | Who |
|---|---|---|---|
| X1 | What broke in your first month here? | ASK | New first, then all |
| X2 | What would you warn a new teammate about before their first PR? | ASK | All |
| X3 | Which bugs keep coming back? What is the real cause? | MIX (Jira bug clusters, reverts in git log) | Dev |
| X4 | What looks like a bug but is intended? | ASK | PO, Dev |
| X5 | What silently produces wrong output instead of failing? | ASK | Lead |
| X6 | What did an AI agent already get wrong in this repo? (strongest signal: observed mistakes) | ASK | All who use agents |
| X7 | Which values, enums, IDs or files look deprecated but must never be removed? | ASK | Lead |

**10. Decisions and their reasons (ADRs)**

| # | Question | Tag | Who |
|---|---|---|---|
| D1 | Which big decisions shape the code today, and why? (agent lists candidates from Confluence spikes and big PRs) | MIX | Lead |
| D2 | Which decisions are settled and must not be reopened by an agent "improving" things? | ASK | Lead |
| D3 | Which decisions are open, and who owns them? | ASK | Lead, PO |
| D4 | Which alternatives were tried and dropped? | ASK | Lead |
| D5 | Is there a migration in progress (old and new pattern side by side)? Which direction is new code expected to go? | MIX | Lead |

**11. What agents must never do**

| # | Question | Tag | Who |
|---|---|---|---|
| N1 | Files, folders, configs, generated code the agent must never edit? | MIX | Lead |
| N2 | Commands it must never run (deploy, publish, migrations, force push, prod access)? | ASK | Ops, Lead |
| N3 | Data it must never touch, log or send outside (customer data, secrets, keys)? | ASK | Lead |
| N4 | Which actions need a human first (new dependency, public API change, translation keys, assets)? | ASK | Lead |
| N5 | Which of these must be enforced (hook, deny rule, CI) because "almost always" is not enough? | ASK | Lead |

Write these as three lists (GitHub's "always do / ask first / never do" boundaries, from its 2,500-repo study). Move zero-exception rules into hooks or permissions, per Anthropic best practices.

**12. Ownership and who to ask**

| # | Question | Tag | Who |
|---|---|---|---|
| O1 | Who owns each area and repo? Who is the backup? | MIX (CODEOWNERS, commit history) | Lead |
| O2 | Which questions go to other teams (enablers, planners, platform)? Name the channel. | MIX | PO |
| O3 | Who decides product questions vs technical questions? | ASK | PO |
| O4 | When the agent is unsure, should it ask, guess and flag, or stop? | ASK | Team |

**13. Where docs live and how trustworthy they are**

| # | Question | Tag | Who |
|---|---|---|---|
| W1 | Where is knowledge kept: README, Confluence space, Jira, ADRs, Slack, Figma, heads? | MIX | All |
| W2 | For each source: current, partly stale, or do-not-trust? (agent lists, team rates) | MIX | Lead |
| W3 | Which Confluence pages are canonical? Which are history only? | MIX | PO |
| W4 | When docs and code disagree, which wins? | ASK | Lead |
| W5 | Who keeps the AGENTS.md files current after this session, and when (same PR as the code)? | ASK | Team |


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
