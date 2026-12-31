import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE_TUNES } from '../canon/screen-tunes.js';
import { parseSpelledPitch } from '../src/common/diatonic.js';
import { voicesTune } from '../src/notation/abc.js';

test('every sample tune reads note by note and names its Mutopia file', () => {
  for (const tune of SAMPLE_TUNES) {
    const notes = tune.notes.split(' ');
    assert.ok(notes.every((name) => parseSpelledPitch(name) !== null), tune.title);
    assert.match(tune.mutopia, /\.ly$/, tune.title);
  }
});

test('St. Anne, moved to C, opens G E A G C C B C as in its Mutopia file', () => {
  const stAnne = SAMPLE_TUNES.find((tune) => tune.title === 'St. Anne');
  assert.equal(stAnne.notes.split(' ').slice(0, 8).join(' '), 'G4 E4 A4 G4 C5 C5 B4 C5');
});

test('a chord in a bar is written as stacked notes, and an empty chord as a rest', () => {
  const abc = voicesTune([{ p: { chord: [30, 32] } }, { p: { chord: [] } }], [{ id: 'P', key: 'p', name: 'P' }], { sortByPitch: false });
  assert.match(abc, /\[EG\]1 \| z1 \|\]/);
});

test('St. Anne’s stored best setting is the first that withSketch and compareSketched find', async () => {
  const { screenTune, withSketch, compareSketched } = await import('../src/taneyev/tune-screen.js');
  const { ORDERS } = await import('../src/taneyev/canon-voices.js');
  const stAnne = SAMPLE_TUNES.find((tune) => tune.title === 'St. Anne');
  const { beatLengths, downbeatCantus } = await import('../src/common/hymn-rhythm.js');
  const steps = stAnne.notes.split(' ').map((name) => parseSpelledPitch(name).step);
  const cantus = downbeatCantus(steps, beatLengths(stAnne.rhythm, stAnne.meter));
  const [first] = screenTune(cantus).map((setting) => withSketch(cantus, setting)).sort(compareSketched);
  const [order, size, delay, broken] = stAnne.best[0];
  assert.deepEqual([ORDERS[order], size, delay, broken], [first.order, first.size, first.delay, first.sketch.brokenBars.length]);
});

test('every sample tune has one positive length per note', async () => {
  const { beatLengths } = await import('../src/common/hymn-rhythm.js');
  for (const tune of SAMPLE_TUNES) {
    assert.equal(tune.rhythm.split(' ').length, tune.notes.split(' ').length, tune.title);
    assert.ok(beatLengths(tune.rhythm, tune.meter).every((length) => length > 0), tune.title);
  }
});
