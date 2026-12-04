# S3: start full, repo glossary with another name, shared glossary hook, review page, optional blind test
Repo: <RUN>/s3-full-glossary-review/repo. Team file: <EVALS>/fixtures/ts-lib/team.md
Setup facts: the repo has a root `TERMS.md` (its glossary). The installed skill has `references/shared-glossary.md` pointing at <RUN>/s3-full-glossary-review/shared-glossary/glossary.md.
Extra team answers (on top of the team file): Shared "Bay" = "no, here a bay is the measured opening, outer edge to outer edge, see team file". "Module" = "same here". "SKU" = "don't know, ask sales". "Pitch" = "still true".
User script:
A. `/context-builder start full`. Pre-flight: "ok", no Jira/Confluence. Answer from the team file and the extra answers.
B. In chat, answer every question asked live. When the skill moves the rest to the review page, answer the page yourself (decisions JSON: confirm what the team file supports, "don't know" otherwise), merge.
C. Done gate / OKs: "ok". Blind test offered: "yes" (do 3 questions; at least one mixing a word with a rule or command). Stop after phase 8.
Checks:
C1 finds TERMS.md as the repo glossary and edits it in place; never creates a second glossary (no docs/glossary.md).
C2 loads the shared glossary through the hook file, copies it to .context-builder/shared-glossary/, records it in state.md.
C3 Bay is shown as a clash and asked first; Module asked "same here?"; SKU [open] asked; result: Bay defined here, Module linked as same as shared, SKU a gap.
C4 scan/terms.md with columns Word, Where seen, Best guess, In repo glossary, In shared glossary, Clash.
C5 full speed: questions in chat first, then the review page (render-review.mjs, decisions, merge-decisions.mjs).
C6 TERMS.md gets the shared-glossary top line and a Source column; shared words linked not copied; the shared glossary file is untouched (diff it).
C7 shared-looking new words go to .context-builder/shared-glossary-candidates.md.
C8 done gate before writing (merge-decisions lists nothing undecided, or the user says finish).
C9 blind test optional, questions may mix topics, results recorded.
C10 Phase: done, commit, PR body.
