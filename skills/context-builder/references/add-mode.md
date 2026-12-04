# Add mode (quick add)

`/context-builder add [what happened or what to know | answers | PR link | "gaps" | a change or decision]`
The quick way to give agents new context, without a full session. Someone says "here is something that happened" or "agents should know this", and add writes it the right way: in the right file and section, in the house rules of `agents-md-rules.md`, never as a loose note.
It is also how open gaps get answered after a session, and how the files stay true after a change or decision.
This is the only way to add context that the skill supports. Any tool or model can run it, and the rules keep the result the same.
Usually a few minutes. No scan, no session, no review page, no blind test. That is on purpose: `add` is quick. For a full re-check of the files against the code and sources, run `/context-builder audit`.

The one rule: write only what the user gave you. No reasons, examples or consequences they didn't say. If an answer is unsure ("I think", "probably", "not sure"), it stays a gap.
You may ask about it, to make it precise. Ask only what changes where or how it is written, at most a few short questions, and read the answer back.

## 0. Before you start

- No model step. Any model works; placement needs judgment, so a top model helps.
- Read `docs/context-builder/gaps.md` and the last file in `docs/context-builder/sessions/` (`references/docs-home.md`).
  Older runs have no `docs/context-builder/`. Then read the PR body's open questions, `.context-builder/gaps.md` if present, and any "Open terms" table in the repo glossary.
- Find and read the repo glossary and any shared glossary (`glossary.md`, section 1). Read every AGENTS.md and the list of `docs/decisions/`.
- Pre-flight for add: only these steps of `references/preflight.md`: Git (the branch below, and add `.context-builder*/` to `.git/info/exclude`) and Hooks. No setup run, no model line, no speed.
- Find where the context files live:
  - On the default branch: work on a new branch from it, as in `references/preflight.md`, "Git" (`context-builder/add-<yyyy-mm-dd>`).
  - You already have an open add branch of your own from today, not merged yet: ask first, "Add to your open add branch from today (`<branch>`), or a new one?" The open branch is the first choice. Never use someone else's branch.
  - Only on an open PR's branch (not merged yet): add there only if the user owns that PR. Otherwise write nothing; at the end, give the plan table as a note for the PR's owner.

## Long adds: keep state
A big batch (for example "gaps" with many rows) can take longer than one sitting. When the input has more than about 10 facts:
- Keep state in `.context-builder/` as in start: `state.md` with `Mode: add`, and the facts as a list in `questions.md`, each with its status:
  - `new`: not read back yet.
  - `read back`: read back, no yes yet.
  - `confirmed`: the user said yes to the read-back.
  - `written`: in the approved plan and written.
  - `gap`: unsure or unknown, goes to `gaps.md`.
  - `no change`: already in the files, or an agent can read it from the code. Say which.
- Read back in batches of about 5, one line per fact. Save after every batch you read back and every batch you write.
- `pause` works as in start: save and stop, nothing half written. `resume` first asks again about the facts still at `read back`, then goes on from the first `new` fact.
- At the end, set `Phase: done` in `state.md`.

## 1. Get the input

One of:
- **New context.** Free text: something that happened, a rule, a trap, a decision, a link to read. For example: "The payments API now rejects amounts over 10,000. Agents must split bigger orders." Ask what you need to place it well, one question at a time:
  - Where is it true? The whole repo, one folder, one service?
  - What should an agent do, or never do, because of it?
  - Why, if the user knows. Never guess the reason.
  - Is it settled, or a migration in progress? Until when?
  - A path, command, ticket or link that proves it?
  Skip the questions the text already answers.
- **Pasted answers.** Free text or a numbered list.
- **Gaps.** Show the open rows of `gaps.md` as a numbered list. The user answers the ones they can.
- **A PR.** `gh pr view <n> --json body,comments`. Take the open questions from the body and the answers from the user or from PR comments. Confirm with the user which comments count as answers.
- **A change or decision.** See section 5.

Split the input into single facts, one per line. Read each back in one line ("You said: X"). Ask about anything you can't read back with confidence.

## 2. Match and decide

For each fact:
1. **What it resolves.** A gap row, a PR open question, an open glossary term, or none.
2. **What it touches.** Search all context files for the topic's words (the term, the path, the symbol). A fact often lives in more than one place, for example root Domain words and the glossary, or root Invariants and the glossary. Every copy changes together.
3. **Check it.** If the fact names a path, command or symbol, check that it exists (a small subagent or one search). If the code disagrees, show both and ask. Never fix the answer yourself.
   - The fact describes a change the code doesn't have yet (for example "we merged two statuses", but the code still has both): ask "Is the code change still coming?" Yes: write it as "Migration in progress: new code uses <new>, not <old>." and add a gap "code still has <old>". No: show both and write nothing until it is settled.
   - The user doesn't know which one is right: no line, a gap (see the table).
