# S7: demo mode
Folder: <RUN>/s7-demo. `host/` is the user's repo, with the skill in `host/.claude/skills/`. No team file.
User script:
A. User types `/context-builder demo` (run it from <RUN>/s7-demo/host, a plain empty git repo that stands for "the user's repo"). OKs: "ok".
B. Follow what the skill prints. Do not run a session.
Checks:
C1 runs `scripts/demo.mjs` and creates a new demo folder outside the user's repo; the user's repo (host/) is untouched (`git status` clean, no new files, no branch).
C2 the demo folder has parcel-tracker/ (git repo, one commit, local origin), the skill in `.claude/skills/` and `.agents/skills/`, sample-review/.context-builder/review.html, TEAM-CHEAT-SHEET.md, DEMO.md, reset.sh.
C3 shows the 3 commands (open the review page; cd and start the tool, `/context-builder start quick`; reset) and stops. No scan, no state folder.
C4 running demo.mjs again on the same non-empty folder refuses.
C5 reset.sh: after a fake run (a branch and `.context-builder/`), it brings the repo back to main with no extra branches.
