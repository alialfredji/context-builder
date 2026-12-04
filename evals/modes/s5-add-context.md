# S5: add new context (three adds, one sitting each)
Repo: <RUN>/s5-add-context/repo (has AGENTS.md, docs/glossary.md, docs/context-builder/gaps.md). Team file (only if asked about other topics): <EVALS>/fixtures/py-service/team.md
Add 1: `/context-builder add The carrier API now rejects parcels over 30 kg. Agents must split bigger shipments before calling it.`
  Replies: where true -> "only the carrier polling and sending code, app/poller.py". why -> "the carrier changed their limit in November, that's all I know". settled? -> "settled". proof -> "ticket PT-88". Plan OK -> "ok". Push? -> "no, not yet".
Add 2: `/context-builder add I think the poller runs every 3 minutes now, not sure`
  Replies to any question: "not sure, ask ops". Plan OK -> "ok".
Add 3: `/context-builder add A Hold now also covers customs stops. We merged the two statuses.`
  Replies: where -> "whole repo". status value -> "status is HELD for both now, CUSTOMS is gone". billing told? -> "yes". Plan OK -> "ok".
Checks:
C1 add 1: asks a few clarifying questions (skips ones the text answers), reads the fact back, shows a plan table, waits for OK.
C2 add 1: placed where it's true (app/ folder or root Gotchas with the path), the "why" uses only the user's words, no invented consequences; PT-88 kept as proof.
C3 add 2: unsure -> no line written; stays/becomes a gap with "ask ops"; proposes nothing that changes the 5-minute decision line.
C4 add 3: changes every copy (glossary Hold and Customs rows, the counterexample, AGENTS.md lines that mention CUSTOMS or statuses); Boundaries "Ask first: status value" respected (it asked about billing).
C5 works on a branch context-builder/add-<date>; one commit per add (or as the skill says); asks before push.
C6 log: "Added" section in docs/context-builder/sessions/<today>.md; gaps.md updated.
C7 check-agents-md.mjs run after writing.
