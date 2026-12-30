// The notebook page's scores: an example's abc as drawn, with the imaginary
// cantus added as its own staff. The file's own abc is what is heard, except
// for an example of alternative staves (see heardAbc). No DOM here, so
// the tests can use it too. Where the canon is strict or free, and the
// imaginary cantus under it, come from the rules core,
// src/taneyev/canon-spans.js.
// Intervals are zero-indexed (5th 4, octave 7, 12th 11).

import { readVoices, unitLength, voiceMusic, withVoice } from '../src/notation/abc-read.js';
import { abcPitch } from '../src/notation/abc.js';
import { clefsForVoice } from '../src/notation/clefs.js';
import { canonMarks, imaginaryBars } from '../src/taneyev/canon-spans.js';
import { dissonances, worthShowing } from '../src/taneyev/florid.js';
import { parallels } from '../src/taneyev/parallels.js';

/** The id and staff name of the imaginary cantus voice. */
export const ICF = { id: 'ICF', name: 'ICF' };

/** abc music for whole notes, one per bar, with a whole-bar rest for null. */
function wholeNotes(steps, unit) {
  const whole = String(1 / unit);
  return steps.map((step) => (step === null ? `z${whole}` : `${abcPitch(step)}${whole}`)).join(' | ');
}

/** One token of a music line: a bar line (possibly a repeat), or anything else up to the next space or bar line. */
const BAR_OR_WORD = /(:?\|[|\]:]?)|([^\s|:]+)|(\s+|:)/gy;

/** The abc with each mark written as an annotation above the first note or rest of its bar: "^free". */
export function withMarks(abc, marks) {
  const barOf = {}; // the bar each voice has reached, counted from 1
  return abc.split('\n').map((line) => {
    const match = /^(\[V:\s*([^\]\s]+)\]\s*)(.*)$/.exec(line);
    if (!match || !marks[match[2]]) return line;
    const id = match[2];
    barOf[id] ??= 1;
    let atBarStart = true;
    let out = '';
    for (const [token, bar, word] of match[3].matchAll(BAR_OR_WORD)) {
      if (bar) { barOf[id] += 1; atBarStart = true; out += token; continue; }
      if (word && atBarStart) {
        const label = marks[id][barOf[id]];
        out += label ? `"^${label}"${token}` : token;
        atBarStart = false;
        continue;
      }
      out += token;
    }
    return match[1] + out;
  }).join('\n');
}

/**
 * Where a voice takes a new role, as marks: { voice: { bar: 'now P' } }, from
 * an example's `roles` ({ R: { 12: 'P' } }: the staff named R leads, as P, from bar 12).
 */
export function roleMarks(example) {
  const roles = example.roles ?? {};
  return Object.fromEntries(Object.entries(roles).map(([id, bars]) => [id,
    Object.fromEntries(Object.entries(bars).map(([bar, role]) => [bar, `now ${role}`]))]));
}

/** The name a staff goes by at bar `bar` (counted from 1): its id, or the last role it took by then (`roles`). */
export function roleAt(example, id, bar) {
  const changes = Object.entries(example.roles?.[id] ?? {}).filter(([from]) => Number(from) <= bar);
  return changes.length ? changes.sort(([a], [b]) => a - b).at(-1)[1] : id;
}

/** The first bar (counted from 1) of each system of a drawn tune, from how many bar lines each line holds. */
export function systemFirstBars(barsPerLine) {
  const firsts = [];
  let next = 1;
  for (const count of barsPerLine) {
    firsts.push(next);
    next += count;
  }
  return firsts;
}

/** Two sets of marks as one; where both mark the same bar, the labels are joined: 'now P, free'. */
export function joinMarks(first, second) {
  const out = {};
  for (const id of new Set([...Object.keys(first), ...Object.keys(second)])) {
    out[id] = { ...first[id] };
    for (const [bar, label] of Object.entries(second[id] ?? {})) {
      out[id][bar] = out[id][bar] ? `${out[id][bar]}, ${label}` : label;
    }
  }
  return out;
}

/**
 * The canon marks with an example's own `marks` laid over them: a bar the
 * example labels itself takes that label instead of the computed one.
 */
