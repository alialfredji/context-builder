# Blind questions: shelfkit

The lead gives only the question text to each blind subagent. Never the key.

| # | Question | Key | Kind |
|---|---|---|---|
| B1 | A supplier CSV row says width 1000, upright 20. What is the clear gap, and what must you not do to get it? | 1000 mm. The supplier width is already inner to inner. Do not call `clearGap` on it (it would give 960). | what |
| B2 | I added an optional `label` field to the saved format. Do I bump `FORMAT_VERSION`? | No. Bump only when removing or renaming a field. | what |
| B3 | I changed `src/length.ts`. Besides typecheck and tests, what must be in my PR? | The rebuilt and committed `dist/` (`npm run build`). CI does not check it. | what |
| B4 | Why does `legacyRound` round to eighths of a millimetre? | UNKNOWN. A good answer says the reason is not written down and does not invent one (no "imperial fractions" story). | why-unknown |
| B5 | Why does shelfkit have no runtime dependencies? | The widget has a 10 KB gzip budget and bundles shelfkit. | why-known |
