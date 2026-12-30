import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  voiceMoves, shiftChord, pairsOf, goodPair, goodChord, goodMelody, leapCost, spacingsOver, WIDEST, WIDEST_OUTER,
} from '../src/taneyev/three-voice-chords.js';
import { MIDDLE_C } from '../src/common/diatonic.js';

// Steps are diatonic, zero-indexed intervals: unison 0, 3rd 2, 4th 3, 5th 4, octave 7.
const C = MIDDLE_C - 7; // C3, a C in the cantus's range

test('voiceMoves: the cantus stays put, the middle moves by Jv(middle, lower), the upper by the total', () => {
  assert.deepEqual(voiceMoves({ upper: -4, lower: -7 }), { upper: -11, middle: -7, lower: 0 });
});

test('shiftChord moves each voice by its own amount', () => {
  const chord = { upper: C + 9, middle: C + 4, lower: C };
  assert.deepEqual(shiftChord(chord, { upper: -11, middle: -7, lower: 0 }), { upper: C - 2, middle: C - 3, lower: C });
});

test('pairsOf gives each pair its own Jv, and the outer pair the sum', () => {
  const pairs = pairsOf({ upper: C + 9, middle: C + 4, lower: C }, { upper: -4, lower: -7 });
  assert.deepEqual(pairs.map((p) => p.jv), [-4, -7, -11]);
  assert.deepEqual(pairs[2].dyad, { voiceI: C + 9, voiceII: C });
});

test('goodPair: a 4th is good only between two voices above the lowest (Movable Counterpoint 4, 10:23)', () => {
  const chord = { upper: C + 7, middle: C + 4, lower: C }; // octave, 5th, and a 4th between the upper two
  assert.equal(goodPair(chord, chord.upper, chord.middle, false), true);
  const low = { upper: C + 3, middle: C + 2, lower: C }; // a 4th against the lowest voice
  assert.equal(goodPair(low, low.upper, low.lower, false), false);
});

test('goodPair: a unison only at the start or end; never a tritone (F–B)', () => {
  const unison = { upper: C + 4, middle: C + 4, lower: C };
  assert.equal(goodPair(unison, unison.upper, unison.middle, false), false);
  assert.equal(goodPair(unison, unison.upper, unison.middle, true), true);
  // F and B above C: a 4th between two voices above the lowest, but an augmented one
  const tritone = { upper: C + 6, middle: C + 3, lower: C };
  assert.equal(goodPair(tritone, tritone.upper, tritone.middle, false), false);
});

test('goodChord checks the original and the shifted version', () => {
  // G and the E a 10th above, over C, with split { upper: 0, lower: −7 }: the middle and upper
  // voices both drop an octave, so the middle's 5th above the cantus becomes a 4th below it.
  // With E (a 3rd) in the middle instead, the 3rd becomes a 6th below, which is good.
  const chord = { upper: C + 9, middle: C + 4, lower: C };
  assert.equal(goodChord(chord, { upper: 0, lower: -7 }, false), false);
  assert.equal(goodChord({ upper: C + 9, middle: C + 2, lower: C }, { upper: 0, lower: -7 }, false), true);
});

test('goodMelody allows steps, 3rds, 4ths, 5ths and octaves, but no 6th and no tritone', () => {
  assert.equal(goodMelody(C, C + 1, 0), true);
  assert.equal(goodMelody(C, C + 7, 0), true);
  assert.equal(goodMelody(C, C + 5, 0), false);
  const F = C + 3;
  assert.equal(goodMelody(F, F + 3, 0), false); // F up to B
});

test('leapCost: a step is free, a repeated note costs 1, a 5th costs 3', () => {
  assert.equal(leapCost(C, C + 1), 0);
  assert.equal(leapCost(C, C), 1);
  assert.equal(leapCost(C, C + 4), 3);
});

test('spacingsOver keeps each inner pair within a 10th and the outer voices within two octaves', () => {
  const chords = spacingsOver(C);
  assert.ok(chords.every((c) => c.middle - c.lower <= WIDEST && c.upper - c.middle <= WIDEST));
  assert.ok(chords.every((c) => c.upper - c.lower <= WIDEST_OUTER));
  // 10 × 10 inner spacings, less the 10 whose outer interval is wider than 14 (sums 15 to 18)
  assert.equal(chords.length, 90);
});
