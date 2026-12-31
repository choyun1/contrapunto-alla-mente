import { test } from 'node:test';
import assert from 'node:assert/strict';
import { screenTune, screenSetting, compareSettings, clearSettings, withSketch, compareSketched } from '../src/taneyev/tune-screen.js';
import { propostaChoices } from '../src/taneyev/imaginary-cantus.js';
import { canonOverCantus } from '../src/taneyev/canon-over-cantus.js';
import { ORDERS, setupFor } from '../src/taneyev/canon-voices.js';
import { parsePitch, parseSpelledPitch } from '../src/common/diatonic.js';

// Intervals are zero-indexed: 5th 4, octave 7, 9th 8, 12th 11.

const FUX = 'D4 F4 E4 D4 G4 F4 A4 G4 F4 E4 D4'.split(' ').map(parsePitch);
const R_CF_P = ORDERS[0];

test('Fux’s cantus has 264 distinct settings: 6 orders × 15 intervals × 3 delays, less 6 unison repeats', () => {
  assert.equal(screenTune(FUX).length, 6 * 15 * 3 - 6);
});

test('the list is sorted by no-note bars, then parallel dissonant guides, then dissonant guides', () => {
  const settings = screenTune(FUX);
  for (let k = 1; k < settings.length; k += 1) assert.ok(compareSettings(settings[k - 1], settings[k]) <= 0, `rank ${k + 1}`);
});

test('on Fux’s cantus every setting with a whole-note framework has no no-note bar and no parallel dissonant guides', () => {
  const found = screenTune(FUX).filter((setting) => canonOverCantus(setupFor({ cantus: FUX, ...setting })));
  assert.equal(found.length, 5);
  for (const setting of found) {
    assert.deepEqual(setting.emptyBars, []);
    assert.deepEqual(setting.parallelBars, []);
  }
});

test('the Write a canon default at one bar has a 9th guide in bar 4, Jv −8 [Gran 2024, 4]', () => {
  const setting = screenSetting(FUX, { order: R_CF_P, size: 11, delay: 1 });
  assert.equal(setting.jv[3], -8);
  assert.ok(setting.dissonantBars.includes(3));
});

test('a sketch breaks no bar exactly when a whole-note framework exists: the default at three bars, not at one', () => {
  assert.deepEqual(withSketch(FUX, { order: R_CF_P, size: 11, delay: 3 }).sketch.brokenBars, []);
  assert.ok(withSketch(FUX, { order: R_CF_P, size: 11, delay: 1 }).sketch.brokenBars.length > 0);
});

test('the nearest sketch at one bar, where no framework exists, breaks a single bar', () => {
  assert.equal(withSketch(FUX, { order: R_CF_P, size: 11, delay: 1 }).sketch.brokenBars.length, 1);
});

test('sketched settings sort by broken bars first', () => {
  const sketched = screenTune(FUX).slice(0, 30).map((setting) => withSketch(FUX, setting)).sort(compareSketched);
  for (let k = 1; k < sketched.length; k += 1) {
    assert.ok(sketched[k - 1].sketch.brokenBars.length <= sketched[k].sketch.brokenBars.length);
  }
});

test('a no-note bar is one where propostaChoices, with a 4th against the ICF allowed, is empty', () => {
  for (const setting of screenTune(FUX).slice(-20)) {
    const setup = setupFor({ cantus: FUX, ...setting });
    FUX.forEach((_, bar) => {
      const empty = propostaChoices(setup, bar, { allowFourth: true }).length === 0;
      assert.equal(setting.emptyBars.includes(bar), empty);
    });
  }
});

test('the last delay bars have no Jv, since R never copies them', () => {
  const setting = screenSetting(FUX, { order: R_CF_P, size: 7, delay: 2 });
  assert.deepEqual(setting.jv.slice(-2), [null, null]);
});

test('a tune shorter than the longest delay is screened only at delays it can hold', () => {
  const short = FUX.slice(0, 3);
  assert.ok(screenTune(short).every((setting) => setting.delay <= 2));
});

test('a typed sharp or flat keeps the diatonic step and reports the accidental', () => {
  assert.deepEqual(parseSpelledPitch('F#4'), { step: parsePitch('F4'), accidental: 1 });
  assert.deepEqual(parseSpelledPitch('B♭3'), { step: parsePitch('B3'), accidental: -1 });
  assert.deepEqual(parseSpelledPitch('bb3'), { step: parsePitch('B3'), accidental: -1 });
  assert.deepEqual(parseSpelledPitch('b3'), { step: parsePitch('B3'), accidental: 0 });
  assert.equal(parseSpelledPitch('H4'), null);
});

test('clear settings are those with no no-note bar and no parallel dissonant guides', () => {
  const settings = screenTune(FUX);
  const clear = clearSettings(settings);
  assert.ok(clear.every((s) => s.emptyBars.length === 0 && s.parallelBars.length === 0));
  assert.equal(clear.length, settings.filter((s) => !s.emptyBars.length && !s.parallelBars.length).length);
});