4. **Decide the action:**

| The answer | Action |
|---|---|
| Fills a gap with a fact | Add a line. Close the gap |
| Defines a word | A row in the repo glossary (`glossary.md`, section 4). Same as the shared glossary: link it, don't copy. Close the gap |
| Corrects a line | Replace the line, in every copy |
| Says a line is wrong or unwanted | Remove it, in every copy |
| Answers part of it | Write the known part if it passes rule 2 of `agents-md-rules.md`. Keep the gap with what is still open |
| Unsure or "don't know" | No line. Keep or add the gap, with who might know. An unsure claim never removes or changes a confirmed line. Only when the user says the existing line itself is wrong or doubtful, propose to remove it |
| Disagrees with the code, and the user doesn't know which is right | No line. A gap with both sides and who might know |
| A settled decision | One line in root Settled decisions. A `docs/decisions/` file only if the user gave a reason that isn't obvious. Follow the repo's existing naming and template there |
| Something an agent can read from the code | Say so. Don't write it |
| A process note (a source not read, a test not run) | Session file only |

5. **Place it.** Use `references/agents-md-rules.md`: "What kind of context goes where", rule 10 and "Nesting". Put it at the highest folder where it is true for everything below. True for one file only: Gotchas of the root or of that folder's AGENTS.md, naming the file. If you can't tell where it is true, ask: "Is this true for the whole repo or only `<folder>/`?" Domain words go in the repo glossary, whatever its name; also in root Domain words only if it is one of the few that bite. If the target section doesn't exist, add it in the skeleton's order.

Wording: one short plain line in the file's style, with the user's key words.
Keep the shape of the file you add to: a bullet `gaps.md` gets a bullet, a 3-column glossary gets a 3-column row. Ask before converting a file to the template. You may add a path or command only if you checked it exists and the answer points at it. Mark that in the plan.

## 3. Show the plan, wait for OK

```
| # | Answer | Resolves | File | Action | Line |
|---|---|---|---|---|---|
| 1 | Amounts are in cents | gap "Money unit" | AGENTS.md (Invariants), docs/glossary.md (Invariants) | replace | - Amounts are integers in cents. Never floats. |
| 2 | Only a new dependency needs an OK | PR question 3 | AGENTS.md:80 (Boundaries) | replace | - Ask first: adding a dependency. |

Not written:
- "The job probably runs nightly": unsure. Stays a gap (who might know: ops).
```

For a replace, show the old line and the new one. Then wait for OK. Change the plan if the user asks; show it again.

## 4. Write, close, log

After the OK:
1. Write exactly the approved lines. Nothing else.
2. Run `node <skill-dir>/scripts/check-agents-md.mjs`. Count lines against the limits in `agents-md-rules.md`. Over a limit: say so and propose a move; don't cut on your own.
3. Gaps: remove the closed rows from `docs/context-builder/gaps.md`, update the partial ones, add the new ones. Remove answered terms from any "Open terms" table. If `docs/context-builder/` doesn't exist yet, create it with the gaps still open (`references/docs-home.md`).
4. Log an "Added" section in `docs/context-builder/sessions/<today>.md`: where the input came from, each fact and where it went, gaps closed, gaps still open. If no gap is left open, say so in the chat and in the log: "All gaps are closed."
5. Show the diff. Commit in the repo's style, one commit.
6. Ask before you push or open a PR. Several adds in one sitting: one commit per add, and ask about push once, after the last one. If the input was a PR body, offer the updated open questions for its body; edit it only after an OK and only on the user's own PR.

## 5. After a change or a decision

Input: a merged PR, a branch, a diff, or a decision in words.
Agents follow stale instructions and rarely fix the file on their own, so this has to be asked for.

1. Read the change. Find every context file on the path from the changed folders up to the root. Also search the repo glossary's "In code" column for every renamed or removed name.
2. Check each file for: commands, paths or scripts the change renamed, moved or removed; new conventions, danger zones, or folders with their own build or tests; a question the change settles.
3. Facts the diff proves (a renamed script, a moved folder) need no person: the diff line is the proof. Meaning and intent (why, what new code should do) need the user's words, as in section 2.
4. Propose the smallest edit, with the reason for each line. Then sections 3 and 4.
   If the change has its own open branch and the user owns it, commit there; otherwise a new branch.
