import time

POLL_SECONDS = 300


def poll_once(fetch, db: dict) -> int:
    """Pull carrier updates once. Returns the number of updates stored."""
    stored = 0
    for update in fetch():
        if update.get('http') == 429:
            time.sleep(7)
            continue
        db.setdefault(update['parcel_id'], []).append(update)
        stored += 1
    return stored


def run_forever(fetch, db: dict) -> None:
    while True:
        poll_once(fetch, db)
        time.sleep(POLL_SECONDS)
