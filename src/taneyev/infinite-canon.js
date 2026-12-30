// Infinite canon of the first order in two voices: which shift the counterpoint
// has to survive so that the canon can repeat forever.
//
// Intervals are zero-indexed, as everywhere in this project: unison 0, 5th 4,
// octave 7, 12th 11, 15th 14. Positive: up; negative: down.
//
// The risposta (R) enters at the interval of entrance, `entry`, from the
// proposta (P). For the canon to repeat, P comes back in imitating R at the
// collateral interval, `collateral`, measured from R [Hatfield 2026, V, 00:14].
// While P's new material x is written against R's copy of earlier material y,
//
//     original:   R plays y + entry           against P's x
//     derivative: P plays y + entry + collateral   against R's copy x + entry
//
// The interval from the x voice to the y voice is y + entry − x in the
// original and y + collateral − x in the derivative, so it changes by
//
//     ΔH = collateral − entry
//
// Hatfield's "change of harmony equals change of imitation", ΔH = ΔI
// [Hatfield 2026, VIII, 03:57]. On the auxiliary staff it is the span between
// the two intervals, drawn from one note [Hatfield 2026, V, 01:03].

import { intervalName } from './rules.js';

/** Hatfield's ΔH: the change in every harmonic interval, measured from the risposta's side. */
export const collateralShift = (entry, collateral) => collateral - entry;

/**
 * A ΔH as a Jv chart reads it. Taneyev's voice I is the upper voice of the
 * original (rules.js), and ΔH is measured from the leading voice, so the sign
 * flips when the follower entered below. At the unison the follower counts as
 * voice I, as in canon.js. Shared with canon-rows.js.
 */
export function chartJv(entry, deltaH) {
  return entry >= 0 ? deltaH : 0 - deltaH; // 0 − x, not −x, so no −0
}

/** The shift for an infinite two-voice canon as a chart reads it: −14 for an octave above and an octave below. */
export const infiniteCanonJv = (entry, collateral) => chartJv(entry, collateralShift(entry, collateral));

/**
 * How far each return of the proposta lies from its first entry: 0 when the
 * canon comes back at pitch, 3 when every repeat is a 4th higher
 * [Hatfield 2026, VI, 02:08].
 */
export const cycleInterval = (entry, collateral) => entry + collateral;

/** The index in words: "15th" for −14, "octave" for −7, "direct shift up a 3rd" for +2. */
export function indexName(jv) {
  if (jv === 0) return 'no shift (simple counterpoint)';
  if (jv < 0) return `inversion at the ${intervalName(-jv)}`;
  return `direct shift up ${intervalName(jv)}`;
}
