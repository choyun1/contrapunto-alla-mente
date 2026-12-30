import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FIGURE, GRADE, dissonances } from '../src/taneyev/florid.js';
import { columnOf } from '../src/taneyev/dissonance-grade.js';
import { timelines } from '../notebook/score.js';

/** The one dissonance at time t (whole notes) in a two-voice abc passage, upper voice U over lower voice L. */
function at(upper, lower, t) {
  const abc = `L:1/4\nK:C\n[V:U] ${upper} |]\n[V:L] ${lower} |]\n`;
  return dissonances(timelines(abc)).find((d) => Math.abs(d.start - t) < 1e-9);
}

/** A notebook example's dissonance at bar and beat (both counted from 1) between two voices, checked among `ids` (all when not given). */
function listed(file, bar, beat, voices, ids) {
  const all = timelines(readFileSync(new URL(`../notebook/examples/${file}`, import.meta.url), 'utf8'));
  const some = ids ? Object.fromEntries(ids.map((id) => [id, all[id]])) : all;
  const t = bar - 1 + (beat - 1) / 4;
  return dissonances(some).find((d) => Math.abs(d.start - t) < 1e-9 && d.voices.join('/') === voices);
}

test('columns of the grade table: offbeat eighth 0, beat 2 or 4 1, beat 3 2, beat 1 3', () => {
  assert.deepEqual([0.125, 0.25, 0.75, 0.5, 0, 1].map(columnOf), [0, 1, 1, 2, 3, 3]);
});

test('a passing tone on beat 3 against a held note is ok (Fux, third species)', () => {
  const d = at('c2 B A', 'C4', 0.5);
  assert.equal(d.figure, FIGURE.PASSING);
  assert.equal(d.grade, GRADE.OK);
});

test('a neighbor tone on beat 3 is mild: Fux keeps neighbor notes to the weak quarters (third species)', () => {
  const d = at('c2 d c', 'C4', 0.5);
  assert.equal(d.figure, FIGURE.NEIGHBOR);
  assert.equal(d.grade, GRADE.MILD);
});

test('the same neighbor tone as an eighth is one grade milder, so ok', () => {
  assert.equal(at('c2 d/ c/ c', 'C4', 0.5).grade, GRADE.OK);
});

test('a passing tone on beat 2 against a note that leapt in is ok: the leaping note is the one it is heard against', () => {
  // the lower voice leaps A3 to C4 while the upper passes C5, B4, A4: B4 over C4 is a 7th
  const d = at('c B A2', 'A, C F,2', 0.25);
  assert.equal(d.figure, FIGURE.PASSING);
  assert.equal(d.explainedBy, 'U');
  assert.equal(d.grade, GRADE.OK);
});

test('a passing tone on beat 3 struck together with a leap in the other voice is mild', () => {
  const d = at('c2 B2 | A4', 'E,2 C,2 | F,4', 0.5);
  assert.equal(d.figure, FIGURE.PASSING);
  assert.equal(d.grade, GRADE.MILD);
});

test('an appoggiatura and an escape tone on beat 2 are mild', () => {
  assert.equal(at('c f e2', 'C4', 0.25).figure, FIGURE.APPOGGIATURA);
  assert.equal(at('c f e2', 'C4', 0.25).grade, GRADE.MILD);
  assert.equal(at('e f c2', 'C4', 0.25).figure, FIGURE.ESCAPE);
  assert.equal(at('e f c2', 'C4', 0.25).grade, GRADE.MILD);
});

test('a note held over the bar line that steps up is a retardation, graded check on beat 1', () => {
  // A4 tied over against the bass E4 (a 4th), then up to B4 (a 5th)
  const d = at('z2 A2- | A B c2', 'F4 | E4', 1);
  assert.equal(d.figure, FIGURE.RETARDATION);
  assert.equal(d.grade, GRADE.CHECK);
});

test('a dissonance on beat 3 that no figure explains is a miss', () => {
  // E5 leaps to B5 (a 7th over C4) and goes on up: neither voice makes a figure
  const d = at('e2 b2 | c\'4', 'C4 | C4', 0.5);
  assert.equal(d.figure, FIGURE.NONE);
  assert.equal(d.grade, GRADE.MISS);
});

test('review sheet item 3: IC p. 15, bar 13 beat 2, R’s passing D under P’s leapt G is ok', () => {
  const d = listed('ic15-canon-12th-below-g-minor.abc', 13, 2, 'P/R');
  assert.equal(d.grade, GRADE.OK);
  assert.equal(d.explainedBy, 'R');
});

test('review sheet item 6: IC p. 29, bar 3 beat 1, the original’s tied A stepping up over the CF is a retardation to check', () => {
  const d = listed('ic29b-invertible-octave-dorian.abc', 3, 1, 'O/CF', ['O', 'CF']);
  assert.equal(d.grade, GRADE.CHECK);
});

test('review sheet item 2: IC p. 19, bar 6 beat 3, R’s passing F against P’s leapt G is mild', () => {
  assert.equal(listed('ic19a-canon-5th-below-b-flat.abc', 6, 3, 'P/R').grade, GRADE.MILD);
});
