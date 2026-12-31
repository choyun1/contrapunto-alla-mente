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
import { ORDERS } from '../src/taneyev/canon-voices.js';
import { SAMPLE_TUNES } from './screen-tunes.js';
import { drawSketchCard } from './screen-score.js';
import { samplesHtml, sampleSourceHtml } from './screen-compare.js';

const $ = (id) => document.getElementById(id);

/** How many settings are shown at first, and added by each "more" click. */
const PAGE = 6;

/** Settings worked out per pause, so the page stays responsive while it works. */
const BATCH = 6;

/** The page's state: the tune, which notes lost an accidental, and the ranked settings. */
const state = { cantus: [], dropped: [], ranked: [], shown: 0, run: 0 };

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

/** Draws the next PAGE settings as cards and shows or hides the "more" button. */
function showMore() {
  const next = state.ranked.slice(state.shown, state.shown + PAGE);
  next.forEach((setting, k) => drawSketchCard($('sc-cards'), state.cantus, setting, state.shown + k + 1, state.dropped));
  state.shown += next.length;
  $('sc-more').hidden = state.shown >= state.ranked.length;
}

/** Shows a ranked list from the start. */
function showRanked(ranked) {
  state.ranked = ranked;
  state.shown = 0;
  $('sc-cards').replaceChildren();
  showMore();
}

/** Reads the tune field and shows its easiest canons, using worked-out results for an unchanged sample. */
async function run() {
  const { steps, dropped, error } = readTune($('sc-notes').value);
  $('sc-error').textContent = error ?? '';
  if (error) return;
  state.run += 1;
  state.cantus = steps;
  state.dropped = dropped;
  $('sc-dropped').textContent = droppedText(dropped);
  const sample = SAMPLE_TUNES[Number($('sc-sample').value)];
  if ($('sc-sample').value !== '' && sample.notes === $('sc-notes').value.trim()) {
    showRanked(rankSample(sample, steps));
    return;
  }
  $('sc-cards').replaceChildren();
  $('sc-more').hidden = true;
  const ranked = await rankAll(steps, state.run);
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
  $('sc-more').addEventListener('click', showMore);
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
