// The Screen a tune page: the table comparing the sample hymn tunes, and the
// line naming a sample's source. Display only: each tune is screened by
// src/taneyev/tune-screen.js; the tunes are in screen-tunes.js.
// Intervals are zero-indexed (octave 7, 12th 11).

import { screenTune, clearSettings } from '../src/taneyev/tune-screen.js';
import { parseSpelledPitch } from '../src/common/diatonic.js';
import { setupName } from './over-cantus-table.js';
import { SAMPLE_TUNES } from './screen-tunes.js';

/** The Mutopia Project's address for a file path. */
const mutopiaUrl = (path) => `https://www.mutopiaproject.org/ftp/${path}`;

/** A sentence naming where a sample tune came from and how it was moved. */
export function sampleSourceHtml(tune) {
  return `${tune.title} (${tune.origin}), from the soprano of the Mutopia Project’s <a href="${mutopiaUrl(tune.mutopia)}">LilyPond file</a> (edition: ${tune.edition}), written in ${tune.writtenKey} and moved here so its final is ${/minor/.test(tune.writtenKey) ? 'A' : 'C'}.`;
}

/** One sample tune screened: { index, title, notes, clear, framework, easiest }. */
function screenSample(tune, index) {
  const cantus = tune.notes.split(' ').map((name) => parseSpelledPitch(name).step);
  const settings = screenTune(cantus);
  return {
    index,
    title: tune.title,
    notes: cantus.length,
    total: settings.length,
    clear: clearSettings(settings).length,
    framework: settings.filter((setting) => setting.hasFramework).length,
    easiest: settings[0],
  };
}

/** One row of the comparison table. */
function compareRow(result) {
  return `<tr><td class="setting"><button type="button" class="link" data-sample="${result.index}">${result.title}</button></td>
    <td class="c">${result.notes}</td><td class="c">${result.clear} of ${result.total}</td>
    <td class="c">${result.framework || '—'}</td><td class="setting">${setupName(result.easiest)}</td></tr>`;
}

/** HTML for the comparison table, tunes with the most clear settings first. */
export function compareSamples() {
  const results = SAMPLE_TUNES.map(screenSample).sort((a, b) => b.clear - a.clear || a.notes - b.notes);
  return `<div class="scroll"><table class="spans"><thead><tr><th>Tune</th><th>Notes</th>
    <th>Clear settings</th><th>Framework</th><th>Easiest setting</th></tr></thead>
    <tbody>${results.map(compareRow).join('')}</tbody></table></div>`;
}
