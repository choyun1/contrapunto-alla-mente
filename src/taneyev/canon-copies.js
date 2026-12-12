// Exact or in-key: how the risposta copies each note of the proposta in a
// canon at the 5th or 12th (or 4th).
//
// Interval numbers count steps, so R's note is always `entry` steps from P's.
// A copy is exact when it also keeps the size in semitones (a perfect 5th
// stays a perfect 5th), and in key when R stays in the key signature instead
// and the size changes. Strict imitation copies everything exactly
// [Hatfield 2026, II, 00:14]; in C, P's B then needs F♯ in R at the 5th above,
// and Hatfield keeps that degree out of P to stop "chromatic runaway"
// [Hatfield 2026, II, 01:21–02:08]. The site counts both kinds of copy as
// legitimate (canon/ficta.html, "Canons: exact copy or in-key copy").
//
// Steps are zero-indexed: 5th 4, 12th 11, 4th 3. Times are in whole notes, and
// a bar is one whole note (every notebook example is in common time).

import { readVoices } from '../notation/abc-read.js';
import { letterOf, semitonesOf } from '../common/diatonic.js';

/** Semitones of the perfect interval at each entry the check covers: 5th 7, 12th 19, 4th 5. */
const PERFECT_SEMITONES = { 3: 5, 4: 7, 11: 19 };

/** Does the check apply to this interval of entrance (a 4th, 5th or 12th, either way)? */
export const isFifthLike = (entry) => Math.abs(entry) in PERFECT_SEMITONES;

/** The semitones an exact copy keeps: +7 for a 5th above, −19 for a 12th below. */
export const exactSemitones = (entry) => Math.sign(entry) * PERFECT_SEMITONES[Math.abs(entry)];

/** A note's name with its accidental, from its step and semitones: "F♯", "B♭", "E". */
export function spelledName(note) {
  const offset = note.semitones - semitonesOf(note.step);
  const accidental = offset > 0 ? '♯'.repeat(offset) : '♭'.repeat(-offset);
  return letterOf(note.step) + accidental;
}

/** A voice's notes in time order, each with its start time and 1-based bar number. */
function timeline(bars) {
  const notes = [];
  let time = 0;
  bars.forEach((bar, index) => {
    for (const note of bar) {
      notes.push({ ...note, start: time, bar: index + 1 });
      time += note.length;
    }
  });
  return notes;
}

/** The delay, in bars, of the canon span that covers `bar` (a span may set its own). */
function delayFor(canon, bar) {
  const span = canon.spans.find(([first, last]) => bar >= first && bar <= last);
  return span ? (span[2] ?? canon.delay) : null;
}

/**
 * Every copy R makes of P inside the canon's spans, sorted into exact and in-key.
 * A P note counts only when R really answers it: a note starting one delay
 * later, `entry` steps away. Tied continuations are skipped.
 * Returns { exact, inKey: [{ bar, from, to }] } with bar numbers of P's note.
 */
export function copyKinds(abc, canon) {
  const voices = readVoices(abc);
  const lead = timeline(voices[canon.lead]);
  const follow = timeline(voices[canon.follow]);
  const result = { exact: 0, inKey: [] };
  let tiedIn = false;
  for (const note of lead) {
    const continuation = tiedIn;
    tiedIn = note.tie;
    const delay = delayFor(canon, note.bar);
    if (note.step === null || continuation || delay === null) continue;
    const answer = follow.find((other) => Math.abs(other.start - (note.start + delay)) < 1e-9);
    if (!answer || answer.step !== note.step + canon.entry) continue;
    if (answer.semitones - note.semitones === exactSemitones(canon.entry)) result.exact += 1;
    else result.inKey.push({ bar: note.bar, from: spelledName(note), to: spelledName(answer) });
  }
  return result;
}
