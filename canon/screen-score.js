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
import { block, showWithAudio, withVoiceSounds, TEMPO, TRIO } from '../src/notation/playback.js';
import { bestTransposition, staffClefs, clefFor } from '../src/notation/register.js';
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

/**
 * One measure per tune note: the cantus, the allowed proposta notes (lowest
 * first), the ICF, and Jv, every pitch moved by `move` scale steps.
 */
function measuresFor(setup, move) {
  const imaginary = imaginaryCantus(setup.cantus, setup.entry, setup.delay);
  const rows = guideTable(setup);
  const moved = (step) => (step === null ? null : step + move);
  return setup.cantus.map((note, bar) => ({
    cantus: moved(note),
    options: { chord: propostaChoices(setup, bar, { allowFourth: true }).sort((a, b) => a - b).map(moved) },
    imaginary: moved(imaginary[bar]),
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

/**
 * Draws the allowed notes for one setup (canon-voices.js setupFor) into
 * `element`, in the key and octave its sketch is drawn in.
 */
export function drawSettingScore(element, setup, { move = 0, key = 'C', clefs = {} } = {}) {
  const measures = measuresFor(setup, move);
  // one clef per staff for the whole piece: P and CF as in the sketch above,
  // the ICF in whichever of treble or bass needs fewer ledger lines
  const voices = staves(setup.order).map((voice) => ({
    ...voice,
    clef: clefs[voice.id] ?? clefFor(measures.map((measure) => measure[voice.key])),
  }));
  const abc = voicesTune(measures, voices, { sortByPitch: false, key });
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
function sketchCaption(brokenBars, dropped, freeEnding) {
  const red = brokenBars.length
    ? `The sketch breaks a rule in bar${brokenBars.length === 1 ? '' : 's'} ${barWords(brokenBars)}, drawn in red: there a suspension, a decorated line, or a free passage is needed.`
    : 'Every bar of this sketch keeps the rules, so a whole-note framework exists.';
  const lost = dropped.length ? ` Accidentals were dropped in bar${dropped.length === 1 ? '' : 's'} ${barWords(dropped)}.` : '';
  const free = freeEnding ? ' R’s last note leaves the canon so that the piece ends on a full tonic chord.' : '';
  return `${red}${free}${lost}`;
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

/** Every voice of the sketch, top staff first, as lists of steps (null where silent). */
const voiceLines = (setting) => setting.order.map((key) => setting.sketch.chords.map((chord) => chord[key]));

/** The sketch's bars moved by `move` scale steps, so the score sits where it reads best. */
const movedChords = (setting, move) => setting.sketch.chords.map((chord) => Object.fromEntries(
  Object.entries(chord).map(([voice, step]) => [voice, step === null ? null : step + move]),
));

/**
 * The bars with each canon voice's first note shortened to a half note after a
 * half rest, so P enters half a bar after the CF and R copies that entrance.
 * The late entrance sets the CF apart from the canonic voices (Cho, 2026-12-31). Only the first note changes; every later note keeps its
 * downbeat, so the sketch is still the whole-note counterpoint that was checked.
 */
function withHalfBarEntrances(chords) {
  const entered = new Set();
  return chords.map((chord) => Object.fromEntries(Object.entries(chord).map(([voice, step]) => {
    if (voice === VOICE.CANTUS || step === null || entered.has(voice)) return [voice, step];
    entered.add(voice);
    return [voice, [{ step: null, length: '1/2' }, { step, length: '1/2' }]];
  })));
}

/**
 * Puts the CF's own rhythm into the sketch's bars (hymn-rhythm.js
 * cantusBars), moved by `move` scale steps like the rest, so the hymn can be
 * recognized while P and R stay in whole notes (Cho, 2026-12-31).
 */
function withHymnRhythm(measures, rhythmBars, move) {
  measures.forEach((measure, bar) => {
    measure[VOICE.CANTUS] = rhythmBars[bar].map((note) => ({ ...note, step: note.step + move }));
  });
}

/**
 * The opening dynamic of each staff: the cantus a level above the canon
 * voices, so the tune the canon is built on stays in the ear (Cho, 2026-12-31).
 */
const dynamicOf = (voice) => (voice === VOICE.CANTUS ? '!mf!' : '!mp!');

/**
 * The sketch as abc, moved to the key and octave with the fewest ledger lines
 * (register.js): one staff per sounding voice, in the setting's order.
 * Each staff keeps one clef throughout. Returns { abc, soundOf, move, key,
 * clefOf }, where soundOf gives each staff its trio instrument from the top
 * (flute, violin, cello) and its opening dynamic.
 */
function sketchTunes(setting, rhythmBars) {
  const { move, key } = bestTransposition(voiceLines(setting));
  const clefs = staffClefs(setting.order.length);
  const voices = setting.order.map((voice, k) => ({ id: LABEL[voice], key: voice, name: LABEL[voice], clef: clefs[k] }));
  const measures = withHalfBarEntrances(movedChords(setting, move));
  if (rhythmBars) withHymnRhythm(measures, rhythmBars, move);
  const abc = voicesTune(measures, voices, { sortByPitch: false, key });
  const soundOf = (id) => {
    const index = voices.findIndex((voice) => voice.id === id);
    return { program: TRIO[index], dynamic: dynamicOf(voices[index].key) };
  };
  const clefOf = Object.fromEntries(voices.map((voice) => [voice.id, voice.clef]));
  return { abc, soundOf, move, key, clefOf };
}

/** Draws every note in the given bars in red. */
function markBroken(wrap, brokenBars) {
  for (const bar of brokenBars) {
    wrap.querySelectorAll(`.abcjs-note.abcjs-mm${bar}`).forEach((note) => { note.style.color = 'var(--no)'; });
  }
}

/** The menu entry for one setting: its rank, its name, and how many bars break a rule. */
export function settingLabel(setting, rank) {
  const broken = setting.sketch.brokenBars.length;
  const bars = broken === 0 ? 'no bar breaks a rule' : `${broken} bar${broken === 1 ? '' : 's'} break${broken === 1 ? 's' : ''} a rule`;
  return `${rank}. ${setupName(setting)} (${bars})`;
}

/**
 * Adds one setting's card to `parent`: a title, the playable sketch, a caption,
 * a link to rework it, and a fold that draws the allowed notes when opened.
 * `rank` counts from 1; `dropped` lists bars whose accidental was dropped.
 */
export function drawSketchCard(parent, cantus, setting, rank, dropped, rhythmBars = null) {
  const { abc, soundOf, move, key, clefOf } = sketchTunes(setting, rhythmBars);
  const wrap = block(parent, `${rank}. ${setupName(setting)}`, sketchCaption(setting.sketch.brokenBars, dropped, setting.sketch.freeEnding));
  showWithAudio(wrap, abc, abc, { tempo: TEMPO.EXAMPLE, voiceSounds: (text) => withVoiceSounds(text, soundOf) });
  markBroken(wrap, setting.sketch.brokenBars);
  wrap.insertAdjacentHTML('beforeend', `<p class="note"><a href="${reworkLink(cantus, setting)}">Rework this sketch on the Write a canon page</a></p>
    <details class="allowed"><summary>Show the notes each bar allows</summary><div class="allowed-score"></div></details>`);
  const details = wrap.querySelector('details');
  details.addEventListener('toggle', () => {
    const box = details.querySelector('.allowed-score');
    if (details.open && !box.childElementCount) drawSettingScore(box, setupFor({ cantus, ...setting }), { move, key, clefs: clefOf });
  });
}
