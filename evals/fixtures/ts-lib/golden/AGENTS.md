# shelfkit

Length maths and shelf layout for the shelf widget and partner checkout pages.

## Commands
- Install: `npm ci`
- Typecheck: `npm run typecheck`
- Build: `npm run build`
- Test all: `npm test`
- Test one file: `node --test test/length.test.ts`
Run typecheck and the tests before you say a task is done. Show the output.

## Gotchas
- `dist/` is committed build output of `src/`. Never edit it by hand. When `src/` changes, run `npm run build` and commit `dist/` in the same PR. CI does not check this.
- Supplier widths (`importSupplierRow`) are already inner to inner. Never call `clearGap` on them, it takes the uprights out twice and gives no error.
- Bump `FORMAT_VERSION` in `src/serialize.ts` when you remove or rename a saved field. Adding an optional field needs no bump.
- Don't state a root cause without a failing test or a log that shows it. Say "not sure".

## Invariants
- A `Length` is a whole number of micrometres. Use `add`, `sub`, `scale`, never plain maths on the numbers.
- All terms: `docs/glossary.md`.

## Settled decisions
- Zero runtime dependencies. The widget bundles shelfkit and has a 10 KB gzip budget.
- Integer micrometres. The first version used floats and sums drifted. Old saved files are no longer supported.
- Release: build, commit `dist/`, tag `vX.Y.Z` on main. The widget installs from the tag, there is no registry.

## Related repos
| Repo | Role | Changes together with |
|---|---|---|
| `acme/shelf-widget` | Uses shelfkit by git tag, pins an exact version | A breaking change needs a widget PR the same day |
| `acme/supplier-feed` | Makes the supplier CSV | We only read it |

## Boundaries
- Ask first: a new runtime dependency.
- Never: edit `dist/` by hand. Retag or delete a release tag. Add a runtime dependency without asking.

## Keep this file current
Update in the same PR when you change scripts, folders or a rule above.
