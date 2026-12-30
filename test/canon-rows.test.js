import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  aggregate, reduce, pairConditions, canonConditions, cycleTotal,
} from '../src/taneyev/canon-rows.js';

// Rows of imitation intervals, zero-indexed: 5th above 4, octave below −7.
const deltas = (pair) => pair.derivatives.map((d) => d.deltaH);

test('infinite [4, −7, 4]: voices 1–2 at −11 and 0 (Hatfield 2026, VIII, 05:49)', () => {
  assert.deepEqual(reduce(aggregate([4, -7, 4], 1, { cyclic: true })), [0, -11, 0]);
  assert.deepEqual(deltas(pairConditions([4, -7, 4], 1, { cyclic: true })), [-11, 0]);
});

test('infinite [4, −7, 4]: voices 1–3 at 0 and 11 (Hatfield 2026, VIII, 07:37)', () => {
  assert.deepEqual(deltas(pairConditions([4, -7, 4], 2, { cyclic: true })), [0, 11]);
});

test('infinite [7, −4, 7, −11]: every pair (Hatfield 2026, VIII, 08:49)', () => {
  const [a, b, c] = canonConditions([7, -4, 7, -11], { cyclic: true });
  assert.deepEqual(deltas(a), [-11, 0, -18]);
  assert.deepEqual(deltas(b), [0, -7, -7]);
  assert.deepEqual(deltas(c), [-18, -7, -18]);
});

test('derivative pairs are named by voice, primed after the cycle wraps (Hatfield 2026, VIII, 02:15)', () => {
  const [a, b] = canonConditions([4, -7, 4], { cyclic: true });
  assert.deepEqual(a.derivatives.map((d) => d.pair), ['2–3', '3–1′']);
  assert.deepEqual(b.derivatives.map((d) => d.pair), ['2–1′', '3–2′']);
});

test('the circulant check: the full-cycle sums are all equal (Hatfield 2026, VIII, 09:43)', () => {
  assert.deepEqual(aggregate([7, -4, 7, -11], 4, { cyclic: true }), [-1, -1, -1, -1]);
  assert.equal(cycleTotal([7, -4, 7, -11]), -1);
});

test('finite three voices [4, −7]: one derivative, −11; voices 1–3 have none (Hatfield 2026, IX, 00:15)', () => {
  const [a, b] = canonConditions([4, -7], { cyclic: false });
  assert.deepEqual(deltas(a), [-11]);
  assert.deepEqual(a.derivatives[0].pair, '2–3');
  assert.deepEqual(deltas(b), []);
});

test('derivative counts: R² infinite, R(R − 1)/2 finite (Hatfield 2026, VIII, 01:20; IX, 02:29)', () => {
  const count = (row, cyclic) => canonConditions(row, { cyclic }).reduce((n, p) => n + p.derivatives.length, 0);
  assert.equal(count([7, -4, 7, -11], true), 9); // R = 3
  assert.equal(count([7, -4, 7], false), 3);
  assert.equal(count([4, -7, 4, -7], false), 6); // R = 4
});

test('concomitance: the reversed finite canon [−7, 4] has ΔH +11 (Hatfield 2026, IX, 05:04)', () => {
  assert.deepEqual(deltas(canonConditions([-7, 4], { cyclic: false })[0]), [11]);
});

test('chart Jv flips the sign when the follower entered below', () => {
  const [a] = canonConditions([-7, 4], { cyclic: false });
  assert.equal(a.derivatives[0].jv, -11); // the 12th, read with voice 1 on top
});
