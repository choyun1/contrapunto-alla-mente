// Picks the key and octave a whole score is drawn and played in, so its staves
// need few ledger lines. Every voice moves by the same number of scale steps,
// and the key signature moves with them, so the intervals between the voices,
// and the counterpoint, stay as they are; only the pitch level changes.
// Pitches are diatonic steps (C4 = 28; see src/common/diatonic.js).

import { ledgerLines } from './clefs.js';

/** The moves tried, in scale steps: up to a 12th down or up. */
const WIDEST_MOVE = 11;

/**
 * The key signature for music written in C and moved up by a number of scale
 * steps, by the letter C lands on: that letter's major key, or the flat key on
 * the same letter when it has fewer accidentals (E♭ over E, B♭ over B). With it
 * goes the number of sharps or flats.
 */
const KEY_BY_LETTER = [
  { key: 'C', accidentals: 0 },
  { key: 'D', accidentals: 2 },
  { key: 'Eb', accidentals: 3 },
  { key: 'F', accidentals: 1 },
  { key: 'G', accidentals: 1 },
  { key: 'A', accidentals: 3 },
  { key: 'Bb', accidentals: 2 },
];

/**
 * Cost of each sharp or flat in the signature, in ledger lines. It keeps the
 * score in C unless a move saves a few ledger lines per sharp or flat.
 */
const ACCIDENTAL_COST = 2;

/**
 * How each staff is read and played, by its place in the score: its one clef,
 * kept for the whole piece (Cho, 2026-12-31: no clef changes mid-piece), and
 * the lowest note of the trio instrument that plays it (playback.js TRIO).
 * The top staff is a flute in treble (lowest C4), a middle staff a violin in
 * treble (lowest G3), and the bottom staff a cello in bass (lowest C2).
 */
const PLACES = {
  top: { clef: 'treble', lowest: 28 },
  middle: { clef: 'treble', lowest: 25 },
  bottom: { clef: 'bass', lowest: 14 },
};

/** Cost of each note below its instrument's lowest note, in ledger lines. */
const BELOW_RANGE_COST = 5;

/** Ledger lines a voice needs in its clef, plus the cost of notes its instrument can't reach. */
function voiceCost(steps, { clef, lowest }) {
  const sounding = steps.filter((step) => step !== null);
  const lines = sounding.reduce((sum, step) => sum + ledgerLines(step, clef), 0);
  return lines + BELOW_RANGE_COST * sounding.filter((step) => step < lowest).length;
}

/** The clef of each staff, top to bottom, for a score of `count` staves. */
export const staffClefs = (count) => Array.from({ length: count }, (_, k) => PLACES[placeOf(k, count)].clef);

/** The clef, treble or bass, in which a voice needs fewer ledger lines (treble on a tie). */
export function clefFor(steps) {
  const sounding = steps.filter((step) => step !== null);
  const lines = (clef) => sounding.reduce((sum, step) => sum + ledgerLines(step, clef), 0);
  return lines('bass') < lines('treble') ? 'bass' : 'treble';
}

/** The place of a staff from its index, top to bottom. */
function placeOf(index, count) {
  if (index === 0) return 'top';
  return index === count - 1 ? 'bottom' : 'middle';
}

/** The key signature for music in C moved by `move` scale steps. */
const keyFor = (move) => KEY_BY_LETTER[((move % 7) + 7) % 7];

/** Ledger lines plus signature cost for one move. */
function moveCost(voices, move) {
  const lines = voices.reduce((sum, steps, k) => {
    const moved = steps.map((step) => (step === null ? null : step + move));
    return sum + voiceCost(moved, PLACES[placeOf(k, voices.length)]);
  }, 0);
  return lines + ACCIDENTAL_COST * keyFor(move).accidentals;
}

/**
 * The best move for voices written in C, listed top to bottom (each a list of
 * steps, null for a rest). Returns { move, key }: the scale steps to add to
 * every note, and the abc key name to write them in. Ties go to the smaller move.
 */
export function bestTransposition(voices) {
  let best = 0;
  for (let move = -WIDEST_MOVE; move <= WIDEST_MOVE; move += 1) {
    const better = moveCost(voices, move) < moveCost(voices, best);
    const asGoodButSmaller = moveCost(voices, move) === moveCost(voices, best) && Math.abs(move) < Math.abs(best);
    if (better || asGoodButSmaller) best = move;
  }
  return { move: best, key: keyFor(best).key };
}
