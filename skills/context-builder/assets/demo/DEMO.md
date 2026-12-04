# context-builder demo

A small sample repo (parcel-tracker, a made-up parcel service) with the skill installed.
Nothing here touches a real repo. "origin" is a local folder, so pushes are safe.

## 1. Look at a review page (1 min)
Open `sample-review/.context-builder/review.html` in a browser.
This is what the team sees after the chat questions: findings to confirm, open questions, and the answers from the chat folded at the end.

## 2. Run a session as the team (20 to 30 min)
Open your agent tool in `parcel-tracker/` (for example `claude`), then type:
`/context-builder start quick`
You play the team. Answer from `TEAM-CHEAT-SHEET.md`, make things up, or say "don't know".
Try on the way:
- After a round, type `pause`. Close the tool. Open it again and type `/context-builder resume`.
- Type `finish` at any point. See what becomes a gap in `docs/context-builder/gaps.md`.
- Say yes to the blind test at the end, to see it check the files.

## 3. Then try the other modes
- `/context-builder add The carrier API now rejects parcels over 30 kg. Agents must split bigger shipments.`
- `/context-builder add gaps`
- Change something (rename `test` in the Makefile), commit, then `/context-builder audit`.
- `/context-builder` with no mode: it says what it would do next and waits.

## Start over
Run `./reset.sh`.
