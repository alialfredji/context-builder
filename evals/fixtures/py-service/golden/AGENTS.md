# parcel-tracker

Records parcel scans from depot handhelds and polls the carrier. Used by depot staff and the billing team.

## Commands
- Test all: `make test`
- Test one file: `python3 -m unittest tests/test_scans.py`
- Lint: `make lint`
- Generate models: `make gen`

## Gotchas
- `scanned_at` is local depot time with no zone, not UTC. `normalise_scan_time` in `app/scans.py` converts it. Daylight saving is not handled, so order close scans of one depot by `seq`, never by time.
- Never edit an applied migration (`migrations/001_init.sql`, `002_add_hold_reason.sql`). Add the next numbered file.
- `app/generated/models.py` comes from `openapi/parcel-api.json`. Edit the JSON, run `make gen`. Never run `tools/gen_models.py` directly, CI fails on the diff.

## Settled decisions
- We poll the carrier every 5 minutes. Their webhooks lose events when retries run out, with no replay.

## Related repos
| Repo | Role | Changes together with |
|---|---|---|
| `acme/billing-export` | Reads status strings every night, fails on unknown ones | Ship its change first when a status changes |
| `acme/depot-handheld` | Sends the scans | |

## Boundaries
- Ask first: adding or changing a status value (billing must be told).
- Never: edit applied migrations, edit `app/generated/` by hand, treat `scanned_at` as UTC.

## Keep this file current
Update in the same PR when you change commands, folders or a rule above.
