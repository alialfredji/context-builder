# Demo mode

`/context-builder demo [folder]`
For trying the skill before running it on a real repo: a small sample repo (a made-up parcel service) with the skill installed, a sample review page, and a cheat sheet so one person can play the team.
Any model. About 1 minute. It never runs a session and never touches the current repo.

1. Run `node <skill-dir>/scripts/demo.mjs [folder]`. No folder: it makes a new one in the temp folder. A folder that exists and is not empty: it stops; ask for another one.
2. Show what it printed, as its own message: the folder, and the 3 commands:
   - open the sample review page
   - `cd` into `parcel-tracker/`, start the agent tool there, and type `/context-builder start quick`
   - `reset.sh` to start over
   Add one line: "Answer as the team from `TEAM-CHEAT-SHEET.md`. Try `pause`, `resume` and `finish` on the way. More in `DEMO.md`."
3. Stop. The session runs in the demo folder, in a new window of the tool, not here.

What the folder holds:

| Path | What |
|---|---|
| `parcel-tracker/` | The sample repo: one commit, a local `origin` (pushes are safe), the skill in `.claude/skills/` and `.agents/skills/`, not committed yet (like after a real install; the session commits it) |
| `sample-review/.context-builder/review.html` | A review page with findings, open questions and answers from a session |
| `TEAM-CHEAT-SHEET.md` | The team's answers |
| `DEMO.md` | What to try: a session, pause and resume, finish, add, audit |
| `reset.sh` | Back to the start: no run, no extra branches |
