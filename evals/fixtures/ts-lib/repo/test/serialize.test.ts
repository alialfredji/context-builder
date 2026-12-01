import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fromMm } from '../src/length.ts';
import { serialize, deserialize } from '../src/serialize.ts';

test('serialize round trip', () => {
  const bays = [{ width: fromMm(600), uprightWidth: fromMm(20) }];
  assert.deepEqual(deserialize(serialize(bays)), bays);
});
