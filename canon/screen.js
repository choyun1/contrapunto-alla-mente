// Runs the Screen a tune page (screen.html): reads the tune, screens every
// setting with src/taneyev/tune-screen.js, and lists them easiest first. Each
// row links to the Write a canon page with that setting filled in. Display
// only; the ranking and its reasons are in tune-screen.js.
// Intervals are zero-indexed (unison 0, 5th 4, octave 7, 12th 11).

import { screenTune } from '../src/taneyev/tune-screen.js';
import { parseSpelledPitch, pitchName } from '../src/common/diatonic.js';
import { ORDERS, setupFor } from '../src/taneyev/canon-voices.js';
import { setupName } from './over-cantus-table.js';
import { sign } from './names.js';
import { drawSettingScore } from './screen-score.js';
import { SAMPLE_TUNES } from './screen-tunes.js';
import { compareSamples, sampleSourceHtml } from './screen-compare.js';

const $ = (id) => document.getElementById(id);

/** How many settings are listed before the rest are folded away. */
const SHOWN = 20;

/** The tune being screened, as steps, for drawing a setting's score. */
let current = [];

/** Reads the tune. Returns { steps, dropped } (zero-based bars that lost a sharp or flat) or { error }. */
function readTune(text) {
  const names = text.split(/[\s,]+/).filter(Boolean);
  const notes = names.map(parseSpelledPitch);
  const bad = names.filter((_, k) => notes[k] === null);
  if (bad.length) return { error: `Can’t read: ${bad.join(', ')}. Use names like D4, F#4, or Bb3.` };
  if (notes.length < 2) return { error: 'Type at least two notes.' };
  const dropped = notes.flatMap((note, bar) => (note.accidental === 0 ? [] : [bar]));
  return { steps: notes.map((note) => note.step), dropped };
}

/** The sentence naming the bars whose accidental was dropped, or ''. */
function droppedText(names, dropped) {
  if (!dropped.length) return '';
  const list = dropped.map((bar) => `bar ${bar + 1} (${names[bar]})`).join(', ');
  return `The screen uses the diatonic note in ${list}, since sharps and flats are not yet part of the rules core.`;
}

/** Bar numbers from 1, as a short list, or '—' when there are none. */
const barList = (bars) => (bars.length ? bars.map((bar) => bar + 1).join(', ') : '—');

/** The J<sub>v</sub> of each bar, dissonant ones in red and dropped-accidental bars marked °. */
function jvCell(setting, dropped) {
  const cells = setting.jv.map((jv, bar) => {
    const mark = dropped.includes(bar) ? '°' : '';
    if (jv === null) return `–${mark}`;
    const text = `${sign(jv)}${mark}`;
    return setting.dissonantBars.includes(bar) ? `<span class="no">${text}</span>` : text;
  });
  return `<td class="jv">${cells.join(' ')}</td>`;
}

/** The Write a canon page's address with this tune and setting filled in. */
function writeLink(cantus, setting) {
  const query = new URLSearchParams({
    cf: cantus.map(pitchName).join(' '),
    order: String(ORDERS.findIndex((order) => order.join(' ') === setting.order.join(' '))),
    size: String(setting.size),
    delay: String(setting.delay),
  });
  return `over-cantus.html?${query}`;
}

/** The index of a setting's voice order in ORDERS, as the score button carries it. */
const orderIndex = (setting) => ORDERS.findIndex((order) => order.join(' ') === setting.order.join(' '));

/** One table row for a setting, followed by a hidden row that holds its score once opened. */
function settingRow(setting, rank, cantus, dropped) {
  const framework = setting.hasFramework ? '<span class="yes">yes</span>' : '—';
  const data = `data-order="${orderIndex(setting)}" data-size="${setting.size}" data-delay="${setting.delay}"`;
  return `<tr><td class="c">${rank}</td><td class="setting"><a href="${writeLink(cantus, setting)}">${setupName(setting)}</a></td>
    <td class="c">${barList(setting.emptyBars)}</td><td class="c">${barList(setting.parallelBars)}</td>
    <td class="c">${setting.dissonantBars.length}</td><td class="c">${framework}</td>${jvCell(setting, dropped)}
    <td><button type="button" class="score-toggle" ${data} aria-expanded="false">Score</button></td></tr>
    <tr class="score-row" hidden><td colspan="8"><div class="setting-score"></div></td></tr>`;
}

