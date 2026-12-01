import unittest

from app.status import is_known, needs_inspection


class StatusTests(unittest.TestCase):
    def test_known(self):
        self.assertTrue(is_known('HELD'))
        self.assertFalse(is_known('LOST'))

    def test_inspection(self):
        self.assertTrue(needs_inspection('HELD'))
        self.assertFalse(needs_inspection('CUSTOMS'))


if __name__ == '__main__':
    unittest.main()
