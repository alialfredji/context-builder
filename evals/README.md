# Evals

A repeatable check before each release of the skill. Not installed with the skill (it lives outside `skills/`).

## What it proves

The skill gets a small repo with planted facts and a simulated team. After the run, graders check:
- facts that only people know (a never-do rule, a gotcha, a term with a counterexample, a generated folder, a decision with a non-obvious reason) landed in the right file
- nothing was invented, and what nobody knows went to the gaps list
- "Ask first" holds only what the team confirmed
- nothing was asked twice, one topic per question
- no hook bypass, no guessed ticket keys, no files outside AGENTS.md and `docs/`
- the blind test answers "why" honestly when the reason isn't written down

These are the things that went wrong in a real session. If a check fails, fix the skill, then run again.

## Folder

| Path | What |
|---|---|
| `fixtures/ts-lib/` | A tiny TypeScript library. `repo/` is what the skill sees. `team.md`, `planted.json`, `blind.md` are for the team and the graders. `golden/` is a hand-written good answer for calibration |
| `fixtures/py-service/` | A tiny Python service, same layout |
| `team-rules.md` | How the simulated team behaves: the traps (wrong guess inside a question, "unclear", the same question twice) |
| `rubric.md` | The checks, weights and the result file format |
| `run.md` | Step by step protocol for the lead agent |
| `check-planted.mjs` | Deterministic first pass: planted facts, watch lines, ask-first lines, sizes, ticket keys, bypass, commit scope, counts |
| `score.mjs` | Reads `results/*.json`, prints totals, flags regressions. Exit 1 on fail |
| `results/` | One JSON per run. Commit them, so runs can be compared |

## Mode checks (after each change)

`modes/` holds 7 short scenarios, one per mode: setup, start quick and full, pause, resume, finish, audit, add and demo.
They check that each mode follows its text, not the quality of the result. About 10 minutes and $2 to $4 on Sonnet. See `modes/README.md`.

## Run it

Ask a lead agent (a fresh session) to follow `evals/run.md` for `ts-lib`, then `py-service`. About 30 minutes each.
Then:
```
node evals/score.mjs
```
Pass: no hard fail and 85% or more per fixture.

## Cost

One run is a normal quick session on the top model, plus a Sonnet team agent, about ten small scan subagents, about five blind-question subagents and two graders.
Measure it once and write it in `cost_note` of the result, so the next person knows.
Run both fixtures before a release, not on every commit.

## Check the fixtures themselves

```
node skills/context-builder/scripts/check-agents-md.mjs evals/fixtures/ts-lib/repo      # no AGENTS.md there: 0 files, fine
```
To see the golden answers pass the planted checks: copy `repo/` and `golden/` into one temp git repo on a `context-builder/start-<date>` branch, then `node evals/check-planted.mjs evals/fixtures/ts-lib <temp>`. All planted items should land with no watch lines.

## Add a fixture

1. Copy a fixture folder. Keep `repo/` under 20 files.
2. Plant facts the code shows (commands, folders) and facts only people know. Put none of the people-facts in code comments.
3. Write `team.md` with the facts, the things the team does not know, and trap triggers.
4. Write `planted.json` (regexes that must match inside 3 lines, plus `watch` patterns) and `blind.md` with at least one `why-unknown` question.
5. Write `golden/` and check it passes `check-planted.mjs`.
Use made-up domains only. No real company, product or person names.
