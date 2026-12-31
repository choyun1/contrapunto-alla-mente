// Runs the Screen a tune page (screen.html): reads the tune, tries every
// setting of a canon over it, and shows the easiest as playable scores, each
// with the computer's nearest whole-note sketch. The ranking is in
// src/taneyev/tune-screen.js and the sketch in canon-over-cantus.js; this file
// only handles the page. Sample tunes come with their best settings worked out
// ahead (screen-tunes.js), so they show at once; a typed tune is worked out
// here, a few settings at a time, with a progress line.
// Intervals are zero-indexed (unison 0, 5th 4, octave 7, 12th 11).

import { screenTune, screenSetting, withSketch, compareSketched } from '../src/taneyev/tune-screen.js';
import { parseSpelledPitch } from '../src/common/diatonic.js';
import { beatLengths, downbeatCantus, cantusBars, noteBars } from '../src/common/hymn-rhythm.js';
import { ORDERS } from '../src/taneyev/canon-voices.js';
import { SAMPLE_TUNES } from './screen-tunes.js';
import { drawSketchCard, settingLabel } from './screen-score.js';
import { samplesHtml, sampleSourceHtml } from './screen-compare.js';

const $ = (id) => document.getElementById(id);

/** Settings worked out per pause, so the page stays responsive while it works. */
const BATCH = 6;

/**
 * The page's state: the cantus one note per bar (the note on each downbeat),
 * the CF as drawn in its rhythm (one list of notes per bar), the bars whose
 * note lost an accidental, and the ranked settings.
 */
const state = { cantus: [], rhythmBars: null, dropped: [], ranked: [], run: 0 };

/** Reads the tune. Returns { steps, dropped } (zero-based bars that lost a sharp or flat) or { error }. */
function readTune(text) {
  const names = text.split(/[\s,]+/).filter(Boolean);
  const notes = names.map(parseSpelledPitch);
  const bad = names.filter((_, k) => notes[k] === null);
  if (bad.length) return { error: `Can’t read: ${bad.join(', ')}. Use names like D4, F#4, or Bb3.` };
  if (notes.length < 4) return { error: 'Type at least four notes.' };
  const dropped = notes.flatMap((note, bar) => (note.accidental === 0 ? [] : [bar]));
  return { steps: notes.map((note) => note.step), dropped };
}

/** The sentence naming the bars whose accidental was dropped, or ''. */
function droppedText(dropped) {
  if (!dropped.length) return '';
  const bars = dropped.map((bar) => bar + 1).join(', ');
  return `The sharp or flat in bar${dropped.length === 1 ? '' : 's'} ${bars} is dropped, since the rules core reads only the notes of the scale.`;
}

/** Waits for the browser to draw, so a long search doesn't freeze the page. */
const pause = () => new Promise((resolve) => { setTimeout(resolve, 0); });

/** Every setting of the tune with its sketch, easiest first, reporting progress as it goes. */
async function rankAll(cantus, run) {
  const settings = screenTune(cantus);
  const sketched = [];
  for (let k = 0; k < settings.length; k += BATCH) {
    if (run !== state.run) return null; // a newer tune was asked for
    sketched.push(...settings.slice(k, k + BATCH).map((setting) => withSketch(cantus, setting)));
    $('sc-progress').textContent = `Trying every canon over this tune: ${sketched.length} of ${settings.length}.`;
    await pause();
  }
  $('sc-progress').textContent = '';
  return sketched.sort(compareSketched);
}

/** The worked-out best settings of a sample tune, with their sketches. */
function rankSample(tune, cantus) {
  return tune.best
    .map(([order, size, delay]) => withSketch(cantus, screenSetting(cantus, { order: ORDERS[order], size, delay })))
    .sort(compareSketched);
}

/** Draws the setting chosen in the results menu, alone, so the page holds one score at a time. */
function showPicked() {
  const index = Number($('sc-pick').value);
  $('sc-cards').replaceChildren();
  drawSketchCard($('sc-cards'), state.cantus, state.ranked[index], index + 1, state.dropped, state.rhythmBars);
}

/** Fills the results menu with a ranked list, easiest first, and shows the easiest. */
function showRanked(ranked) {
  state.ranked = ranked;
  $('sc-pick').innerHTML = ranked.map((setting, k) => `<option value="${k}">${settingLabel(setting, k + 1)}</option>`).join('');
  $('sc-pick-row').hidden = false;
  showPicked();
}

/** Reads the tune field and shows its easiest canons, using worked-out results for an unchanged sample. */
async function run() {
  const { steps, dropped, error } = readTune($('sc-notes').value);
  $('sc-error').textContent = error ?? '';
  if (error) return;
  state.run += 1;
  const sample = SAMPLE_TUNES[Number($('sc-sample').value)];
  const isSample = $('sc-sample').value !== '' && sample.notes === $('sc-notes').value.trim();
  // a sample tune keeps its hymn rhythm; a typed tune has one note per bar
  const lengths = isSample ? beatLengths(sample.rhythm, sample.meter) : steps.map(() => 1);
  state.cantus = downbeatCantus(steps, lengths);
  state.rhythmBars = isSample ? cantusBars(steps, lengths) : null;
  const bars = noteBars(lengths);
  state.dropped = [...new Set(dropped.map((note) => bars[note]))];
  $('sc-dropped').textContent = droppedText(state.dropped);
  if (isSample) {
    showRanked(rankSample(sample, state.cantus));
    return;
  }
  $('sc-cards').replaceChildren();
  $('sc-pick-row').hidden = true;
  const ranked = await rankAll(state.cantus, state.run);
  if (ranked) showRanked(ranked);
}

/** Puts a sample tune (by its index in SAMPLE_TUNES, or '' for none) in the field, names its source, and screens it. */
function useSample(index) {
  $('sc-sample').value = index;
  const tune = SAMPLE_TUNES[Number(index)];
  $('sc-source').innerHTML = index === '' ? '' : sampleSourceHtml(tune);
  if (index !== '') $('sc-notes').value = tune.notes;
  run();
}

/** Fills the sample menu and the list comparing the samples. */
function initSamples() {
  const options = SAMPLE_TUNES.map((tune, k) => `<option value="${k}">${tune.title}</option>`);
  $('sc-sample').innerHTML = `<option value="">Your own tune</option>${options.join('')}`;
  $('sc-samples').innerHTML = samplesHtml();
}

/** Wires every control on the page. */
function wire() {
  $('sc-run').addEventListener('click', run);
  $('sc-notes').addEventListener('change', () => { $('sc-sample').value = ''; $('sc-source').innerHTML = ''; run(); });
  $('sc-sample').addEventListener('change', () => useSample($('sc-sample').value));
  $('sc-pick').addEventListener('change', showPicked);
  $('sc-samples').addEventListener('click', (event) => {
    const button = event.target.closest('[data-sample]');
    if (!button) return;
    useSample(button.dataset.sample);
    $('tune-h').scrollIntoView({ behavior: 'smooth' });
  });
}

initSamples();
wire();
useSample(String(SAMPLE_TUNES.findIndex((tune) => tune.title === 'St. Anne')));
