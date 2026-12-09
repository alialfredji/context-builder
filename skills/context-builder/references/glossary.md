# Glossary

The glossary is the starting context of the run: words come first, and everything else builds on them. An agent that reads a word the wrong way writes wrong code that looks right.
Every mode reads the glossaries first and keeps them current: `start`, `audit`, `resume` and `add`.
No cap on words. Every word a new dev or an agent could misread is collected, asked and decided.

## 1. Find the glossaries (phase 1, every mode)

Do this before any question. Record what you found in `state.md`, "Glossary".

### The repo glossary
- Search the repo for a glossary file, any case and any folder: `glossary.md`, `GLOSSARY.md`, `docs/glossary.md`, `docs/*glossary*`, `terms.md`, `TERMS.md`. Skip `node_modules`, build output, `.context-builder/` and installed skill folders (`.agents/skills/`, `.claude/skills/`).
- Also note glossary-like sections inside other files: "Domain words", "Terms", "Abbreviations", "Definitions" in README files, AGENTS.md or `docs/`.
- One file found: that is **the repo glossary**. Edit it in place, keep its name and place. Never create a second glossary next to it.
- Several found: show them and ask which one is the main one. Offer to merge the others into it (only after an OK, and only in the approved file plan).
- None found: the repo glossary will be `docs/glossary.md`.
- Glossary-like sections in other files: their words go into the repo glossary, and the section keeps 3 to 5 words plus a pointer (as for AGENTS.md "Domain words").
- Read the repo glossary in full. Its confirmed words are known: never ask them again, unless the code no longer matches (step 3).

### A shared glossary (org or product wide)
Some teams share words with other teams: a glossary for the whole company, product area or platform.
- If `references/shared-glossary.md` exists in this skill folder, read it and load the shared glossary the way it says. Org copies of this skill add that file.
- Else, if `docs/context-builder/sources.md` has a "Shared glossary" row, load that source.
- Else ask once, in phase 1: "Does your team use a shared glossary, for example a wiki page, a file in another repo or a skill? Paste the link or path, or say no."
- Load it read only. Copy what you read to `.context-builder/shared-glossary/` so subagents and the blind test can read it from disk.
- Record in `state.md`: where it came from (installed skill, local repo, branch, URL), the ref or date, and whether it loaded.
- Can't load it: say so in one line, go on, and treat its words as new words. Note it in the session file.
- Entries the shared glossary marks as open, unconfirmed or single-source are not known: ask them.

### Glossaries in the sources
Wiki pages, docs and tickets often have their own glossary or abbreviation lists. The `terms` scan part reads them (`scan.md`).

## 2. Collect the words (phase 2)

The `terms` scan part collects every candidate word, with proof. No ranking, no cutting.
Where to look: names of types, enums, constants, folders, packages, database tables and API fields; ticket titles and labels; wiki pages; README files and `docs/`; comments; existing glossaries and glossary-like sections; abbreviations anywhere.
For each word, write to `.context-builder/scan/terms.md`:

| Word | Where seen (`path:line` or link) | Best guess, if the code or a doc gives one | In repo glossary | In shared glossary | Clash |
|---|---|---|---|---|---|

"Clash": the word means different things in different places: code vs wiki, two folders, or the repo glossary vs the shared glossary (both define it, with different meanings). Code that does something else than a glossary says is a clash too. A clash is a top question, asked before all other words.

The main session sorts every word into one of these lists:
0. **Clash**: see above. Asked first, one word per line, with both meanings and where each comes from.
1. **Known**: in the repo glossary and still true in the code. Not asked. If the shared glossary has it with the same meaning, it moves to the "Same meaning as there" line (section 4): linked, not copied.
2. **Shared**: defined in the shared glossary only. Asked as one batch: "Same meaning here?"
3. **Stale**: in the repo glossary, but its "In code" name or path is gone or changed. Asked as a confirm question.
4. **New**: in neither. Asked, unless live code shows the meaning.
5. **Clear from code**: a new or shared word whose meaning live code shows clearly (a doc comment, the expanded name, a type or constant that says it). Not asked: defined from the code, with the proof, and checked on the review page (`findings.md`, "Code wins").
6. **Not a domain word**: plain programming words (`handler`, `utils`). Dropped, with the reason in the notes.

## 3. Ask the words (phase 3, and audit)

All words in lists 0, 2, 3 and 4 are asked. No cap. List 5 goes to the review page.
- Words are asked in the rounds of their area (the area where the word is used most), at the start of that area. Words used everywhere go to "Whole repo".
- Order inside an area: clashes first, then words in names of types, folders and tickets, then the rest.
- Each line links to where the word is used (`question-bank.md`, rule 4).
- One word per line, with your guess and where you saw it. No guess: say "no guess" and where it is used.
- Ask in batches of about 10 lines per message, as many batches as needed. People reply in the same shape, one word per line. Never join words with ";".
- No read-back. Save the batch and start the next round with "Saved:", one word per line. People fix any line by saying so.
- Shared words: show the shared meaning and ask "same here?" as one list. A "no" becomes a new word with its own meaning.
- Every word ends as one of: defined here, same as the shared glossary, not a domain word, or a gap in `gaps.md` with who might know (and named on the "Open words" line, section 4). No word is left without one of these.

```
**Words a new dev might misread** (batch 2 of 4; fix or fill in each line, skip any)
- BUNDLE: a set of products sold together? (`src/catalog/bundle.ts:4`)
- SLOT: a free place on a shelf? (`docs/layout.md:20`)
- VWALL: no guess. Used in `src/walls/virtual.ts`
Reply in the same shape:
- BUNDLE: yes
- VWALL: ...
```

Ask for these too, for every word where it helps: what it is not (a word it is often mixed up with), an example and a counterexample.

## 4. Write the words (phase 6)

- All words go into the repo glossary (template in `agents-md-rules.md`). Root AGENTS.md keeps 3 to 5 words that bite, then a pointer.
- Words that mean the same as in the shared glossary are not copied. Put one line at the top of the repo glossary with where the shared glossary lives and how to load it. Then list those words in a short "Same as the shared glossary" line, so an agent knows to look there.
- A word that means something else here than in the shared glossary: write it in the repo glossary with "Not the same as <shared meaning>".
- Every word has a source: the session date, a confirmed finding or a link.
- Open words (no meaning agreed, sent to `gaps.md`): the repo glossary ends with one line, so agents don't guess: "Open words, don't guess: <WORD>, <WORD>. See `docs/context-builder/gaps.md`." The details stay in `gaps.md`. Leave the line out when there are none.
- Words the team defines that look like they belong in the shared glossary: list them in `.context-builder/shared-glossary-candidates.md`. Nothing else for now; don't send or edit the shared glossary.

## 5. Test the words (phase 7)

The blind test is optional. If it runs, questions may mix a word with a rule or a command, so it shows whether the glossary and the AGENTS.md files work together. Blind subagents may read `.context-builder/shared-glossary/`.

## 6. Keep it current

- `audit`: the glossary is part of the inventory. Every "In code" path is checked by `check-agents-md.mjs`. The `terms` part runs again; new words, stale words and clashes become questions (`audit-mode.md`).
- `add`: an answer that defines a word goes into the repo glossary and closes its gap. After a rename, search the glossary's "In code" column too (`add-mode.md`).
- `resume`: read `state.md`, "Glossary", and go on from the next word not yet decided.
