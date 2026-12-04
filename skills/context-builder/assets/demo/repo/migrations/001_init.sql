CREATE TABLE scans (
  parcel_id TEXT NOT NULL,
  depot TEXT NOT NULL,
  seq INTEGER NOT NULL,
  scanned_at TEXT NOT NULL,
  scanned_at_utc TEXT NOT NULL,
  status TEXT NOT NULL
);
