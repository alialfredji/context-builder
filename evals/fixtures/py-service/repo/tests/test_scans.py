import unittest

from app.scans import normalise_scan_time, order_scans, record_scan


class ScanTests(unittest.TestCase):
    def test_depot_time_to_utc(self):
        t = normalise_scan_time('north', '2026-03-01T10:00:00')
        self.assertEqual(t.hour, 9)

    def test_order_by_seq(self):
        scans = [{'depot': 'north', 'seq': 2}, {'depot': 'north', 'seq': 1}]
        self.assertEqual([s['seq'] for s in order_scans(scans)], [1, 2])

    def test_record(self):
        db = {}
        record_scan(db, {'parcel_id': 'p1', 'depot': 'island', 'seq': 1, 'scanned_at': '2026-03-01T10:00:00'})
        self.assertEqual(len(db['p1']), 1)


if __name__ == '__main__':
    unittest.main()
