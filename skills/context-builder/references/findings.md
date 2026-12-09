# Findings

The scan turns what it learns into findings. People judge them in `.context-builder/review.html`.
Nothing goes into a context file without evidence, and nothing inferred goes in without a person's OK.
Format adapted from Ali's ai-native-kit (`project-onboarding` skill).

## Three levels of trust

| Level | Meaning | How people see it |
|---|---|---|
| **Verified** | You ran it or read it directly: a command passed, a path exists, CI runs X. `observed: true`, `confidence: high` | Shown under "Seen in the code", with one "Mark the rest as right" button. People only mark what is wrong |
| **Inferred** | You concluded it from patterns, history or docs. `observed: false` (or confidence below high) | Shown under "Please check our guesses". The team decides each one |
| **Unknown** | Only people know: why, for whom, what words mean, what must never happen | A question (`kind: question`) |

"Don't know" from the team on a finding: a verified finding (ran it, read it) stays and may be written, with its evidence. An inferred finding becomes a gap "to confirm", never a fact.

## Code wins

What live code shows is right. Live code is code that runs: not only tests, migrations, fixtures, build output, examples or docs.
- A doc, the wiki, an AGENTS.md line or the glossary says X, and live code does Y: a verified `stale_line` (or the matching kind) with the fix "write Y". It goes on the review page, not into the chat rounds.
- An AGENTS.md rule that live code breaks in many places ("always use the `@/` alias", broken in 766 files): a verified `stale_line` whose fix makes the line match what the code does. People can reject it on the page.
- A word whose meaning live code shows clearly (a doc comment, the expanded name, a type or constant that says it): defined from the code, with the proof, on the page (`glossary.md`, section 2).
- Still asked in chat: what the code can't say. Why something is the way it is, what must never happen, and which pattern new code should use when two are both in wide use.

Every finding and question gets an `area` (the part of the product it is about, `question-bank.md`, "The full list") and links to where it was found in `evidence`.

## `.context-builder/findings.json`

```json
{ "version": 2, "project": "room-editor", "commit": "<git rev-parse HEAD>",
  "findings": [
    { "id": "F001", "kind": "command", "section": "Commands",
      "found": "package.json:14 has a test script. I ran it on one file.",
      "title": "Unit tests for one file run with: yarn vitest run <file> (4 s)",
      "value": { "command": "yarn vitest run packages/editor/src/a.test.ts" },
      "evidence": ["package.json:14", "ran: yarn vitest run packages/editor/src/a.test.ts -> 12 passed in 4.1s"],
      "confidence": "high", "observed": true },
    { "id": "Q001", "kind": "question", "topic": "domain", "section": "Glossary",
      "title": "What do BYOX and Aspect mean here?",
      "why": "Agents misread short names.",
      "terms": [ { "term": "BYOX", "guess": "Build your own X, a planner app" }, { "term": "Aspect" } ],
      "answered_in_session": { "answer": ["BYOX: Build your own X, a planner app", "Aspect: an interface that brings OOP ideas to ECS"], "round": 2 } },
    { "id": "Q002", "kind": "question", "topic": "release", "section": "Release",
      "title": "Where do consumers install the package from?",
      "why": "The install line in AGENTS.md.",
      "suggested": ["From the team feed", "From the common feed"] }
  ] }
```

