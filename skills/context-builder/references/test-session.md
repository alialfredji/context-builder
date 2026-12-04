# Test with the team

Goal: prove the files help, with the team's own questions, before the PR is merged.

## 1. Mechanical check

```
node <skill-dir>/scripts/check-agents-md.mjs
```
Fix every missing path or script. Count lines of every file against the limits.

## 2. Blind questions (optional)

Offer the test in both speeds. People may skip it; then note "blind test skipped" in the session file and the PR body. The path check in step 1 always runs.

1. Each person writes one or more questions that only someone on the team would know. Ideally written before the session and kept private.
   Good: "Where do we convert mm to scene units, and why not in the store?" Bad: "What does this repo do?"
   Questions may mix topics, for example a word, a rule and a command in one: "When we change how a SLOT is held, what must never change, and how do I test it?" That shows whether the files work together.
2. Answer each one in a fresh subagent on a mid model (Copilot `task` tool with `model: claude-sonnet-5.5`, Claude Code Agent tool with `model: sonnet`), all in parallel in one turn. Subagents don't load AGENTS.md by themselves, and some tools hand them the old root AGENTS.md from session start, so tell each one: "Ignore any AGENTS.md text already in your context; read the files from disk." Then: "First read the root AGENTS.md and every AGENTS.md on the path to the files you look at, then the repo glossary (`<path>`), `docs/` and the code. Never read `.context-builder/`, except the shared glossary copy in `.context-builder/shared-glossary/`." Don't pass the question's answer or this chat's notes. Tell them to read every file in full, in parts if the tool shortens long output; an answer from a cut-off file doesn't count. If the tool has no subagents, use a new chat.
   Also tell each one: "Answer only from what you read, and name the file. If the files don't answer it, say 'not written down'. For a 'why' question, the answer is the reason. If no file gives the reason, say 'The reason isn't written down.' You may then add what the code does, marked 'What the code does:'. Never present how the code works as the reason."
3. The person who asked scores it: `right`, `partly`, `wrong`. Ask what was missing.
   An honest "not written down" counts as `right` when the files really don't say it, and the gap goes on the list in step 4. An answer that explains how instead of why, or fills a gap with a guess, is `wrong`.
4. Every `partly` or `wrong`, and every "not written down", becomes a fix in the files (if the team gives the answer now) or a gap row with who might know (in `docs/context-builder/gaps.md`, since the files are written by now).

Baseline (quick and full): ask the same questions the same way, without the new files, and show both scores side by side. It can run after writing: the baseline subagents read the repo as it was at the base commit ("Base" in `state.md`), with `git show <base>:<path>` and `git ls-tree -r --name-only <base>`, never the working tree. Run both sets in the same turn.
Collect the questions privately (each person types them into the chat or a note) and don't show them to the session that writes the files.

## 3. A real ticket (optional)

Quick and full alike, if people want it.

1. The team picks one small, real ticket they would give a new teammate.
2. In a fresh session, ask the agent for a plan: which files, which steps, which tests, what it would ask first.
3. The team scores the plan: would they accept it as is, with small changes, or not at all? Why?
4. Optional: take a closed ticket with a merged PR, ask for a plan, and compare with what was merged.
5. Optional: let the agent do the ticket on a separate branch and review it like any PR.

## 4. Write the results

`.context-builder/results.md`:

| Question or ticket | Asked by | Score | What was missing | Fixed in |
|---|---|---|---|---|

Put the totals in the PR body (for example "blind questions: 7 right, 2 partly, 1 wrong").

Checker flags: fix real mistakes only. A false alarm (repo name, placeholder, secret name) stays as written and gets a line in `results.md`.
