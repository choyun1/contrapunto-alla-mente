// The Screen a tune page: the score drawn under a setting when it is opened.
// It shows the cantus (CF), the proposta's staff holding every note the
// rules allow in each bar as one stacked chord, and the imaginary cantus (ICF)
// in gray. The Jv of each bar is written over the proposta. A bar
// where no note fits is a red rest. The page shows what each bar allows and
// writes no proposta; that is left to the composer on the Write a canon page.
// Display only: the notes come from src/taneyev/imaginary-cantus.js.
// Intervals are zero-indexed (octave 7, 12th 11).

import { imaginaryCantus, propostaChoices, guideTable } from '../src/taneyev/imaginary-cantus.js';
import { VOICE, isAbove } from '../src/taneyev/canon-voices.js';
import { voicesTune } from '../src/notation/abc.js';
import { sign } from './names.js';

/** The staves, top to bottom: P and CF in the setting's order, then the ICF. */
function staves(order) {
  const proposta = { id: 'P', key: 'options', name: 'P', textKey: 'text' };
  const cantus = { id: 'CF', key: 'cantus', name: 'CF' };
  const imaginary = { id: 'ICF', key: 'imaginary', name: '(ICF)' };
  const pair = isAbove(order, VOICE.PROPOSTA, VOICE.CANTUS) ? [proposta, cantus] : [cantus, proposta];
  return [...pair, imaginary];
}

/** One measure per tune note: the cantus, the allowed proposta notes (lowest first), the ICF, and Jv. */
function measuresFor(setup) {
  const imaginary = imaginaryCantus(setup.cantus, setup.entry, setup.delay);
  const rows = guideTable(setup);
  return setup.cantus.map((note, bar) => ({
    cantus: note,
    options: { chord: propostaChoices(setup, bar, { allowFourth: true }).sort((a, b) => a - b) },
    imaginary: imaginary[bar],
    text: rows[bar].jv === null ? undefined : sign(rows[bar].jv),
  }));
}

/** Grays the ICF staff and draws each empty proposta bar in red. */
function colorScore(element, measures, voices) {
  const imaginaryIndex = voices.findIndex((voice) => voice.id === 'ICF');
  const optionsIndex = voices.findIndex((voice) => voice.id === 'P');
  element.querySelectorAll(`.abcjs-v${imaginaryIndex}`).forEach((note) => { note.style.color = 'var(--muted)'; });
  measures.forEach((measure, bar) => {
    if (measure.options.chord.length) return;
    element.querySelectorAll(`.abcjs-v${optionsIndex}.abcjs-mm${bar}`).forEach((rest) => { rest.style.color = 'var(--no)'; });
  });
}

/** Draws the score for one setup (canon-voices.js setupFor) into `element`. */
export function drawSettingScore(element, setup) {
  const voices = staves(setup.order);
  const measures = measuresFor(setup);
  const abc = voicesTune(measures, voices, { sortByPitch: false });
  ABCJS.renderAbc(element, abc, { add_classes: true, foregroundColor: 'currentColor', responsive: 'resize', staffwidth: 640 });
  colorScore(element, measures, voices);
}
