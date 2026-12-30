// The "Infinite canon" panel on the canon proposta page: pick the interval of
// entrance and the collateral interval, see the shift the counterpoint must
// survive and a link to its Jv chart. All the theory is in
// src/taneyev/infinite-canon.js; this file only builds the panel.
// Intervals are zero-indexed (5th 4, octave 7, 15th 14).

import { infiniteCanonJv, cycleInterval, indexName } from '../src/taneyev/infinite-canon.js';
import { intervalName, simple } from '../src/taneyev/rules.js';
import { sign, entryName, withArticle } from './names.js';
import { slug } from '../taneyev/chart-card.js';

const WIDEST = 14; // up to two octaves either way
const START = { entry: 7, collateral: -7 }; // Hatfield's first example (V, 01:03)

/** <option> tags for every interval from two octaves below to two octaves above. */
function intervalOptions(selected) {
  const options = [];
  for (let i = WIDEST; i >= -WIDEST; i -= 1) {
    const chosen = i === selected ? ' selected' : '';
    options.push(`<option value="${i}"${chosen}>${entryName(i)} (${sign(i)})</option>`);
  }
  return options.join('');
}

/** Where each repeat of the proposta comes back, in words. */
function cycleWords(cycle) {
  if (cycle === 0) return 'Each repeat comes back at pitch.';
  const where = cycle > 0 ? 'higher' : 'lower';
  const size = withArticle(intervalName(Math.abs(cycle)));
  const key = simple(cycle) === 0 ? 'in the same key' : 'so the canon modulates as it goes';
  return `Each repeat comes back ${size} ${where} than the last, ${key}.`;
}

/** HTML for the result of one pair of intervals. */
function renderResult(entry, collateral) {
  const jv = infiniteCanonJv(entry, collateral);
  const chart = `../taneyev/charts.html#${slug(jv)}`;
  return `<p class="formula">J<sub>v</sub> = <b>${sign(jv)}</b>: ${indexName(jv)}.
    <a href="${chart}">Open the J<sub>v</sub> ${sign(jv)} chart</a>.</p>
    <p class="note">Every interval between P and R has to be good as written and again after this shift, because the same pair is heard again, moved by this shift, once P comes back in. ${cycleWords(cycleInterval(entry, collateral))}</p>`;
}

/** Builds the panel's two pickers and redraws the result when either changes. */
export function mountInfiniteIndex(form, output) {
  form.innerHTML = `<label><span>Interval of entrance</span> <select id="inf-entry">${intervalOptions(START.entry)}</select></label>
    <label><span>Collateral interval</span> <select id="inf-collateral">${intervalOptions(START.collateral)}</select></label>`;
  const read = (id) => Number(form.querySelector(id).value);
  const redraw = () => { output.innerHTML = renderResult(read('#inf-entry'), read('#inf-collateral')); };
  form.addEventListener('change', redraw);
  redraw();
}

mountInfiniteIndex(document.getElementById('infinite-pick'), document.getElementById('infinite-result'));
