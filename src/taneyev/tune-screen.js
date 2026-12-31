// Tune screening: every setting of a canon over one tune, ranked easiest first.
//
// A setting is the order of the three voices, the interval of entrance, and
// the delay. Intervals are zero-indexed, as everywhere in this project
// (unison 0, 5th 4, octave 7, 12th 11). The delay counts tune notes: each
// note of the tune is one bar, as on the Write a canon page.
//
// The ranking uses three counts, in this order (issue #87, decision 1 of the
// tune screening proposal):
//   1. bars where no proposta note fits both the cantus and the imaginary
//      cantus (from propostaChoices), since such a bar needs a suspension or
//      a decorated line;
//   2. bars where the guide intervals run in parallel 2nds, 7ths, or 9ths,
//      since there the proposta soon runs into parallel 5ths (video 4,
//      06:25–07:45);
//   3. bars whose guide interval is dissonant, since each leaves few notes.
// The order was chosen from a count on Fux's Dorian cantus: all 5 settings
// with a whole-note framework had no bar of kind 1 or 2, while the plain count
// of kind 3 left many dead settings near the top. It is a ranking of how much
// the rules leave free, not a proof that a setting can or cannot be written.
// The three counts look only at the cantus and its imaginary copy, not at the
// canon pair itself (P against R), so the page ranks by compareSketched below,
// which counts the bars a full sketch has to break, and uses them for ties.

import { guideTable, parallelDissonantGuides, propostaChoices, GUIDE } from './imaginary-cantus.js';
import { nearestSketch } from './canon-over-cantus.js';
import { ORDERS, setupFor } from './canon-voices.js';

/** The widest interval of entrance tried: a 15th (14, zero-indexed). */
export const WIDEST = 14;

/** The longest delay tried, in tune notes. */
export const LONGEST = 3;

/** Bars (zero-based) where no proposta note fits; the search's 4th against the ICF is allowed. */
function emptyBars(setup) {
  const bars = [];
  for (let bar = 0; bar < setup.cantus.length; bar += 1) {
    if (propostaChoices(setup, bar, { allowFourth: true }).length === 0) bars.push(bar);
  }
  return bars;
}

/**
 * One setting screened. Returns { order, size, delay, jv, emptyBars,
 * parallelBars, dissonantBars }, where jv lists each bar's shift
 * (null once the cantus has run out), parallelBars are the second bars of each
 * parallel pair, and dissonantBars are the bars with a dissonant guide.
 */
export function screenSetting(cantus, { order, size, delay }) {
  const setup = setupFor({ cantus, order, size, delay });
  const rows = guideTable(setup);
  return {
    order,
    size,
    delay,
    jv: rows.map((row) => row.jv),
    emptyBars: emptyBars(setup),
    parallelBars: parallelDissonantGuides(rows),
    dissonantBars: rows.filter((row) => row.kind === GUIDE.DISSONANT).map((row) => row.bar),
  };
}

/** Negative when setting a is easier than b: by the three counts, then shorter delay, then smaller interval. */
export function compareSettings(a, b) {
  return a.emptyBars.length - b.emptyBars.length
    || a.parallelBars.length - b.parallelBars.length
    || a.dissonantBars.length - b.dissonantBars.length
    || a.delay - b.delay
    || a.size - b.size;
}

/**
 * The key two settings share when they are the same canon. At a unison the
 * interval of entrance has no direction, so swapping P and R on the same side
 * of the cantus (R / P / CF and P / R / CF) gives the same setup.
 */
function setupKey(cantus, setting) {
  const { entry, delay, side, rispostaSide } = setupFor({ cantus, ...setting });
  return `${entry} ${delay} ${side} ${rispostaSide}`;
}

/** Every distinct setting up to `widest` and `longest`, screened and sorted easiest first. */
export function screenTune(cantus, { widest = WIDEST, longest = LONGEST } = {}) {
  const seen = new Set();
  const screened = [];
  for (let delay = 1; delay <= Math.min(longest, cantus.length - 1); delay += 1) {
    for (let size = 0; size <= widest; size += 1) {
      for (const order of ORDERS) {
        const key = setupKey(cantus, { order, size, delay });
        if (seen.has(key)) continue;
        seen.add(key);
        screened.push(screenSetting(cantus, { order, size, delay }));
      }
    }
  }
  return screened.sort(compareSettings);
}

/**
 * The settings with no bar where no note fits and no parallel dissonant
 * guides: the first two counts of the ranking are both zero. Comparing how
 * many settings of each tune pass this is a quick way to compare tunes.
 */
export const clearSettings = (settings) => settings.filter((setting) => setting.emptyBars.length === 0 && setting.parallelBars.length === 0);

/**
 * A screened setting with its nearest whole-note sketch (canon-over-cantus.js)
 * added as `sketch`: { proposta, risposta, chords, brokenBars }.
 */
export function withSketch(cantus, setting) {
  return { ...setting, sketch: nearestSketch(setupFor({ cantus, ...setting })) };
}

/**
 * Negative when sketched setting a is easier than b: fewer bars of its sketch
 * break a rule, then the screening order above. The sketch checks the canon
 * pair itself (P against R) as well as both against the cantus, which the
 * three counts do not, so it is the better guide; the counts break ties.
 */
export function compareSketched(a, b) {
  return a.sketch.brokenBars.length - b.sketch.brokenBars.length || compareSettings(a, b);
}
