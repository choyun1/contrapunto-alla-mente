// Canons of the first order in three or more voices: the shift conditions on
// every pair of voices, worked out from the list of imitation intervals alone.
//
// Intervals are zero-indexed and signed: 5th above 4, octave below −7.
// A canon is written as its row of imitation intervals, each from one voice to
// the next: [4, −7, 4] means voice 2 enters a 5th above voice 1, voice 3 an
// octave below voice 2, and (in an infinite canon) voice 1 comes back a 5th
// above voice 3. A finite canon's row has no return: [4, −7].
//
// Every pair of voices 1 and 1 + k is an original combination. The same pair
// of parts is heard again between voices j and j + k, a derivative, and the
// change in harmony equals the change in imitation, ΔH = ΔI
// [Hatfield 2026, VIII, 03:57]. The interval from voice j to voice j + k is
// the sum of the k intervals between them, so the ΔH for each derivative is
// that sum minus the original's sum: "aggregation" over spans of k, reduced
// by the first term [Hatfield 2026, VIII, 06:40–08:49]. Infinite canons sum
// cyclically, wrapping round to the start of the row; finite ones don't
// [Hatfield 2026, IX, 00:15–01:40].

import { chartJv } from './infinite-canon.js';

/** The sum of `span` intervals of the row starting at `start`, wrapping round when `cyclic`. */
function spanSum(row, start, span, cyclic) {
  let total = 0;
  for (let k = 0; k < span; k += 1) {
    const index = cyclic ? (start + k) % row.length : start + k;
    total += row[index];
  }
  return total;
}

/** Every span-`span` sum along the row: one per starting voice that has room for it. */
export function aggregate(row, span, { cyclic }) {
  const starts = cyclic ? row.length : row.length - span + 1;
  return Array.from({ length: Math.max(0, starts) }, (_, start) => spanSum(row, start, span, cyclic));
}

/** A row reduced by its first term, so that the original combination reads 0 [Hatfield 2026, VIII, 06:40]. */
export const reduce = (sums) => sums.map((sum) => sum - sums[0]);

/** Voice number (1-based) `offset` voices after voice 1, with a prime for each time round the cycle. */
function voiceLabel(index, voices) {
  const round = Math.floor(index / voices);
  return `${(index % voices) + 1}${'′'.repeat(round)}`;
}

/**
 * The conditions on one original combination, voices 1 and 1 + span.
 * Returns { pair, entry, derivatives: [{ pair, deltaH, jv }] }, where entry is
 * the original's interval of imitation and jv is ΔH as a chart reads it.
 */
export function pairConditions(row, span, { cyclic }) {
  const voices = cyclic ? row.length : row.length + 1;
  const sums = aggregate(row, span, { cyclic });
  const entry = sums[0];
  const derivatives = reduce(sums).slice(1).map((deltaH, k) => {
    const from = k + 1; // the derivative starts at voice k + 2, index k + 1
    return { pair: `${voiceLabel(from, voices)}–${voiceLabel(from + span, voices)}`, deltaH, jv: chartJv(entry, deltaH) };
  });
  return { pair: `1–${voiceLabel(span, voices)}`, entry, derivatives };
}

/**
 * The conditions on every original combination of a canon.
 * An infinite canon with R risposte has R original combinations, each with
 * R derivatives; a finite one has R(R − 1)/2 derivatives in all, and its pair
 * of first and last voices has none [Hatfield 2026, VIII, 01:20; IX, 02:29].
 */
export function canonConditions(row, { cyclic }) {
  const pairs = cyclic ? row.length - 1 : row.length;
  return Array.from({ length: pairs }, (_, k) => pairConditions(row, k + 1, { cyclic }));
}

/**
 * The check on the circulant matrix: summed over the whole cycle, every start
 * gives the same total, how far each round of an infinite canon moves
 * [Hatfield 2026, VIII, 09:43]. Returns that total.
 */
export const cycleTotal = (row) => spanSum(row, 0, row.length, false);
