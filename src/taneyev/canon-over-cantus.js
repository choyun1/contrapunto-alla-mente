// A worked canon over a cantus firmus, note against note, found by search.
//
// Intervals are zero-indexed (unison 0, 5th 4, octave 7, 12th 11). Pitches are
// diatonic steps (common/diatonic.js). Every bar is one whole note.
//
// The search follows the steps of the imaginary-cantus method (Movable
// Counterpoint 4, 08:00–14:17):
//   step 3: each proposta note comes from propostaChoices, so it is consonant
//           with the cantus and with the imaginary cantus;
//   step 4: the risposta is copied from the proposta, `entry` steps higher and
//           `delay` bars later, and cut off at the last bar;
//   step 5: the three sounding voices are checked together by canon-check.js
//           (consonance, forbidden parallels and hidden perfects, voices in
//           the chosen order and no more than a 10th apart).
// Of every proposta that passes, the smoothest is kept. Elaborating the
// framework with faster notes (step 7) is left to the composer.
//
// The search keeps, for each possible run of the last delay + 1 proposta
// notes, only the cheapest proposta so far: every check and cost below looks
// no further back than that, so nothing better is thrown away.

import { isConsonant, isPerfect, simple } from './rules.js';
import { propostaChoices, SIDE } from './imaginary-cantus.js';
import { barProblems, chordAt } from './canon-check.js';
import { ORDERS, setupFor } from './canon-voices.js';
import { finalChord } from './cadence.js';

/** Cost of each melodic move: steps are cheapest, a repeated note is a last resort. */
const MOVE_COST = { 0: 4, 1: 0, 2: 1, 3: 2, 4: 3, 7: 4 };

/** Is the proposta, just extended to bar k, still correct up to bar k? */
const passesBar = (proposta, setup, bar) => barProblems(proposta, setup, bar).length === 0;

/** Extra cost for melodic habits Fux avoids: back-and-forth, two leaps the same way. */
function contourCost(proposta, bar) {
  if (bar < 2) return 0;
  const before = proposta[bar - 1] - proposta[bar - 2];
  const after = proposta[bar] - proposta[bar - 1];
  let cost = 0;
  if (proposta[bar] === proposta[bar - 2] && after !== 0) cost += 2;
  if (Math.abs(before) > 1 && Math.abs(after) > 1 && Math.sign(before) === Math.sign(after)) cost += 3;
  return cost;
}

/**
 * Fux begins on a perfect consonance with the cantus and ends on an octave or
 * unison with its final; charge for anything else.
 */
function edgeCost(proposta, setup, bar) {
  const interval = proposta[bar] - setup.cantus[bar];
  if (bar === 0) return isConsonant(interval) && isPerfect(interval) ? 0 : 3;
  if (bar === setup.cantus.length - 1) return simple(interval) === 0 ? 0 : 3;
  return 0;
}

/**
 * The cost of a leap MOVE_COST leaves out (a 6th, a 7th, or wider than an
 * octave). Only the nearest sketch below meets one, in a bar it breaks anyway.
 */
const FORBIDDEN_MOVE_COST = 6;

/** The cost of adding bar k to the proposta. */
function barCost(proposta, setup, bar) {
  const move = bar === 0 ? 0 : MOVE_COST[Math.abs(proposta[bar] - proposta[bar - 1])] ?? FORBIDDEN_MOVE_COST;
  return move + contourCost(proposta, bar) + edgeCost(proposta, setup, bar);
}

/** The key the search keeps one proposta for: its last delay + 1 notes. */
const tailKey = (proposta, delay) => proposta.slice(-(delay + 1)).join(' ');

/**
 * The smoothest proposta over the cantus, or null if none exists.
 * setup: from setupFor in canon-voices.js.
 * Returns { proposta, risposta, chords } where risposta has null before it
 * enters and chords are the sounding { risposta, cantus, proposta } per bar.
 */
export function canonOverCantus(setup) {
  let best = new Map([['', { proposta: [], cost: 0 }]]);
  for (let bar = 0; bar < setup.cantus.length; bar += 1) {
    const next = new Map();
    for (const { proposta, cost } of best.values()) {
      for (const note of propostaChoices(setup, bar, { allowFourth: true })) {
        const longer = [...proposta, note];
        if (!passesBar(longer, setup, bar)) continue;
        const total = cost + barCost(longer, setup, bar);
        const key = tailKey(longer, setup.delay);
        if (!next.has(key) || total < next.get(key).cost) next.set(key, { proposta: longer, cost: total });
      }
    }
    best = next;
  }
  const winner = [...best.values()].sort((a, b) => a.cost - b.cost)[0];
  if (!winner) return null;
  const chords = setup.cantus.map((_, bar) => chordAt(winner.proposta, setup, bar));
  return { proposta: winner.proposta, risposta: chords.map((c) => c.risposta), chords };
}

