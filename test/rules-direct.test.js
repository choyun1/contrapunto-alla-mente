// Direct tests for rule functions in src/taneyev/ that were before tested only
// through their callers. Intervals are zero-indexed, as Taneyev numbers them:
// unison 0, 2nd 1, 3rd 2, 4th 3, 5th 4, 6th 5, octave 7, 12th 11, 15th 14.
// Pitches are diatonic steps (src/common/diatonic.js): C4 = 28.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spanRule, spanTable, VERDICT } from '../src/taneyev/canon.js';
import { isDissonantPair } from '../src/taneyev/florid.js';
import { guideInterval } from '../src/taneyev/imaginary-cantus.js';
import { chartJv, infiniteCanonJv } from '../src/taneyev/infinite-canon.js';
import { rispostaPlace, ROLE } from '../src/taneyev/hexachords.js';
import { handKeys, rispostaNote, SIDE } from '../src/taneyev/canon-hands.js';
import { isValidCanon, canonExample } from '../src/taneyev/canon-examples.js';
import { intervalOf } from '../src/taneyev/motion.js';
import { barProblems } from '../src/taneyev/canon-check.js';
import { goodVersion } from '../src/taneyev/three-voice-chords.js';
import { ORDERS, setupFor } from '../src/taneyev/canon-voices.js';
import { parsePitch, MIDDLE_C } from '../src/common/diatonic.js';

const C4 = 28;

test('spanRule at the unison: a 3rd across the delay is free, a 2nd needs a suspension (canon.js, n = m + Jv with the unison as original, video 4, 09:06)', () => {
  assert.equal(spanRule(2, 0).verdict, VERDICT.FREE);
  assert.equal(spanRule(1, 0).verdict, VERDICT.SUSPENSION);
});

test('spanTable at the 5th above lists every span from −7 to +7, and eight of them need no suspension', () => {
  const table = spanTable(4);
  assert.equal(table.length, 15);
  const usable = table.filter((row) => row.verdict !== VERDICT.SUSPENSION).map((row) => row.span);
  assert.deepEqual(usable, [-7, -5, -3, -1, 0, 2, 4, 6]);
});

test('isDissonantPair: a 4th is dissonant only against the bass, the tritone F–B always (Movable Counterpoint 4, 10:23)', () => {
  const note = (step, semitones) => ({ step, semitones });
  const C = note(C4, 0); const D = note(C4 + 1, 2); const F = note(C4 + 3, 5); const G = note(C4 + 4, 7); const B = note(C4 + 6, 11);
  assert.equal(isDissonantPair(C, F, true), true);
  assert.equal(isDissonantPair(C, F, false), false);
  assert.equal(isDissonantPair(C, D, false), true);
  assert.equal(isDissonantPair(F, B, false), true);
  assert.equal(isDissonantPair(C, G, true), false);
});

test('guideInterval: the cantus above the imaginary cantus, which is the next cantus note moved back by the entry (Taneyev’s imaginary cantus, video 4)', () => {
  const cantus = [C4, C4 + 1, C4 + 2, C4];
  // canon at the 5th above, delay 1: the ICF under bar 1 is D4 moved down a 5th, G3, so the guide is a 4th (3)
  assert.equal(guideInterval(cantus, 4, 1, 0), 3);
  assert.equal(guideInterval(cantus, 4, 1, 3), null, 'the last delay bars have no imaginary cantus');
});

test('chartJv flips the sign of ΔH when the follower enters below; an octave above and an octave below need Jv −14 (Hatfield 2026, V, 01:03)', () => {
  assert.equal(chartJv(7, -14), -14);
  assert.equal(chartJv(-7, -14), 14);
  assert.equal(chartJv(0, -7), -7);
  assert.equal(infiniteCanonJv(7, -7), -14);
});

test('rispostaPlace: at the 5th above the risposta sings one hexachord sharper, at the 5th below one flatter (Hatfield 2026, III)', () => {
  assert.equal(ROLE[rispostaPlace(0, 1)], 'dominant');
  assert.equal(ROLE[rispostaPlace(0, -1)], 'subdominant');
});

test('handKeys: thumb on the risposta, then the 3rd, 5th and 6th, C E G A going up and C A F E going down (Cho’s handshape mnemonic, 2026-11-05)', () => {
  assert.deepEqual(handKeys(C4, SIDE.ABOVE).map((key) => key.step), [C4, C4 + 2, C4 + 4, C4 + 5]);
  assert.deepEqual(handKeys(C4, SIDE.BELOW).map((key) => key.step), [C4, C4 - 2, C4 - 4, C4 - 5]);
  assert.deepEqual(handKeys(C4, SIDE.ABOVE).filter((key) => key.perfect).map((key) => key.finger), [1, 3]);
});

test('rispostaNote: the proposta’s note moved by the interval of entrance', () => {
  assert.equal(rispostaNote(C4, 4), C4 + 4);
  assert.equal(rispostaNote(C4, -7), C4 - 7);
});

test('isValidCanon accepts the generated canon at the octave below and rejects it with a 2nd against the risposta', () => {
  const { proposta } = canonExample(-7);
  assert.equal(isValidCanon(proposta, -7), true);
  const withSecond = [...proposta];
  withSecond[1] = proposta[0] - 7 + 1; // a 2nd above the risposta's first note
  assert.equal(isValidCanon(withSecond, -7), false);
});

test('intervalOf: voice I minus voice II, negative when the voices cross', () => {
  assert.equal(intervalOf({ voiceI: C4 + 4, voiceII: C4 }), 4);
  assert.equal(intervalOf({ voiceI: C4, voiceII: C4 + 2 }), -2);
});

test('barProblems checks one bar as checkCanon does: a 2nd between CF and P in bar 3', () => {
  const p = (name) => parsePitch(name);
  const setup = setupFor({ cantus: [p('D4'), p('F4'), p('E4')], order: ORDERS[0], size: 11, delay: 1 });
  const proposta = [p('G3'), null, p('D4')];
  assert.deepEqual(barProblems(proposta, setup, 0), []);
  assert.deepEqual(barProblems(proposta, setup, 2), ['2nd between CF and P']);
});

test('goodVersion: a chord of octave, 5th and 4th is usable; a 4th against the lowest voice is not (Movable Counterpoint 4, 10:23)', () => {
  const C = MIDDLE_C;
  assert.equal(goodVersion({ upper: C + 7, middle: C + 4, lower: C }, false), true);
  assert.equal(goodVersion({ upper: C + 3, middle: C + 2, lower: C }, false), false);
});
