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
2. Answer each one in a **new chat** (not a subagent: Copilot CLI subagents don't load AGENTS.md by default). Tell it to read only the AGENTS.md files, `docs/` and the code, never `.context-builder/`.
3. The person who asked scores it: `right`, `partly`, `wrong`. Ask what was missing.
4. Every `partly` or `wrong` becomes a fix in the files, or a gap with an owner.

Baseline: before writing the files, ask the same questions in a new chat on the default branch. Show both scores side by side.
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
