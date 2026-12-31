// The Screen a tune page: the list comparing the sample hymn tunes, and the
// line naming a sample's source. Display only: each tune's best settings were
// worked out ahead with src/taneyev/tune-screen.js and stored in
// screen-tunes.js.
// Intervals are zero-indexed (octave 7, 12th 11).

import { ORDERS } from '../src/taneyev/canon-voices.js';
import { setupName } from './over-cantus-table.js';
import { SAMPLE_TUNES } from './screen-tunes.js';

/** The Mutopia Project's address for a file path. */
const mutopiaUrl = (path) => `https://www.mutopiaproject.org/ftp/${path}`;

/** A sentence naming where a sample tune came from and how it was moved. */
export function sampleSourceHtml(tune) {
  return `${tune.title} (${tune.origin}), from the soprano of the Mutopia Project’s <a href="${mutopiaUrl(tune.mutopia)}">LilyPond file</a> (edition: ${tune.edition}), written in ${tune.writtenKey} and moved here so its final is ${/minor/.test(tune.writtenKey) ? 'A' : 'C'}.`;
}

/** How a tune's best sketch did, in words. */
function bestInWords(tune) {
  const [order, size, delay, broken] = tune.best[0];
  const setting = setupName({ order: ORDERS[order], size, delay });
  const notes = tune.notes.split(' ').length;
  if (broken === 0) return `has a whole-note framework (${setting}), over ${notes} notes`;
  return `has a best sketch that breaks ${broken} of ${notes} bars (${setting})`;
}

/** HTML list of the sample tunes, those whose best sketch breaks the fewest bars first. */
export function samplesHtml() {
  const order = SAMPLE_TUNES.map((tune, index) => ({ tune, index }))
    .sort((a, b) => a.tune.best[0][3] - b.tune.best[0][3] || a.tune.title.localeCompare(b.tune.title));
  const items = order.map(({ tune, index }) => `<li><button type="button" class="link" data-sample="${index}">${tune.title}</button> ${bestInWords(tune)}.</li>`);
  return `<ul class="samples">${items.join('')}</ul>`;
}
