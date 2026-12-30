// Draws the generated examples for one consonance chart with abcjs (loaded as
// the global ABCJS by charts.html). All the music comes from
// src/taneyev/examples.js and src/taneyev/first-species.js; this file only
// turns it into notation and sound.

import { twoVoiceTune } from '../src/notation/abc.js';
import { block, show, SOUND, TEMPO } from '../src/notation/playback.js';
import { intoVocalRange } from '../src/notation/range.js';
import { intervalStrip, parallelChain } from '../src/taneyev/examples.js';
import { firstSpeciesExample } from '../src/taneyev/first-species.js';

const KIND_COLORS = {
  'fixed-consonance': 'var(--fc-ink)',
  'variable-consonance': 'var(--vc-ink)',
  'variable-dissonance': 'var(--vd-ink)',
  'fixed-dissonance': 'var(--fd-ink)',
};

/** A number with a true minus sign (−7, not -7), for staff labels. */
const minus = (n) => (n < 0 ? `−${-n}` : String(n));

/** Text over a dyad: "m = 0 → n = −7" on the first, "1 → −6" after that. */
function transitionLabel(dyad, first) {
  if (first) return `m = ${dyad.m} →\\nn = ${minus(dyad.n)}`; // abc text "\\n" is a line break
  return `${dyad.m} → ${minus(dyad.n)}`;
}

/** A whole bar (4 beats) of silence between an original and its shifted version, so each is heard on its own. */
const BAR_REST = { voiceI: null, voiceII: null };

/**
 * Every original interval after the shift, labeled m→n. The original strip
 * is the same for every chart, so it is drawn only for Jv = 0.
 */
function renderStrip(parent, jv) {
  const strip = intervalStrip(jv);
  const color = (measure) => KIND_COLORS[strip[measure].kind];
  if (jv === 0) {
    const original = strip.map((d, k) => ({ ...d.original, textI: k === 0 ? `m = ${d.m}` : d.m }));
    show(block(parent, 'Every interval', 'Voice II holds C; the number above is the interval.'),
      twoVoiceTune(intoVocalRange(original)), color, SOUND.PIANO, TEMPO.DEMO);
    return;
  }
  const labeled = strip.map((d, k) => ({ ...d.derivative, textI: transitionLabel(d, k === 0) }));
  const derivative = intoVocalRange(labeled);
  show(block(parent, `Every interval after shifting voice I by ${minus(jv)}`,
    'Above each dyad: the original interval m → the derivative n. Colors match the chart.'),
  twoVoiceTune(derivative), color, SOUND.PIANO, TEMPO.DEMO);
}

/** Parallel 3rds, 6ths and 10ths, before and after the shift. */
function renderChains(parent, jv) {
  for (const [m, label] of [[2, '3rds'], [5, '6ths'], [9, '10ths']]) {
    const chain = parallelChain(m, jv);
    const original = intoVocalRange(chain.original).map((d, k) => ({ ...d, textI: k === 0 ? 'original' : undefined }));
    const shifted = intoVocalRange(chain.derivative).map((d, k) => ({ ...d, textI: k === 0 ? 'shifted' : undefined }));
    original[original.length - 1].doubleBarAfter = true;
    const dyads = [...original, BAR_REST, ...shifted];
    const color = (measure) => (measure < chain.original.length || chain.survives
      ? 'var(--ink)' : 'var(--no)');
    show(block(parent, `Parallel ${label} → ${chain.verdict}`), twoVoiceTune(dyads), color, SOUND.PIANO);
  }
}

/** Labels a version's dyads with its intervals: "original: 7" first, then just the numbers. */
function labelIntervals(dyads, intervals, name) {
  return dyads.map((d, k) => ({ ...d, textI: k === 0 ? `${name}: ${minus(intervals[k])}` : minus(intervals[k]) }));
}

/** A four-bar first-species phrase, then the same phrase after the shift. */
function renderFirstSpecies(parent, jv) {
  const example = firstSpeciesExample(jv);
  if (!example) return;
  const caption = 'Voice II is the cantus firmus. The numbers are the intervals: m in the original, n after the shift.';
  const original = labelIntervals(example.original, example.m, 'm');
  if (jv === 0) {
    show(block(parent, 'First species, four bars', caption), twoVoiceTune(intoVocalRange(original)));
    return;
  }
  const derivative = labelIntervals(example.derivative, example.n, 'n');
  original[original.length - 1].doubleBarAfter = true;
  // Move both halves together, so the cantus stays in one octave throughout.
  show(block(parent, 'First species, four bars: original ‖ shifted', caption),
    twoVoiceTune(intoVocalRange([...original, BAR_REST, ...derivative])));
}

/**
 * Fills a chart's notation panel. The first-species phrase is music, so it
 * plays on the flute; the interval strip and parallel chains are demos of
 * single consonances, so they play on the piano.
 */
export function renderNotation(parent, jv) {
  renderFirstSpecies(parent, jv);
  renderStrip(parent, jv);
  if (jv !== 0) renderChains(parent, jv);
}
