// How tolerable a dissonance is: ok, mild, check, or miss. Rules core for
// florid.js, which finds the dissonances and spots suspensions first.
//
// A dissonance is graded by two things. The first is the figure of the note
// that explains it: the one of the two notes that steps (or is held) in a
// figure such as a passing tone or an appoggiatura. The other note is the
// one it is heard against, and it may have arrived by leap, as a chord tone
// does in free style. A passing or neighbor note is known by its melody
// alone; a free figure must also move to a consonance. Both notes are tried
// and the milder reading is kept. The second is where the dissonance falls
// in a 4/4 bar, from an offbeat eighth (weakest) through beats 2 and 4 and
// beat 3 to beat 1 (strongest). A dissonance that lasts an eighth or less on
// a beat is one grade milder, since it passes before it is heard as harmony
// (Cho's choice, 2026-12-30).
//
// Sources: Fux, Gradus ad Parnassum (1725), second and third species
// (dissonance on the weak part of the bar; passing tones on the third
// quarter; neighbor notes on weak quarters; the nota cambiata). The free
// figures (appoggiatura, escape tone, anticipation, retardation) belong to
// the freer style that Christoph Bernhard's Tractatus compositionis
// augmentatus (about 1660) sets beside the strict one; which of them he
// names, and where, is not yet checked. The grade in each cell of GRADES is
// a guess set in that order (Cho approved the table on 2026-12-30), meant to
// be changed by hand where listening disagrees.
//
// Steps are diatonic and intervals zero-indexed, as everywhere here.

import { EPS, after, before, endOf, struck } from './voice-notes.js';

/** The grades, mildest first. */
export const GRADE = { OK: 'ok', MILD: 'mild', CHECK: 'check', MISS: 'miss' };
const ORDER = [GRADE.OK, GRADE.MILD, GRADE.CHECK, GRADE.MISS];

/** The figures a dissonant note can make, as the page names them. */
export const FIGURE = {
  SUSPENSION: 'suspension', // found by florid.js before grading
  PASSING: 'passing tone',
  NEIGHBOR: 'neighbor tone',
  CAMBIATA: 'cambiata',
  APPOGGIATURA: 'appoggiatura',
  ESCAPE: 'escape tone',
  ANTICIPATION: 'anticipation',
  RETARDATION: 'retardation', // held over, then up a step
  UNPREPARED: 'unprepared held note', // held over, then down a step, but not a prepared suspension
  NONE: 'no passing or resolving figure',
};

/**
 * The grade of each kind of figure at each place in the bar, as columns
 * [offbeat eighth, beat 2 or 4, beat 3, beat 1]. "Held" and "struck" say
 * whether the other note was already sounding or was struck with it.
 */
const GRADES = {
  passingAgainstHeld: [GRADE.OK, GRADE.OK, GRADE.OK, GRADE.CHECK], // Fux, second and third species
  neighborAgainstHeld: [GRADE.OK, GRADE.OK, GRADE.MILD, GRADE.CHECK], // Fux, third species: weak quarters only
  stepAgainstStruck: [GRADE.OK, GRADE.OK, GRADE.MILD, GRADE.CHECK],
  freeFigure: [GRADE.MILD, GRADE.MILD, GRADE.CHECK, GRADE.CHECK],
  unexplained: [GRADE.CHECK, GRADE.CHECK, GRADE.MISS, GRADE.MISS],
};

/** The figures of the freeFigure row. */
const FREE = [FIGURE.APPOGGIATURA, FIGURE.ESCAPE, FIGURE.ANTICIPATION, FIGURE.RETARDATION, FIGURE.UNPREPARED];

/** The column of GRADES for time t: 0 offbeat eighth (or shorter), 1 beat 2 or 4, 2 beat 3, 3 beat 1. */
export function columnOf(t) {
  const quarters = (t - Math.floor(t + EPS)) * 4;
  if (Math.abs(quarters) < EPS) return 3;
  if (Math.abs(quarters - 2) < EPS) return 2;
  return Math.abs(quarters - Math.round(quarters)) < EPS ? 1 : 0;
}

/**
 * Is a held note syncopated at t: tied into a note written at t, or struck on
 * a weaker place in the bar? Only then is the held note the dissonance; one
 * struck on a stronger beat, such as a cantus whole note, is the note the
 * other voice is heard against (Fux, fourth species).
 */
function isSyncopated(voice, index, first, t) {
  const tiedIntoT = voice[index] !== first && Math.abs(voice[index].start - t) < EPS;
  return tiedIntoT || columnOf(first.start) < columnOf(t);
}

/** The figure a held note makes by where it goes: a step up or down, or none. */
function heldFigure(move) {
  if (move === 1) return FIGURE.RETARDATION;
  if (move === -1) return FIGURE.UNPREPARED;
  return FIGURE.NONE;
}

