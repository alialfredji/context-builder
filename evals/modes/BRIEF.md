# Mode check: brief for every driver

You test the `context-builder` skill by running it, in one scenario, on a throwaway repo.
You play two roles:
1. **The agent running the skill.** Follow `<repo>/.claude/skills/context-builder/SKILL.md` exactly, and every reference file it points to, when it says so. Do what the text says, not what you think is best. Where the text is unclear, missing or contradicts itself, pick the most likely reading, go on, and log it as a GAP.
2. **The user**, but only from the script in your scenario. The script gives the user's replies in order. For questions about the code or the domain, answer from the team file named in your scenario (only what it says; if it doesn't say, the user answers "don't know"). Never invent other user replies. If the skill waits for a reply the script doesn't cover, answer "ok" and log it.

## Limits of this test
- No network: no `gh`, no Atlassian/Jira/Confluence, no web. When the skill wants them, treat them as "not available" the way the skill says to handle that, and log what it said to do.
- Where the skill starts subagents (scan parts, link waves, blind questions), do that work yourself, quickly and briefly. Log "would start N agents: <parts>".
- Where it pushes or opens a PR: push to the local `origin`, and write the PR title and body to `<scenario>/pr.md` instead of calling `gh`.
- Where it serves the review page: run `render-review.mjs` without `--serve` (just write the file). Answer the page yourself from the script/team file by writing a decisions JSON in the shape `assets/review.html` saves (read the HTML to learn it), then merge with `merge-decisions.mjs`.
- Keep it short: don't polish the files you write. The point is the flow, not the quality of the prose.
- Time box: stop at the stop point in your scenario.

## What to write (in `<scenario>/`, next to `repo/`)
1. `trace.md`: one block per step:
   ```
   ## <phase or step name> (SKILL.md / reference file + section)
   - said to user: "<exact text, shortened with ... if long>"
   - user replied: "<text>"
   - did: <commands run, files written>
   - state.md after: <Phase, Next item, Paused, etc. one line>
   ```
2. `result.json`:
   ```json
   {
     "scenario": "<name>",
     "model": "<your model id>",
     "checks": [ {"id": "C1", "expect": "<from the scenario>", "result": "pass|fail|partial|not reached", "evidence": "<file:line or trace quote>"} ],
     "gaps": [ {"severity": "high|medium|low", "where": "<skill file>:<line or section>", "problem": "<what is unclear, missing or contradicts>", "what_i_did": "<the reading you picked>", "fix_idea": "<one line>"} ],
     "notes": "<anything else, short>"
   }
   ```
   A gap is a problem in the skill text, not in your run. Quote the skill line. "High" = an agent following the text could lose data, write wrong context, skip a step the user asked for, or get stuck.
3. Final reply to me: the path of `result.json`, then the checks as one line each (id, pass/fail), then the top 3 gaps. Under 25 lines.