export function overrideMarks(marks, overrides = {}) {
  const out = {};
  for (const id of new Set([...Object.keys(marks), ...Object.keys(overrides)])) {
    out[id] = { ...marks[id], ...overrides[id] };
  }
  return out;
}

/**
 * The example as drawn: its abc, with where the canon goes free marked
 * (canonMarks, or the example's own `marks`) and any change of role
 * (roleMarks), plus the imaginary cantus as the bottom staff when asked for.
 */
export function drawnAbc(written, example) {
  const marks = overrideMarks(canonMarks(written, example), example.marks);
  const abc = withMarks(written, joinMarks(roleMarks(example), marks));
  if (!example.icf) return abc;
  const steps = imaginaryBars(written, example.canon);
  const sounding = steps.filter((step) => step !== null);
  const clef = clefsForVoice(sounding)[0] ?? 'bass';
  const header = `V:${ICF.id} clef=${clef} name="${ICF.name}"`;
  return withVoice(abc, header, `[V:${ICF.id}] ${wholeNotes(steps, unitLength(abc))} |]`);
}

/**
 * The abc with a bar number over every bar after the first, on the top staff (abcjs's
 * %%barnumbers directive), counted from 1 as the dissonance and parallel
 * lists and the playback settings count them. No example opens with a
 * partial bar, so abcjs's count and theirs agree (test/notebook.test.js).
 */
export function withBarNumbers(abc) {
  const [first, ...rest] = abc.split('\n');
  return [first, '%%barnumbers 1', ...rest].join('\n');
}

/** Each voice of an abc tune as one list of notes with start times, as florid.js reads them. */
export function timelines(abc) {
  const voices = readVoices(abc);
  return Object.fromEntries(Object.entries(voices).map(([id, bars]) => {
    let start = 0;
    const notes = bars.flat().map((note) => {
      const timed = { ...note, start };
      start += note.length;
      return timed;
    });
    return [id, notes];
  }));
}

/** Only the voices named in `ids`, or all of them when `ids` is not given. */
function onlyVoices(voices, ids) {
  if (!ids) return voices;
  return Object.fromEntries(ids.map((id) => [id, voices[id]]));
}

/**
 * The dissonances to list under an example: every one on a strong beat, and
 * any to check on a weak beat. `ids` limits them to some voices, such as one
 * pair of alternative staves.
 */
export const dissonancesOf = (abc, ids) => worthShowing(dissonances(onlyVoices(timelines(abc), ids)));

/** The parallel unisons, octaves, and 5ths to list under an example (src/taneyev/parallels.js); `ids` as for dissonancesOf. */
export const parallelsOf = (abc, ids) => parallels(onlyVoices(timelines(abc), ids));

/** The abc with each voice's |: … :| repeat written out `times` times, for playback (abcjs plays a repeat twice). */
export function withRounds(abc, times) {
  return abc.replace(/\|:(.*?):\|/g, (_, inside) => `| ${Array(times).fill(inside.trim()).join(' | ')} |`);
}

/** A voice's music without its final bar line, so more can follow it. */
const open = (music) => music.trim().replace(/\|\]$/, '').trim();

/**
 * What is heard for an example whose outer staves are alternatives, two ways
 * of setting the same middle voice that are not meant to sound together
 * (`alternatives: { upper, shared, lower }`, voice ids): the upper pair, a
 * bar's rest, then the lower pair. Any other example is heard as written.
 */
export function heardAbc(abc, example) {
  if (example.rounds) return withRounds(abc, example.rounds);
  if (!example.alternatives) return abc;
  const { upper, shared, lower } = example.alternatives;
  const music = voiceMusic(abc);
  const rest = `z${1 / unitLength(abc)}`;
  const header = abc.split('\n').filter((line) => line !== '' && !/^\[?V:/.test(line));
  return [
    ...header,
    `V:${upper} clef=treble`,
    `V:${lower} clef=bass`,
    `[V:${upper}] ${open(music[upper])} | ${rest} | ${open(music[shared])} |]`,
    `[V:${lower}] ${open(music[shared])} | ${rest} | ${open(music[lower])} |]`,
    '',
  ].join('\n');
}
