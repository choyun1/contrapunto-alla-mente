import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isRootPositionWithThird } from '../src/taneyev/cadence.js';
import { parsePitch } from '../src/common/diatonic.js';

const chord = (names) => names.split(' ').map(parsePitch);
const C4 = parsePitch('C4');

test('C3 E4 C5 over a cantus ending on C is root position with a third (Cho, 2026-12-31)', () => {
  assert.equal(isRootPositionWithThird(chord('C3 E4 C5'), C4), true);
});

test('C3 G3 C4 has no third, so it does not count', () => {
  assert.equal(isRootPositionWithThird(chord('C3 G3 C4'), C4), false);
});

test('E3 C4 G4 has the third in the bass (first inversion), so it does not count', () => {
  assert.equal(isRootPositionWithThird(chord('E3 C4 G4'), C4), false);
});

test('C3 A3 E4 has a 6th above the bass, so it does not count', () => {
  assert.equal(isRootPositionWithThird(chord('C3 A3 E4'), C4), false);
});

test('a missing voice is ignored: C3 and E4 alone pass', () => {
  assert.equal(isRootPositionWithThird([parsePitch('C3'), null, parsePitch('E4')], C4), true);
});
