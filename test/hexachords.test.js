import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  noteName, hexachordNotes, newNotes, startingPlaces, mutation,
} from '../src/taneyev/hexachords.js';

// Places on the line of 5ths from the tonic: −1 subdominant, 0 tonic, 1 dominant.

test('the three hexachords, ut to la (Schulter, section 1.3; Hatfield 2026, II, 02:08)', () => {
  assert.deepEqual(hexachordNotes(0), ['C', 'D', 'E', 'F', 'G', 'A']);
  assert.deepEqual(hexachordNotes(1), ['G', 'A', 'B', 'C', 'D', 'E']);
  assert.deepEqual(hexachordNotes(-1), ['F', 'G', 'A', 'B♭', 'C', 'D']);
});

test('spelled names on the line of 5ths', () => {
  assert.equal(noteName(6), 'F♯');
  assert.equal(noteName(-2), 'B♭');
  assert.equal(noteName(13), 'F♯♯');
});

test('the tonic, dominant and subdominant hexachords stay in the key; the next ones do not', () => {
  assert.deepEqual(newNotes(-1), ['B♭']);
  assert.deepEqual(newNotes(0), []);
  assert.deepEqual(newNotes(1), []);
  assert.deepEqual(newNotes(2), ['F♯']);
});

test('at the 5th above P starts in the tonic, R in the dominant; reversed below (Hatfield 2026, II, 02:59)', () => {
  assert.deepEqual(startingPlaces(1), { proposta: 0, risposta: 1 });
  assert.deepEqual(startingPlaces(-1), { proposta: 1, risposta: 0 });
});

test('5th above, up the circle: P to the dominant, R to the dominant of the dominant, F♯ in R (Hatfield 2026, III, 00:14)', () => {
  const m = mutation(1, 1);
  assert.deepEqual([m.proposta.to, m.risposta.to], [1, 2]);
  assert.deepEqual(m.proposta.ficta, []);
  assert.deepEqual(m.risposta.ficta, ['F♯']);
});

test('5th above, down the circle: P to the subdominant with B♭, R back to the tonic (Hatfield 2026, III, 01:07)', () => {
  const m = mutation(1, -1);
  assert.deepEqual([m.proposta.to, m.risposta.to], [-1, 0]);
  assert.deepEqual(m.proposta.ficta, ['B♭']);
  assert.deepEqual(m.risposta.ficta, []);
});

test('5th below: the same mutations, one hexachord higher in P (Hatfield 2026, III, 01:07)', () => {
  const up = mutation(-1, 1);
  assert.deepEqual([up.proposta.to, up.risposta.to], [2, 1]);
  const down = mutation(-1, -1);
  assert.deepEqual([down.proposta.to, down.risposta.to], [0, -1]);
});

test('another key: the tonic hexachord of G is G A B C D E', () => {
  assert.deepEqual(hexachordNotes(0, 1), ['G', 'A', 'B', 'C', 'D', 'E']);
});
