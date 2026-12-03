import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { copyKinds, exactSemitones, isFifthLike, spelledName } from '../src/taneyev/canon-copies.js';
import { SECTIONS } from '../notebook/examples.js';

// Steps are zero-indexed: 5th 4, 12th 11. Checked against the notebook's own examples.
const example = (file) => SECTIONS.flatMap((s) => s.examples).find((e) => e.file === file);
const kinds = (file) => copyKinds(readFileSync(new URL(`../notebook/examples/${file}`, import.meta.url), 'utf8'), example(file).canon);
const inKey = (file) => kinds(file).inKey.map((c) => `${c.bar} ${c.from}→${c.to}`);

test('an exact copy keeps the perfect interval (Hatfield 2026, II, 00:14)', () => {
  assert.equal(exactSemitones(4), 7);
  assert.equal(exactSemitones(-11), -19);
  assert.equal(isFifthLike(-4), true);
  assert.equal(isFifthLike(7), false); // a canon at the octave always copies exactly
});

test('spelled names come from step and semitones', () => {
  assert.equal(spelledName({ step: 31, semitones: 54 }), 'F♯'); // F4 raised
  assert.equal(spelledName({ step: 34, semitones: 58 }), 'B♭');
});

test('5th above in C: P’s B is answered by F, the 7th degree (Hatfield 2026, II, 01:21)', () => {
  assert.deepEqual(inKey('ic05a-canon-5th-above.abc'), ['2 B→F', '2 B→F', '4 B→F', '4 B→F']);
  assert.equal(kinds('ic05a-canon-5th-above.abc').exact, 9);
});

test('5th below in F: P’s B♭ is answered by E, the 4th degree', () => {
  assert.deepEqual(inKey('ic10-canon-5th-below-then-free.abc'), ['1 B♭→E', '3 B♭→E', '5 B♭→E']);
});

test('the G canon at the 12th copies exactly except bar 8 (Cho’s F♯ fix)', () => {
  assert.deepEqual(inKey('ic17a-canon-12th-above-g.abc'), ['8 F♯→C']);
  assert.equal(kinds('ic17a-canon-12th-above-g.abc').exact, 47);
});
