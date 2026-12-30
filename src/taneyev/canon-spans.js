// Where a notebook canon is strict, where it goes free, and what the
// imaginary cantus sings under it. Each example describes its canon as
// { lead, follow, entry, delay, spans }: `spans` lists the stretches of strict
// canon as [firstBar, lastBar, delay?] in the leader, bars counted from 1, and
// the follower copies each span one delay later. The imaginary cantus is
// Taneyev's (see imaginary-cantus.js); 'free' and 'cadence' are the labels
// the Notebook scores print where a voice leaves the strict canon.
// Intervals are zero-indexed (5th 4, octave 7, 12th 11).

import { readVoices } from '../notation/abc-read.js';
import { imaginaryCantus } from './imaginary-cantus.js';

/** The first pitch a bar sounds, or null for a bar of rests. */
const firstStep = (bar) => bar.find((note) => note.step !== null)?.step ?? null;

/**
 * The delay in force at bar `bar` (counted from 0): that of the span holding
 * it, or of the last span before it (a cadence or free passage keeps the
 * delay of the canon it ends), or else of the first span.
 */
export function delayAt(canon, bar) {
  const started = canon.spans.filter(([first]) => first <= bar + 1);
  const span = started.at(-1) ?? canon.spans[0];
  return span[2] ?? canon.delay;
}

/**
 * The imaginary cantus, one whole note per bar: the cantus moved against the
 * canon (`entry` steps the other way, one delay earlier, with the delay in
 * force at that bar). A bar where the proposta is silent, or past the
 * cantus's end, gets null.
 */
export function imaginaryBars(abc, canon) {
  const voices = readVoices(abc);
  const cantus = voices.CF.map(firstStep);
  return cantus.map((_, bar) => {
    const proposta = voices[canon.lead][bar];
    if (!proposta || firstStep(proposta) === null) return null;
    return imaginaryCantus(cantus, canon.entry, delayAt(canon, bar))[bar];
  });
}

/** The voices that copy the leader: the canon's follower, and the second answer of alternative staves. */
function followers(example) {
  const second = example.alternatives?.lower;
  return second && second !== example.canon.follow ? [example.canon.follow, second] : [example.canon.follow];
}

/** Is bar `bar` (counted from 1) strict canon in a voice: inside a span for the leader, or a span moved by its delay for a follower? */
function isStrict(canon, bar, following) {
  return canon.spans.some(([first, last, delay = canon.delay]) => {
    const shift = following ? delay : 0;
    return bar >= first + shift && bar <= last + shift;
  });
}

/**
 * Where each canonic voice leaves the strict canon: { voice: { bar: label } },
 * bars counted from 1. A stretch where every canonic voice is free is marked
 * 'cadence' when it is three bars or less and 'free' when longer; bars where
 * only one voice has left the canon are marked 'free'. Only a stretch's
 * first bar is marked, and only once the voice has entered.
 */
export function canonMarks(abc, example) {
  if (!example.canon) return {};
  const voices = readVoices(abc);
  const ids = [example.canon.lead, ...followers(example)];
  const bars = Math.max(...ids.map((id) => voices[id].length));
  if (example.rounds) {
    // an infinite canon is strict all the way round its repeat; only the ending is free
    return Object.fromEntries(ids.map((id) => [id, { [bars]: 'cadence' }]));
  }
  const entry = Object.fromEntries(ids.map((id) => [id, 1 + voices[id].findIndex((bar) => firstStep(bar) !== null)]));
  const free = (id, bar) => bar >= entry[id] && !isStrict(example.canon, bar, id !== example.canon.lead);
  const allFree = (bar) => ids.every((id) => free(id, bar));
  const stretch = (bar) => { // how many bars of all-free start here
    let end = bar;
    while (end <= bars && allFree(end)) end += 1;
    return end - bar;
  };
  const marks = {};
  for (const id of ids) {
    marks[id] = {};
    let previous = null;
    for (let bar = 1; bar <= bars; bar++) {
      let label = null;
      if (free(id, bar)) label = allFree(bar) ? 'cadence' : 'free';
      if (label === 'cadence' && (previous !== 'cadence' || !allFree(bar - 1))) {
        marks[id][bar] = stretch(bar) <= 3 ? 'cadence' : 'free';
      } else if (label === 'free' && previous !== 'free') marks[id][bar] = 'free';
      previous = label;
    }
  }
  return marks;
}
