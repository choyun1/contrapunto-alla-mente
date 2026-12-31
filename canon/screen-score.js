// The Screen a tune page: one card per setting. The card's score is the
// computer's nearest whole-note sketch of the canon (R, CF, and P in the
// setting's order), playable, with the bars that break a rule in red. Under it,
// on request, a second score shows the cantus (CF), the imaginary cantus (ICF)
// in gray, and every note the rules allow the proposta in each bar, stacked as
// one chord, with the Jv of each bar above; a red rest marks a bar where
// nothing fits. The sketch is a way to hear the setting; the composer writes
// the canon, starting from it on the Write a canon page if they like.
// Display only: the sketch comes from src/taneyev/canon-over-cantus.js and the
// allowed notes from src/taneyev/imaginary-cantus.js.
// Intervals are zero-indexed (octave 7, 12th 11).

import { imaginaryCantus, propostaChoices, guideTable } from '../src/taneyev/imaginary-cantus.js';
import { VOICE, LABEL, ORDERS, isAbove, setupFor } from '../src/taneyev/canon-voices.js';
import { voicesTune } from '../src/notation/abc.js';
import { block, show } from '../src/notation/playback.js';
import { pitchName } from '../src/common/diatonic.js';
import { setupName } from './over-cantus-table.js';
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

/** Bar numbers from 1 in words, e.g. "4, 12, and 20". */
function barWords(bars) {
  const numbers = bars.map((bar) => String(bar + 1));
  if (numbers.length <= 2) return numbers.join(' and ');
  return `${numbers.slice(0, -1).join(', ')}, and ${numbers.at(-1)}`;
}

/** The caption under a sketch: what is red and why, or that every bar passes. */
function sketchCaption(brokenBars, dropped) {
  const red = brokenBars.length
    ? `The sketch breaks a rule in bar${brokenBars.length === 1 ? '' : 's'} ${barWords(brokenBars)}, drawn in red: there a suspension, a decorated line, or a free passage is needed.`
    : 'Every bar of this sketch keeps the rules, so a whole-note framework exists.';
  const lost = dropped.length ? ` Accidentals were dropped in bar${dropped.length === 1 ? '' : 's'} ${barWords(dropped)}.` : '';
  return `${red}${lost}`;
}

/** The Write a canon page's address with this tune, setting, and sketch filled in. */
function reworkLink(cantus, setting) {
  const query = new URLSearchParams({
    cf: cantus.map(pitchName).join(' '),
    order: String(ORDERS.findIndex((order) => order.join(' ') === setting.order.join(' '))),
    size: String(setting.size),
    delay: String(setting.delay),
    p: setting.sketch.proposta.map(pitchName).join(' '),
  });
  return `over-cantus.html?${query}`;
}

/** The sketch as an abc tune: one staff per sounding voice, in the setting's order. */
function sketchTune(setting) {
  const voices = setting.order.map((key) => ({ id: LABEL[key], key, name: LABEL[key] }));
  return voicesTune(setting.sketch.chords, voices, { sortByPitch: false });
}

/**
 * Adds one setting's card to `parent`: a title, the playable sketch, a caption,
 * a link to rework it, and a fold that draws the allowed notes when opened.
 * `rank` counts from 1; `dropped` lists bars whose accidental was dropped.
 */
export function drawSketchCard(parent, cantus, setting, rank, dropped) {
  const broken = new Set(setting.sketch.brokenBars);
  const wrap = block(parent, `${rank}. ${setupName(setting)}`, sketchCaption(setting.sketch.brokenBars, dropped));
  show(wrap, sketchTune(setting), (bar) => (broken.has(bar) ? 'var(--no)' : ''));
  wrap.insertAdjacentHTML('beforeend', `<p class="note"><a href="${reworkLink(cantus, setting)}">Rework this sketch on the Write a canon page</a></p>
    <details class="allowed"><summary>Show the notes each bar allows</summary><div class="allowed-score"></div></details>`);
  const details = wrap.querySelector('details');
  details.addEventListener('toggle', () => {
    const box = details.querySelector('.allowed-score');
    if (details.open && !box.childElementCount) drawSettingScore(box, setupFor({ cantus, ...setting }));
  });
}
