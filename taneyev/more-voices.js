// The "Canon in more voices" page: read a row of imitation intervals and show
// the shift conditions on every pair of voices. All the theory is in
// src/taneyev/canon-rows.js; this file only builds the page.
// Intervals are zero-indexed and signed (5th above 4, octave below −7).

import { canonConditions, cycleTotal } from '../src/taneyev/canon-rows.js';
import { indexName } from '../src/taneyev/infinite-canon.js';
import { intervalName } from '../src/taneyev/rules.js';
import { sign, slug } from './chart-card.js';
import { withArticle } from '../canon/names.js';

/** The row typed in the box, or null if any entry isn't a whole number. */
function readRow(text) {
  const parts = text.replace(/−/g, '-').split(/[\s,]+/).filter(Boolean);
  const row = parts.map(Number);
  return row.every(Number.isInteger) ? row : null;
}

/** "a 5th above" style words for a signed interval. */
function intervalWords(i) {
  if (i === 0) return 'unison';
  return `${intervalName(Math.abs(i))} ${i > 0 ? 'above' : 'below'}`;
}

/** A Jv as a link to its chart. */
const jvLink = (jv) => `<a href="charts.html#${slug(jv)}">${sign(jv)}</a>`;

/** HTML table rows for one original combination and its derivatives. */
function pairRows(pair) {
  if (!pair.derivatives.length) {
    return `<tr class="rule"><th>${pair.pair}</th><td>${intervalWords(pair.entry)}</td><td colspan="4">no derivatives</td></tr>`;
  }
  return pair.derivatives.map((d, k) => {
    const lead = k === 0
      ? `<th rowspan="${pair.derivatives.length}">${pair.pair}</th><td rowspan="${pair.derivatives.length}">${intervalWords(pair.entry)}</td>`
      : '';
    return `<tr${k === 0 ? ' class="rule"' : ''}>${lead}<td>${d.pair}</td><td>${sign(d.deltaH)}</td><td>${jvLink(d.jv)}</td><td>${indexName(d.jv)}</td></tr>`;
  }).join('');
}

/** A sentence on how far each round of an infinite canon moves. */
function cycleNote(row) {
  const total = cycleTotal(row);
  if (total === 0) return 'Each round of the canon comes back at pitch.';
  return `Each round of the canon lands ${withArticle(intervalWords(total))} where it started (sum of the row: ${sign(total)}).`;
}

/** HTML for the whole result, or a message when the row can't be read. */
function render(text, cyclic) {
  const row = readRow(text);
  const least = cyclic ? 2 : 1;
  if (!row || row.length < least) return '<p class="no">Type whole numbers, such as 4 −7 4.</p>';
  const pairs = canonConditions(row, { cyclic });
  const voices = cyclic ? row.length : row.length + 1;
  const table = `<div class="scroll"><table class="spans"><thead><tr><th>Original pair</th><th>Imitation</th>
    <th>Derivative pair</th><th>ΔH</th><th>J<sub>v</sub> chart</th><th>Shift</th></tr></thead>
    <tbody>${pairs.map(pairRows).join('')}</tbody></table></div>`;
  const after = cyclic ? `<p class="note">${voices} voices. ${cycleNote(row)} A prime marks a voice on its next time round.</p>` : `<p class="note">${voices} voices, finite.</p>`;
  return table + after;
}

const form = document.getElementById('row-pick');
const output = document.getElementById('rows');
/** Reads the row from the form and redraws the table of pairs under it. */
const redraw = () => {
  const cyclic = document.getElementById('kind').value === 'infinite';
  output.innerHTML = render(document.getElementById('row').value, cyclic);
};
form.addEventListener('submit', (event) => { event.preventDefault(); redraw(); });
form.addEventListener('change', redraw);
for (const button of document.querySelectorAll('[data-row]')) {
  button.addEventListener('click', () => {
    document.getElementById('row').value = button.dataset.row;
    document.getElementById('kind').value = button.dataset.kind;
    redraw();
  });
}
redraw();
