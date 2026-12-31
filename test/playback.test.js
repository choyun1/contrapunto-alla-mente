import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inStrings } from '../src/notation/playback.js';

test('the notebook plays in strings by clef: violin on treble, viola on alto, cello on bass', () => {
  const abc = 'V:A clef=treble\nV:B clef=alto\nV:C clef=bass\n[V:A] c4 |]\n[V:B] C4 |]\n[V:C] C,4 |]\n[V:A] d4 |]\n';
  const programs = [...inStrings(abc).matchAll(/%%MIDI program (\d+)/g)].map((m) => Number(m[1]));
  assert.deepEqual(programs, [40, 41, 42]); // once per voice, before its first line
});

test('withVoiceSounds sets each voice of a score with clefs in its voice lines, and opens it with its dynamic', async () => {
  const { withVoiceSounds, TRIO } = await import('../src/notation/playback.js');
  const abc = '[V:P clef=treble]\nE1 | F1 |]\n[V:CF clef=bass]\nC,1 | D,1 |]\n[V:R clef=bass]\nz1 | C,,1 |]';
  const order = ['P', 'CF', 'R'];
  const out = withVoiceSounds(abc, (id) => ({ program: TRIO[order.indexOf(id)], dynamic: id === 'CF' ? '!mf!' : '!mp!' }));
  assert.deepEqual([...out.matchAll(/%%MIDI program (\d+)/g)].map((m) => Number(m[1])), TRIO);
  assert.match(out, /!mf!C,1/);
  assert.match(out, /!mp!z1/);
});