/** The figure a struck note makes, from its step in and step out (signed, in steps). */
function struckFigure(stepIn, stepOut, stepAfter) {
  const sizeIn = Math.abs(stepIn);
  const sizeOut = Math.abs(stepOut);
  const turnsBack = Math.sign(stepOut) === -Math.sign(stepIn);
  if (sizeIn === 1 && stepOut === stepIn) return FIGURE.PASSING;
  if (sizeIn === 1 && stepOut === -stepIn) return FIGURE.NEIGHBOR;
  if (sizeIn === 1 && stepOut === 0) return FIGURE.ANTICIPATION;
  if (stepIn === -1 && stepOut === -2 && stepAfter === 1) return FIGURE.CAMBIATA; // Fux: down a step, down a 3rd, up a step
  if (sizeIn === 1 && sizeOut >= 2 && turnsBack) return FIGURE.ESCAPE;
  if (sizeIn >= 2 && sizeOut === 1 && turnsBack) return FIGURE.APPOGGIATURA;
  return FIGURE.NONE;
}

/** The figure of the note at `index` of `voice`, sounding at time t. */
function figureOf(voice, index, t) {
  const first = struck(voice, index);
  const next = after(voice, index);
  if (!next || next.step === null) return FIGURE.NONE; // left by a rest: no figure (a guess; see GRADES)
  if (first.start < t - EPS) return isSyncopated(voice, index, first, t) ? heldFigure(next.step - first.step) : FIGURE.NONE;
  const previous = before(voice, index);
  if (!previous || previous.step === null) return FIGURE.NONE;
  const following = after(voice, voice.indexOf(next));
  const stepAfter = following && following.step !== null ? following.step - next.step : null;
  return struckFigure(first.step - previous.step, next.step - first.step, stepAfter);
}

/** The row of GRADES for a figure, given whether the other note was already sounding. */
function rowOf(figure, otherHeld) {
  if (figure === FIGURE.PASSING) return otherHeld ? GRADES.passingAgainstHeld : GRADES.stepAgainstStruck;
  if (figure === FIGURE.NEIGHBOR || figure === FIGURE.CAMBIATA) {
    return otherHeld ? GRADES.neighborAgainstHeld : GRADES.stepAgainstStruck;
  }
  return FREE.includes(figure) ? GRADES.freeFigure : GRADES.unexplained;
}

/** A grade made one step milder, never past ok. */
const milder = (grade) => ORDER[Math.max(0, ORDER.indexOf(grade) - 1)];

/**
 * The grade of the dissonance at time t between note x of voice a and note y
 * of voice b (notes as florid.js's noteAt gives them, with `index`).
 * `consonant(p, q)` says whether two notes are consonant here. Returns
 * { grade, figure, explainedBy }, explainedBy the voice id of the note whose
 * figure was used, or null when neither has one.
 */
export function gradeOf(voices, [a, x], [b, y], t, consonant) {
  const column = columnOf(t);
  const lasts = Math.min(endOf(voices[a], x.index), endOf(voices[b], y.index)) - t;
  const rows = Object.values(GRADES);
  let best = { grade: GRADE.MISS, figure: FIGURE.NONE, explainedBy: null, rank: Infinity };
  for (const [id, note, otherId, other] of [[a, x, b, y], [b, y, a, x]]) {
    let figure = figureOf(voices[id], note.index, t);
    if (figure !== FIGURE.NONE && !resolves(voices, id, otherId, note, figure, consonant)) figure = FIGURE.NONE;
    const otherHeld = struck(voices[otherId], other.index).start < t - EPS;
    const row = rowOf(figure, otherHeld);
    let grade = row[column];
    if (column > 0 && lasts <= 1 / 8 + EPS) grade = milder(grade); // an eighth on a beat: one step milder
    // on a tie in grade, name the note that moves on first (it is the one heard as the dissonance), then the stricter figure
    const movesFirst = endOf(voices[id], note.index) <= endOf(voices[otherId], other.index) + EPS;
    const rank = (ORDER.indexOf(grade) * 2 + (movesFirst ? 0 : 1)) * rows.length + rows.indexOf(row);
    if (rank < best.rank) best = { grade, figure, explainedBy: figure === FIGURE.NONE ? null : id, rank };
  }
  const { rank, ...graded } = best;
  return graded;
}

/** Figures defined by their melody alone: the note they move to is graded where it falls (Fux, second and third species). */
const STEPWISE = [FIGURE.PASSING, FIGURE.NEIGHBOR, FIGURE.CAMBIATA];

/**
 * Does the figure's note move to a consonance with the other voice, or to
 * silence there? A passing, neighbor, or cambiata note need not: whatever it
 * steps to is a note of its own, listed (and graded) on its own beat.
 */
function resolves(voices, id, otherId, note, figure, consonant) {
  if (STEPWISE.includes(figure)) return true;
  const next = after(voices[id], note.index);
  const against = soundingAt(voices[otherId], next.start);
  return !against || consonant(next, against);
}

/** The note sounding in `voice` at time t, or null for a rest or silence. */
function soundingAt(voice, t) {
  const found = voice.find((note) => t >= note.start - EPS && t < note.start + note.length - EPS);
  return found && found.step !== null ? found : null;
}
