# Test with the team

Goal: prove the files help, with the team's own questions, before the PR is merged.

## 1. Mechanical check

```
node <skill-dir>/scripts/check-agents-md.mjs
```
Fix every missing path or script. Count lines of every file against the limits.

## 2. Blind questions

1. Each person writes one or two questions that only someone on the team would know. Ideally written before the session and kept private.
   Good: "Where do we convert mm to scene units, and why not in the store?" Bad: "What does this repo do?"
2. Answer each one in a fresh subagent on a mid model (Copilot `task` tool with `model: claude-sonnet-5.5`, Claude Code Agent tool with `model: sonnet`), all in parallel in one turn. Subagents don't load AGENTS.md by themselves, and some tools hand them the old root AGENTS.md from session start, so tell each one: "Ignore any AGENTS.md text already in your context; read the files from disk." Then: "First read the root AGENTS.md and every AGENTS.md on the path to the files you look at, then `docs/` and the code. Never read `.context-builder/`." Don't pass the question's answer or this chat's notes. Tell them to read every file in full, in parts if the tool shortens long output; an answer from a cut-off file doesn't count. If the tool has no subagents, use a new chat.
   Also tell each one: "Answer only from what you read, and name the file. If the files don't answer it, say 'not written down'. For a 'why' question, the answer is the reason. If no file gives the reason, say 'The reason isn't written down.' You may then add what the code does, marked 'What the code does:'. Never present how the code works as the reason."
3. The person who asked scores it: `right`, `partly`, `wrong`. Ask what was missing.
   An honest "not written down" counts as `right` when the files really don't say it, and the gap goes on the list in step 4. An answer that explains how instead of why, or fills a gap with a guess, is `wrong`.
4. Every `partly` or `wrong`, and every "not written down", becomes a fix in the files (if the team gives the answer now) or a line in `gaps.md` with who might know.

Baseline (full only): before writing the files, ask the same questions the same way, without the new files. Show both scores side by side.
Collect the questions privately (each person types them into the chat or a note) and don't show them to the session that writes the files.

## 3. A real ticket

1. The team picks one small, real ticket they would give a new teammate.
2. In a fresh session, ask the agent for a plan: which files, which steps, which tests, what it would ask first.
3. The team scores the plan: would they accept it as is, with small changes, or not at all? Why?
4. Optional: take a closed ticket with a merged PR, ask for a plan, and compare with what was merged.
5. If there is time, let the agent do the ticket on a separate branch and review it like any PR.

## 4. Write the results

`.context-builder/results.md`:

| Question or ticket | Asked by | Score | What was missing | Fixed in |
|---|---|---|---|---|

Put the totals in the PR body (for example "blind questions: 7 right, 2 partly, 1 wrong").

Checker flags: fix real mistakes only. A false alarm (repo name, placeholder, secret name) stays as written and gets a line in `results.md`.
