from datetime import datetime, timedelta, timezone

DEPOT_OFFSETS = {'north': 1, 'south': 1, 'island': 0}


def normalise_scan_time(depot: str, scanned_at: str) -> datetime:
    """Handhelds send local depot time with no zone. Return UTC."""
    local = datetime.fromisoformat(scanned_at)
    return (local - timedelta(hours=DEPOT_OFFSETS[depot])).replace(tzinfo=timezone.utc)


def order_scans(scans: list[dict]) -> list[dict]:
    return sorted(scans, key=lambda s: (s['depot'], s['seq']))


def record_scan(db: dict, scan: dict) -> None:
    scan = {**scan, 'scanned_at_utc': normalise_scan_time(scan['depot'], scan['scanned_at'])}
    db.setdefault(scan['parcel_id'], []).append(scan)
