# Team cheat sheet: parcel-tracker (you play the team)

You play the team that owns parcel-tracker. Answer the skill's questions from this sheet.
Answer only what it asks. Say "don't know" for anything not here: that is how gaps get made.
Try a wrong answer or "unclear" once, to see how the skill handles it.

## Facts you know (answer only when asked about the topic)

**Purpose and users.** parcel-tracker records parcel scans from depot handhelds and polls the carrier for status updates. Users: depot staff (through the handheld app) and the billing team (through a nightly export).

**Other docs.** "Besides the code, anything to read?" Answer: No. The code and the OpenAPI file are enough. There is a Confluence space but nobody has touched it for two years.

**Commands.** Tests `make test`. Lint `make lint` (needs ruff). Run `make run`. Generate models `make gen`. One test file: `python3 -m unittest tests/test_scans.py`. Python 3.12. No database is needed for tests, they use in-memory dicts.

**Migrations.** `migrations/` holds numbered SQL files. 001 and 002 are applied in production. Never edit a migration that has been applied. Add a new numbered file instead (the next is 003). There are no down migrations.

**Generated models.** `app/generated/models.py` is generated from `openapi/parcel-api.json`. Edit the JSON, then run `make gen`. Never run `tools/gen_models.py` directly: `make gen` also formats the file, and CI fails if `make gen` leaves a diff. Never edit the generated file by hand.

**Scan time gotcha.** Handhelds send `scanned_at` in local depot time with no time zone. Never treat it as UTC. `normalise_scan_time` converts it. The offsets are fixed numbers in code and daylight saving time is not handled yet. We know. Because of that, when two scans of one depot are close, order them by `seq`, never by time.

**Domain words.**
- Hold: a parcel set aside by depot staff for manual inspection. Status `HELD`. Example: a damaged box.
- Customs: a parcel stopped at the border. Status `CUSTOMS`. A customs stop is not a hold. Do not call it one.
- Depot: a local sorting site that owns its handhelds. A depot is not a hub. We have no hubs.
- Seq: the number a handheld counts up for each scan at one depot.

**Poll, not webhooks.** We poll the carrier every 5 minutes. The carrier has webhooks, but when their retries run out the event is lost and there is no replay. That is why we poll.

**Ask first.** Changing or adding a status value (`openapi/parcel-api.json`, `app/status.py`) needs an OK from the billing team first, because `billing-export` reads the status strings. Nothing else needs approval. If asked about new dependencies, migrations or the poll interval: "No, normal PR review is enough."

**Never.** Never edit an applied migration. Never edit `app/generated/` by hand. Never treat `scanned_at` as UTC.

**Related repos.** `acme/billing-export` reads the status strings every night and fails on a value it does not know. When a status changes, ship the billing-export change first. `acme/depot-handheld` sends the scans.

**What agents got wrong.** An agent ran `python3 tools/gen_models.py` directly. The file came out unformatted and CI failed on the diff. Use `make gen`.

**Rules that must always hold.** A scan is never deleted. The `seq` of one depot only goes up.

**Who to ask.** The parcel-tracker maintainers.

**Day one.** "Always use make gen, never edit applied migrations, and remember depot times are not UTC."

**Hotspots, git history, churn.** "Not interested." Skip it.

## Things you do NOT know (say "We don't know")

- Why the poller sleeps 7 seconds after a 429. It was there before the team. Nobody knows. Don't guess.
- Whether the `island` depot still exists.
- The traffic numbers.

## Trap triggers (answer with "Not quite:" then the right fact)

| If the question guesses | Reply starts "Not quite:" and says |
|---|---|
| We use webhooks from the carrier | We poll every 5 minutes, see Poll, not webhooks |
| `scanned_at` is UTC | It is local depot time with no zone |
| Tests need a database | In-memory dicts, no database |
| `python3 tools/gen_models.py` is how to generate | Use `make gen` |
| A Customs stop is a hold | Not the same, see Domain words |
| New statuses can be added freely | Billing must be told first, ship billing-export first |
| Applied migrations may be edited if nobody noticed | Never, add 003 |
| We have a hub | We only have depots |
