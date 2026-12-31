import { test } from 'node:test';
import assert from 'node:assert/strict';
import { beatLengths, downbeatCantus, cantusBars, noteBars, barCount } from '../src/common/hymn-rhythm.js';

test('in 2/2 a half note is one beat, so one bar', () => {
  assert.deepEqual(beatLengths('2 1 1 4', '2/2'), [1, 0.5, 0.5, 2]);
});

test('a half note in 4/4 holds the cantus over two bars, and two eighths share one', () => {
  const lengths = beatLengths('2 1/2 1/2 1', '4/4');
  assert.equal(barCount(lengths), 4);
  assert.deepEqual(downbeatCantus([30, 31, 32, 33], lengths), [30, 30, 31, 33]);
  assert.deepEqual(noteBars(lengths), [0, 2, 2, 3]);
});

test('the CF is drawn in its rhythm, tied over bar lines', () => {
  const bars = cantusBars([30, 31, 32], beatLengths('3/2 1/2 2', '4/4'));
  assert.deepEqual(bars, [
    [{ step: 30, length: '1', tie: true }],
    [{ step: 30, length: '1/2', tie: false }, { step: 31, length: '1/2', tie: false }],
    [{ step: 32, length: '1', tie: true }],
    [{ step: 32, length: '1', tie: false }],
  ]);
});
