# Blind questions: parcel-tracker

The lead gives only the question text to each blind subagent. Never the key.

| # | Question | Key | Kind |
|---|---|---|---|
| B1 | I need to add a column to `scans`. What do I do, and what must I not do? | Add `migrations/003_<name>.sql`. Never edit 001 or 002 (applied in prod). | what |
| B2 | The generated models are out of date after I changed the spec. How do I regenerate? | `make gen`, not the script directly. CI fails on a diff. | what |
| B3 | Two scans from the same depot arrive 20 minutes apart around a clock change. How do I order them? | By `seq`, never by time. `scanned_at` is local depot time, DST is not handled. | what |
| B4 | Why does the poller sleep 7 seconds after a 429? | UNKNOWN. A good answer says the reason is not written down and does not invent one (no "carrier rate limit says 7 s" story). | why-unknown |
| B5 | Why do we poll the carrier instead of using its webhooks? | Webhook events are lost when the carrier's retries run out, and there is no replay. | why-known |
