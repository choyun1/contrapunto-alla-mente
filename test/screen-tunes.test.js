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
