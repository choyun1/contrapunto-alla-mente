// A hymn tune's rhythm, laid out against a canon in whole notes.
//
// Cho asked (2026-12-31) that the CF keep its hymn rhythm, so the tune can be
// recognized, while P and R stay in whole notes. Here one beat of the hymn
// (the bottom number of its meter: a quarter in 4/4 or 3/4, a half in 2/2 or
// 4/2) lasts one canon bar, so a quarter in 4/4 fills a bar, a half note
// holds over two bars, and two eighths share one. The rules are checked
// against the CF note sounding at each bar's downbeat; a note that starts
// inside a bar is heard as a passing note and is not checked.
// Lengths are in quarter notes, as in canon/screen-tunes.js; pitches are
// diatonic steps (src/common/diatonic.js).

/** A length written as a whole number or a fraction ("3/2"), in quarter notes. */
function parseLength(text) {
  const [top, bottom = '1'] = text.split('/');
  return Number(top) / Number(bottom);
}

/** Quarter notes in one beat of a meter such as "4/4" (1) or "2/2" (2). */
const quartersPerBeat = (meter) => 4 / Number(meter.split('/')[1]);

/** Each note's length in beats, from a rhythm string of quarter-note lengths ("1 1 2 3/2 1/2"). */
export function beatLengths(rhythm, meter) {
  return rhythm.split(' ').map((text) => parseLength(text) / quartersPerBeat(meter));
}

/** When each note starts, in beats from the start. */
function onsets(lengths) {
  const starts = [];
  let time = 0;
  for (const length of lengths) {
    starts.push(time);
    time += length;
  }
  return starts;
}

/** Number of canon bars the tune fills: its length in beats, rounded up. */
export const barCount = (lengths) => Math.ceil(lengths.reduce((sum, length) => sum + length, 0) - 1e-9);

/**
 * The cantus as the canon sees it: one step per bar, the note sounding at
 * that bar's downbeat. A long note repeats over the bars it holds through.
 */
export function downbeatCantus(steps, lengths) {
  const starts = onsets(lengths);
  return Array.from({ length: barCount(lengths) }, (_, bar) => {
    let k = 0;
    while (k + 1 < starts.length && starts[k + 1] <= bar + 1e-9) k += 1;
    return steps[k];
  });
}

/** Index of the note sounding at each bar's downbeat, so a note's bar can be found from its index. */
export function noteBars(lengths) {
  return onsets(lengths).map((start) => Math.floor(start + 1e-9));
}

/** A length in bars as an abc fraction of a whole note: 1 → "1", 0.5 → "1/2", 0.75 → "3/4". */
function abcLength(bars) {
  for (const bottom of [1, 2, 4, 8, 16]) {
    const top = Math.round(bars * bottom);
    if (Math.abs(top / bottom - bars) < 1e-9) return bottom === 1 ? String(top) : `${top}/${bottom}`;
  }
  return String(bars);
}

/**
 * The CF drawn in its rhythm, one list per bar of { step, length, tie }
 * (abc.js barNotes), with a note that runs over a bar line split and tied.
 */
export function cantusBars(steps, lengths) {
  const bars = Array.from({ length: barCount(lengths) }, () => []);
  const starts = onsets(lengths);
  steps.forEach((step, k) => {
    let time = starts[k];
    const end = time + lengths[k];
    while (end - time > 1e-9) {
      const bar = Math.floor(time + 1e-9);
      const piece = Math.min(end, bar + 1) - time;
      time += piece;
      bars[bar].push({ step, length: abcLength(piece), tie: end - time > 1e-9 });
    }
  });
  return bars;
}
