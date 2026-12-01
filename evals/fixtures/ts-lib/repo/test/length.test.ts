import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fromMm, toMm, scale, add } from '../src/length.ts';
import { clearGap } from '../src/bay.ts';

test('mm round trip', () => {
  assert.equal(toMm(fromMm(12.345)), 12.345);
});

test('scale rounds half away from zero', () => {
  assert.equal(scale(fromMm(0.001), 0.5), 1);
  assert.equal(scale(fromMm(-0.001), 0.5), -1);
});

test('clearGap takes both uprights out', () => {
  const gap = clearGap({ width: fromMm(1000), uprightWidth: fromMm(20) });
  assert.equal(toMm(gap), 960);
  assert.equal(toMm(add(gap, fromMm(40))), 1000);
});
