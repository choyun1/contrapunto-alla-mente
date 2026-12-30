import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  collateralShift, infiniteCanonJv, cycleInterval, indexName,
} from '../src/taneyev/infinite-canon.js';

// Intervals are zero-indexed: 5th 4, 4th 3, octave 7, 12th 11, 15th 14.

test('octave above, collateral octave below: inversion at the 15th (Hatfield 2026, V, 01:03)', () => {
  assert.equal(infiniteCanonJv(7, -7), -14);
  assert.equal(indexName(-14), 'inversion at the 15th');
});

test('5th above, collateral 4th below: inversion at the octave (Hatfield 2026, V, 02:08)', () => {
  assert.equal(infiniteCanonJv(4, -3), -7);
  assert.equal(indexName(-7), 'inversion at the octave');
});

test('5th below, collateral octave above: inversion at the 12th (Hatfield 2026, V, 02:08)', () => {
  assert.equal(collateralShift(-4, 7), 11); // seen from R, which is the lower voice
  assert.equal(infiniteCanonJv(-4, 7), -11); // seen from P, the upper voice, as the charts read it
  assert.equal(indexName(-11), 'inversion at the 12th');
});

test('ΔH = ΔI: 5th above then octave below changes every interval by −11 (Hatfield 2026, VIII, 03:57)', () => {
  assert.equal(collateralShift(4, -7), -11);
});

test('the three examples come back at pitch; other pairs transpose each repeat', () => {
  assert.equal(cycleInterval(7, -7), 0);
  assert.equal(cycleInterval(4, -3), 1); // each repeat a step higher
  assert.equal(cycleInterval(-4, 7), 3); // each repeat a 4th higher
});

test('a collateral interval that keeps the voices apart gives a direct shift', () => {
  assert.equal(infiniteCanonJv(2, 4), 2);
  assert.equal(indexName(2), 'direct shift up 3rd');
});