Fields:
- `id`: `F001...` for findings, `Q001...` for questions. Local to this run. Never use them in tickets, commits or PRs.
- `title`: one plain sentence anyone on the team can judge. One claim per finding. Every title is unique and names its topic, because folded rows show only the title: "What do BYOX and Aspect mean here?", never "What do these words mean here?". Don't join several facts with `;`: split them into findings (the page shows a `;` list as separate lines, but it reads worse).
- **Findings are statements, never questions.** "README says Node 22.2+, package.json needs 22.20" is right. "Which is wrong?" is not: the reply "Correct" means nothing then. If you need an answer, make it `kind: question`. The render script rejects a finding whose title ends with `?`.
- `found` (optional, recommended): one line on what you saw and where. The page shows it first under "Where this comes from", folded with the evidence, so the card itself stays one strong line.
- `evidence`: `path:line` that exists, `ran: <cmd> -> <result>`, `git: <fact>`, a PR link, a Jira key, a Confluence page link. No evidence, no finding. Paths relative to the repo root (or to `.context-builder/`, like `scan/commands.md`) become VS Code links on the page.
- `observed`: `true` only if you saw it directly. `confidence`: honest. Low is fine.
- `section`: where it would go (Commands, Conventions, Gotchas, Invariants, Glossary, Related repos, Decisions, Boundaries, Docs).
- No owner roles. The page doesn't split work by role; the session only needs answers. `owner` from older files is ignored. Who might know an open gap goes in `gaps.md`, not here.
- Questions also need `why` (what you'd write differently) and `topic`: `purpose`, `domain`, `journeys`, `never`, `ask_first`, `gotchas`, `decisions`, `related_repos`, `testing`, `release`, `docs`, `other`.
- `suggested`: a list of possible replies, one per line on the page (a single string still works). Only when you have evidence for them, and never one guess dressed up as the question. For questions that only live in heads (gotchas, never, decisions), leave it out, so tired people don't just click "yes".
- `terms`: for word questions. A list of `{ "term", "guess" }` (guess optional). The page shows one line per word to fill in, and saves the answer as a list (`- BYOX: ...`), never joined with `;`.
- `answered_in_session`: set it on every item the team already answered or confirmed live: `{ "answer": "<text>" or ["line", "line"], "round": 2 }`. Write the answer as said, with the team's own words. These items go to a folded "Answered in the session" section at the end of the page. The team only checks them ("Still right" or "Fix the answer"); they are never asked again. Only items without it are open. Update `findings.json` after every round, before you render the page.

Older files (version 1, from v0.5.0) still render: a string `suggested`, `owner` and `hotspot` items are accepted.

## Kinds

| kind | value | Goes to |
|---|---|---|
| `command` | `command`, `needs` (env, service, login) | AGENTS.md Commands |
| `broken_command` | `command`, `error` | question: what do you run instead? |
| `protected_path` | `pattern`, `reason` (generated, vendored, frozen) | Boundaries: Never |
| `convention` | `rule`, `example_file` | Conventions (only if it differs from framework defaults and no linter enforces it) |
| `gotcha` | `trap`, `do_instead` | Gotchas |
| `invariant` | `rule`, `where_enforced`, `test_hint` | Invariants (units, coordinates, tolerances, business rules) |
| `never_rule` / `ask_first_rule` | `rule` | Boundaries |
| `glossary_term` | `term`, `meaning`, `code_name`, `not_to_confuse_with`, `example`, `counterexample`, `source` | 3 to 5 in AGENTS.md, all in the repo glossary (`glossary.md`). Not counted in the findings cap |
| `related_repo` | `repo`, `role`, `contract`, `ships_with` | Related repos |
| `decision` | `decision`, `reason`, `alternatives` | Settled decisions (one line) or `docs/decisions/<title>.md` |
| `architecture` | `summary` | `docs/architecture.md` (only if the team finds it useful; as long as it needs to be) |
| `profile_fact` | `field` (purpose, users, journeys, data, environments, owners), `value` | Top of AGENTS.md (one line) or the PR body |
| `doc_source` | `link`, `trust` (current, partly stale, don't trust), `read_when` | Docs index |
| `instruction_merge` | `source`, `keep[]`, `drop[]` | when old CLAUDE.md, copilot-instructions, .cursorrules exist |
| `stale_line` | `file`, `line`, `verdict` (`stale`, `incomplete`, `conflict`, `unclear`, `derivable`, `misplaced`, `duplicate`), `problem`, `fix` | audit mode |
| `question` | none | answers go wherever they belong |

## Size

- No cap. Every finding with evidence is kept and goes on the full list (`question-bank.md`). Merge duplicates instead of cutting.
- The review page shows what was answered live apart from what is still open, so nothing is asked twice.
- Skip anything lint, types or CI already enforce. No findings from git churn alone (which files change often): the team can't act on them.
- `undecided` after the merge is not an end state: those findings go back on the list and block the done gate.

## Review page

- Render it: `node <skill-dir>/scripts/render-review.mjs [repo-root] --serve --open`. Run it in the background and keep it running while people review. It prints one line for each save.
- Order on the page: questions still open, our guesses, what was seen in the code (each grouped under a plain name per kind), then the folded "Answered in the session". Evidence, confidence and the id sit behind "Where this comes from" on each item.
- The page has one **Save** button, in the bar at the bottom with the progress and a **Next** button that jumps to the next item without a reply. Served this way, it writes `.context-builder/decisions/<name>-<date>.json` itself. Saving again replaces that person's file.
- The server listens on this machine only (`127.0.0.1`). For people on other machines, send them `.context-builder/review.html` (one self-contained file, no server needed). They open it as a file: Save then downloads the file and tells them to move it to `.context-builder/decisions/`, or to drop it in the chat.
- Without `--serve` the script only writes `review.html`.

## Decision files

`{ "version": 2, "project", "findings_hash", "reviewer", "decided_at", "decisions": [ { "id", "decision", "text" } ] }`

`decision` is one of:
- `accept`: the finding is right, or the live answer is still right.
- `reject`: the finding is wrong.
- `correct` (needs fix): `text` holds what is true, or the fixed live answer.
- `answer`: `text` holds the answer to an open question. Word lists come as `- TERM: meaning` lines.
- `unknown`: nobody here knows.

## After review

1. Run `node <skill-dir>/scripts/merge-decisions.mjs`. It reads every file in `.context-builder/decisions/`, writes `.context-builder/decisions.json` and prints conflicts. If someone sent a file in the chat, save it into that folder first.
2. Status per item: `accept`, `reject`, `correct`, `answer`, `unknown`, `conflict`, `undecided`, and `answered_in_session` (answered live, nobody changed it: use the live answer).
3. Conflicts: show both answers and let the team decide. Never pick one yourself. A conflict is itself a finding: agents will meet the same confusion.
4. `correct` and answers: use the person's text. `unknown`: add to `gaps.md` with who might know (a person or team the group names).
5. A rejected finding never goes into a file. If it was wrong because the docs are wrong, add a `doc_source` with `trust: don't trust`.