/** Opens or closes the score under a setting's row, drawing it the first time. */
function toggleScore(button) {
  const scoreRow = button.closest('tr').nextElementSibling;
  const opening = scoreRow.hidden;
  scoreRow.hidden = !opening;
  button.setAttribute('aria-expanded', String(opening));
  const box = scoreRow.querySelector('.setting-score');
  if (!opening || box.childElementCount) return;
  const { order, size, delay } = button.dataset;
  drawSettingScore(box, setupFor({ cantus: current, order: ORDERS[Number(order)], size: Number(size), delay: Number(delay) }));
}

/** A table of settings, numbered from `first`. */
function settingsTable(settings, first, cantus, dropped) {
  const rows = settings.map((setting, k) => settingRow(setting, first + k, cantus, dropped));
  return `<div class="scroll"><table class="spans"><thead><tr><th>Rank</th><th>Setting</th>
    <th>No-note bars</th><th>Parallel guides</th><th>Dissonant guides</th>
    <th>Framework</th><th>J<sub>v</sub> by bar</th><th></th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}

/** The results: a count, the first SHOWN settings, and the rest folded. */
function resultsHtml(settings, cantus, dropped) {
  const withFramework = settings.filter((setting) => setting.hasFramework).length;
  const count = `<p class="note">Of ${settings.length} settings, ${withFramework} have a whole-note framework.</p>`;
  const first = settingsTable(settings.slice(0, SHOWN), 1, cantus, dropped);
  const rest = settings.length > SHOWN
    ? `<details><summary>The other ${settings.length - SHOWN} settings</summary>${settingsTable(settings.slice(SHOWN), SHOWN + 1, cantus, dropped)}</details>`
    : '';
  return count + first + rest;
}

/** Reads the tune field and redraws the results, or shows what could not be read. */
function run() {
  const text = $('sc-notes').value;
  const { steps, dropped, error } = readTune(text);
  $('sc-error').textContent = error ?? '';
  if (error) return;
  const names = text.split(/[\s,]+/).filter(Boolean);
  $('sc-dropped').textContent = droppedText(names, dropped);
  current = steps;
  $('sc-results').innerHTML = resultsHtml(screenTune(steps), steps, dropped);
}

/** Puts a sample tune (by its index in SAMPLE_TUNES, or '' for none) in the field, names its source, and screens it. */
function useSample(index) {
  $('sc-sample').value = index;
  const tune = SAMPLE_TUNES[Number(index)];
  $('sc-source').innerHTML = index === '' ? '' : sampleSourceHtml(tune);
  if (index !== '') $('sc-notes').value = tune.notes;
  run();
}

/** Fills the sample menu: Fux's cantus first, then the hymn tunes by title. */
function initSamples() {
  const options = SAMPLE_TUNES.map((tune, k) => `<option value="${k}">${tune.title}</option>`);
  $('sc-sample').innerHTML = `<option value="">Fux’s Dorian cantus, or your own tune</option>${options.join('')}`;
}

/** Wires every control on the page. */
function wire() {
  $('sc-run').addEventListener('click', run);
  $('sc-notes').addEventListener('change', () => { $('sc-sample').value = ''; $('sc-source').innerHTML = ''; run(); });
  $('sc-sample').addEventListener('change', () => useSample($('sc-sample').value));
  $('sc-results').addEventListener('click', (event) => {
    if (event.target.matches('.score-toggle')) toggleScore(event.target);
  });
  $('sc-compare').addEventListener('click', () => { $('sc-comparison').innerHTML = compareSamples(); });
  $('sc-comparison').addEventListener('click', (event) => {
    const button = event.target.closest('[data-sample]');
    if (!button) return;
    useSample(button.dataset.sample);
    $('tune-h').scrollIntoView({ behavior: 'smooth' });
  });
}

initSamples();
wire();
run();