/**
 * The cost of a bar that breaks a rule, in the nearest sketch. It is larger
 * than any total of melodic costs a bar can add, so the search breaks as few
 * bars as it can before it looks at smoothness.
 */
const BROKEN_BAR_COST = 100;

/**
 * Extra cost, per scale step, for a sketch's proposta further than a 6th from
 * the cantus. Wide spacing pushed the three voices across three octaves and
 * onto many ledger lines (Cho, 2026-12-31); this keeps them closer when the
 * rules allow it, without ever breaking a bar to do so.
 */
const SPREAD_COST = 1;

/** The spread cost of the proposta's newest note. */
function spreadCost(proposta, setup, bar) {
  const distance = Math.abs(proposta[bar] - setup.cantus[bar]);
  return Math.max(0, distance - 5) * SPREAD_COST;
}

/**
 * Does bar k of the sketch keep the rules? Every bar but the last is checked
 * as a strict canon; the last passes if some free last note for R makes a
 * full root-position tonic chord there (cadence.js finalChord).
 */
function sketchPassesBar(proposta, setup, bar) {
  if (bar === setup.cantus.length - 1) return finalChord(proposta, setup) !== null;
  return passesBar(proposta, setup, bar);
}

/**
 * Notes the nearest sketch may try in one bar: those step 3 allows, or when
 * none fits, every note on the proposta's side of the cantus, from a 3rd to a
 * 10th away, that is consonant with the cantus alone. Returns steps.
 */
function sketchChoices(setup, bar) {
  const allowed = propostaChoices(setup, bar, { allowFourth: true });
  if (allowed.length) return allowed;
  const direction = setup.side === SIDE.ABOVE ? 1 : -1;
  const notes = [];
  for (let distance = 2; distance <= 9; distance += 1) {
    const note = setup.cantus[bar] + direction * distance;
    if (isConsonant(note - setup.cantus[bar])) notes.push(note);
  }
  return notes;
}

/**
 * The nearest whole-note sketch over the cantus: the proposta that breaks the
 * fewest bars, and among those the smoothest and closest to the cantus, by the same search as
 * canonOverCantus. Unlike that search it always returns a proposta, so every
 * setup can be heard; the bars it breaks are where the composer needs a
 * suspension, a decorated line, or a free passage. Its last bar must also
 * be a root-position chord with a third (cadence.js), with R's last note free
 * if need be, or it counts as broken.
 * Returns { proposta, risposta, chords, brokenBars, freeEnding } (brokenBars
 * zero-based; freeEnding is true when R's last note leaves the canon).
 */
export function nearestSketch(setup) {
  let best = new Map([['', { proposta: [], cost: 0 }]]);
  for (let bar = 0; bar < setup.cantus.length; bar += 1) {
    const next = new Map();
    for (const { proposta, cost } of best.values()) {
      for (const note of sketchChoices(setup, bar)) {
        const longer = [...proposta, note];
        const broken = sketchPassesBar(longer, setup, bar) ? 0 : BROKEN_BAR_COST;
        const total = cost + broken + barCost(longer, setup, bar) + spreadCost(longer, setup, bar);
        const key = tailKey(longer, setup.delay);
        if (!next.has(key) || total < next.get(key).cost) next.set(key, { proposta: longer, cost: total });
      }
    }
    best = next;
  }
  const winner = [...best.values()].sort((a, b) => a.cost - b.cost)[0];
  const chords = setup.cantus.map((_, bar) => chordAt(winner.proposta, setup, bar));
  const brokenBars = setup.cantus.map((_, bar) => bar).filter((bar) => !sketchPassesBar(winner.proposta, setup, bar));
  const ending = finalChord(winner.proposta, setup);
  const freeEnding = ending !== null && ending.risposta !== chords.at(-1).risposta;
  if (ending) chords[chords.length - 1] = ending;
  return { proposta: winner.proposta, risposta: chords.map((c) => c.risposta), chords, brokenBars, freeEnding };
}

/**
 * Every canon setup that has a whole-note solution over this cantus, for
 * "work backwards" (video 4, 07:45): try each order of the voices, each size
 * of interval of entrance up to `widest` (a 15th, 14) and each delay up to
 * `longest` bars. Returns [{ order, size, delay }], easiest first: shortest
 * delay, then smallest interval.
 */
export function fittingSetups(cantus, { widest = 14, longest = 3 } = {}) {
  const found = [];
  for (let delay = 1; delay <= longest; delay += 1) {
    for (let size = 0; size <= widest; size += 1) {
      for (const order of ORDERS) {
        if (canonOverCantus(setupFor({ cantus, order, size, delay }))) found.push({ order, size, delay });
      }
    }
  }
  return found;
}
