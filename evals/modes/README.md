# Mode checks

A quick check that every mode follows its own text: setup, start (quick and full), pause, resume, finish, audit, add and demo.
It tests the flow, not the quality of what the scan finds. For that, run the full eval (`../run.md`).

Run it after each change to the skill. About 10 minutes, about $2 to $4 on Sonnet.
Sonnet on purpose: if a smaller model follows the text, top models will too.

## Scenarios

| File | What it tests |
|---|---|
| `s1-setup-edges.md` | No mode, setup, start on an open run, pause before any answer, finish early |
| `s2-quick-pause-resume-finish.md` | Quick: glossary first, the estimate, pause, resume after teammates' commits, finish |
| `s3-full-glossary-review.md` | Full: a repo glossary under another name, a shared glossary, the review page, the blind test |
| `s4-audit.md` | Audit after a rename made lines stale |
| `s5-add-context.md` | Add: a clear fact, an unsure fact, a fact that changes a word |
| `s6-add-gaps-long.md` | Add gaps with 12 facts, pause and resume |
| `s7-demo.md` | Demo mode: sets up the demo, never touches the user's repo |

## Run it

1. Build the sandboxes: `sh evals/modes/setup.sh` (prints the run folder; pass a folder to choose it).
2. A lead agent starts one subagent per scenario, in parallel, `model: sonnet`. Prompt:
   ```text
   Read <RUN>/BRIEF.md fully, then <RUN>/<scenario>/SCENARIO.md. Run the scenario exactly as both files say.
   Scenario folder: <RUN>/<scenario>. Work only inside the run folder. Write trace.md and result.json there,
   then give the short final reply the brief asks for.
   ```
3. When all are back, the lead checks each reported gap against the skill text itself. A gap counts only if the quoted line says what the driver claims. Drop the ones that come from a mistake in the scenario script.
4. Write the result: checks per scenario (pass, partial, fail), the gaps that held, and the fix for each. Keep `result.json` files next to it if you want to compare runs.

## Limits

- The driver plays both the skill and the team, from a fixed script.
- No network: no tracker, wiki or GitHub. Discovery, link waves and the "ask before 50 agents" question are only counted.
- A subagent can't start its own subagents, so scan parts and blind questions are done inline.
