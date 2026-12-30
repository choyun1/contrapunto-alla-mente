// Reading one voice of a florid passage: which note sounds at a time, and
// where a tied note was struck and where it goes next. Shared by florid.js
// (finding dissonances) and dissonance-grade.js (grading them).
//
// A voice is a list of notes { start, length, step, semitones, tie }: start
// and length in whole notes, step diatonic (src/common/diatonic.js), and
// step null for a rest. A tie joins a note to the next one at the same step,
// so a note held over a bar line is two notes here.

/** Times closer than this (in whole notes) count as the same time. */
export const EPS = 1e-9;

/** The note of a voice sounding at time t, with its index, or null for a rest or silence. */
export function noteAt(voice, t) {
  const index = voice.findIndex((note) => t >= note.start - EPS && t < note.start + note.length - EPS);
  return index < 0 || voice[index].step === null ? null : { ...voice[index], index };
}

/** The first note of the tie chain that holds `index`: where a held note was struck. */
export function struck(voice, index) {
  let first = index;
  while (first > 0 && voice[first - 1].tie && voice[first - 1].step === voice[first].step) first -= 1;
  return voice[first];
}

/** The index of the last note of the tie chain that holds `index`. */
function lastOfTie(voice, index) {
  let last = index;
  while (voice[last]?.tie && voice[last + 1]?.step === voice[last].step) last += 1;
  return last;
}

/** The note after the tie chain that holds `index`, or undefined. */
export const after = (voice, index) => voice[lastOfTie(voice, index) + 1];

/** The note before the tie chain that holds `index`, or undefined. */
export function before(voice, index) {
  const first = voice.indexOf(struck(voice, index));
  return voice[first - 1];
}

/** When the tie chain that holds `index` stops sounding, in whole notes. */
export function endOf(voice, index) {
  const last = voice[lastOfTie(voice, index)];
  return last.start + last.length;
}
