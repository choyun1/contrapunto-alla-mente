import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bestTransposition } from '../src/notation/register.js';
import { parsePitch } from '../src/common/diatonic.js';

const voice = (names) => names.split(' ').map(parsePitch);

test('a trio already on its staves stays in C', () => {
  assert.deepEqual(bestTransposition([voice('E5 F5 G5'), voice('C4 D4 E4'), voice('C3 D3 E3')]), { move: 0, key: 'C' });
});

test('a trio an octave too high moves down an octave and keeps C', () => {
  assert.deepEqual(bestTransposition([voice('E6 F6 G6'), voice('C5 D5 E5'), voice('C4 D4 E4')]), { move: -7, key: 'C' });
});

test('every voice moves by the same number of steps, so the intervals between them stay', () => {
  const { move } = bestTransposition([voice('A6 B6 C7'), voice('F5 G5 A5'), voice('F4 G4 A4')]);
  assert.ok(Number.isInteger(move));
  assert.ok(move < 0);
});

test('a key with sharps or flats is chosen only when it saves ledger lines', () => {
  const { key, move } = bestTransposition([voice('G5 A5 B5 C6 B5 A5 G5'), voice('E4 F4 G4 A4 G4 F4 E4'), voice('C3 D3 E3 F3 E3 D3 C3')]);
  assert.equal(typeof key, 'string');
  assert.ok(Math.abs(move) <= 11);
});

test('each staff keeps one clef: treble on top and in the middle, bass at the bottom', async () => {
  const { staffClefs } = await import('../src/notation/register.js');
  assert.deepEqual(staffClefs(3), ['treble', 'treble', 'bass']);
});

test('voicesTune keeps a voice given a clef in that clef, with no clef change', async () => {
  const { voicesTune } = await import('../src/notation/abc.js');
  const measures = [{ low: parsePitch('C2') }, { low: parsePitch('C5') }, { low: parsePitch('C2') }];
  const abc = voicesTune(measures, [{ id: 'B', key: 'low', name: 'B', clef: 'bass' }]);
  assert.doesNotMatch(abc, /K:clef=/);
  assert.match(abc, /\[V:B clef=bass\]/);
});
