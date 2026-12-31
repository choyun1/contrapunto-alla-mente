// The final chord of a sketch: root position, with a third in it.
//
// Cho asked (2026-12-31) that every Screen a tune sketch end on a root-position
// chord with a third somewhere in it, so each example closes on a full tonic
// chord. Root position means the lowest sounding voice holds the final (the
// letter the cantus ends on), and every other voice lies a unison, 3rd, or 5th
// above it, counting octaves as the same (no 6th, which would put the final
// chord in first inversion). Intervals are zero-indexed (3rd 2, 5th 4).
// Pitches are diatonic steps (src/common/diatonic.js).

import { simple } from './rules.js';
import { chordAt, chordProblems, orderProblems, moveProblems, motionProblems } from './canon-check.js';

/** Simple intervals a voice may form above the bass of a root-position chord: unison or octave, 3rd, 5th. */
const ROOT_POSITION_INTERVALS = new Set([0, 2, 4]);

/** The interval of a third, zero-indexed. */
const THIRD = 2;

/**
 * Is a chord (the sounding steps, nulls ignored) a root-position chord on
 * `final` with a third in it? `final` is the cantus's last note.
 */
export function isRootPositionWithThird(steps, final) {
  const sounding = steps.filter((step) => step !== null && step !== undefined);
  const bass = Math.min(...sounding);
  if (simple(bass - final) !== 0) return false;
  const above = sounding.filter((step) => step !== bass).map((step) => simple(step - bass));
  return above.every((interval) => ROOT_POSITION_INTERVALS.has(interval)) && above.includes(THIRD);
}

/**
 * Moves R may make into its free last note, in scale steps, smallest first:
 * a repeat, a step, or a 3rd either way.
 */
const FREE_MOVES = [0, -1, 1, -2, 2];

/**
 * The last chord of a sketch with R's last note free: canons commonly break
 * off strict imitation at the final chord so it can be complete (a guess at
 * common practice, not checked against a source; Cho asked for the full
 * chord, 2026-12-31). P and the CF stay as they are. Tries R's free moves in
 * FREE_MOVES order and returns the first chord { risposta, cantus, proposta }
 * that keeps every rule of canon-check.js and is root position with a third,
 * or null when none does. When R's copied note already works, it is kept.
 */
export function finalChord(proposta, setup) {
  const bar = setup.cantus.length - 1;
  const copied = chordAt(proposta, setup, bar);
  const before = chordAt(proposta, setup, bar - 1);
  const final = setup.cantus[bar];
  const start = before.risposta ?? copied.risposta;
  const tries = [copied.risposta, ...FREE_MOVES.map((move) => (start === null ? null : start + move))];
  for (const risposta of tries) {
    if (risposta === null) continue;
    const chord = { ...copied, risposta };
    const problems = [
      ...chordProblems(chord),
      ...orderProblems(chord, setup),
      ...moveProblems(before.proposta, chord.proposta),
      ...motionProblems(before, chord),
    ];
    if (!problems.length && isRootPositionWithThird([chord.risposta, chord.cantus, chord.proposta], final)) return chord;
  }
  return null;
}
