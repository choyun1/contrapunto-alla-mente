// Draws the notebook's sections: scores with their captions, dissonance lists,
// procedures and excerpts. Display only, shared by the Notebook and WIP pages;
// the notes are in examples/*.abc, and the imaginary cantus comes from score.js
// (and from there the rules core).

import { ICF, drawnAbc, withBarNumbers, dissonancesOf, heardAbc, parallelsOf, roleAt, systemFirstBars } from './score.js';
import { snippetAbc } from './snippets.js';
import { FIGURE, GRADE } from '../src/taneyev/florid.js';
import { intervalName } from '../src/taneyev/rules.js';
import { voiceIds } from '../src/notation/abc-read.js';
import { icfDiagram } from './icf-diagram.js';
import { block, drawSmall, showWithAudio } from '../src/notation/playback.js';
import { movesTableHtml } from './moves-table.js';
import { copyKinds, isFifthLike } from '../src/taneyev/canon-copies.js';

/**
 * Readers' names for the short voice ids of the invertible examples, where
 * O is the original line and D the derivative (the same line moved by Jv).
 */
const VOICE_NAMES = { O: 'original', D: 'derivative' };

/** The name a reader sees for voice `id`: 'original' for O, else the id itself. */
const voiceName = (id) => VOICE_NAMES[id] ?? id;

/** The text of one example's abc file. */
async function load(file) {
  const response = await fetch(new URL(`examples/${file}`, import.meta.url));
  if (!response.ok) throw new Error(`Could not load ${file}: ${response.status}`);
  return response.text();
}

/**
 * The quotations a note opens with ('“Cadence.”', or '“A.” and “B.”'), or ''
 * when it opens with the transcriber's own words.
 */
function openingQuotes(note) {
  const match = note.match(/^(“[^”]*”)(\s*(and\s+)?“[^”]*”)*/);
  return match ? match[0] : '';
}

/**
 * The caption under a score as full sentences: where the example comes from,
 * what Cho wrote beside it, then the rest of the note and any reading notes.
 */
function captionOf(example) {
  const quotes = openingQuotes(example.note);
  const rest = example.note.slice(quotes.length).trim();
  const from = quotes
    ? `This example is from <b>${example.source}</b>, where the note beside it reads ${quotes}`
    : `This example is from <b>${example.source}</b>.`;
  const parts = [rest ? `${from} ${rest}` : from];
  if (example.caption) parts.push(`<i>${example.caption}</i>`);
  return parts.join(' ');
}

/**
 * What a dissonance is, in words, with its grade (src/taneyev/dissonance-grade.js):
 * '9–8 suspension', 'passing tone in R', 'mild: appoggiatura in P',
 * 'check: tritone'. An ok grade is not written out.
 */
function kindText(d) {
  if (d.figure === FIGURE.SUSPENSION) return `${d.label} suspension`;
  const what = d.tritone ? d.altered : d.figure;
  const where = d.explainedBy ? ` in ${voiceName(d.explainedBy)}` : '';
  if (d.grade === GRADE.OK) return `${what}${where}`;
  const grade = d.grade === GRADE.MILD ? `${d.grade}:` : `<b>${d.grade}:</b>`;
  return `${grade} ${what}${where}`;
}

/** How many of a list's dissonances have each grade past ok, in words: '2 mild, 1 to check, 2 misses'. */
export function gradeCounts(list) {
  const count = (grade) => list.filter((d) => d.grade === grade).length;
  const missWord = (n) => (n === 1 ? 'miss' : 'misses');
  const parts = [[GRADE.MILD, () => 'mild'], [GRADE.CHECK, () => 'to check'], [GRADE.MISS, missWord]]
    .filter(([grade]) => count(grade) > 0)
    .map(([grade, words]) => `${count(grade)} ${words(count(grade))}`);
  return parts.length ? parts.join(', ') : 'none to check';
}

/** Where a dissonance falls: 'Bar 3, beat 1', or 'beat 2½' for an eighth between beats. */
function whereText(start) {
  const bar = Math.floor(start) + 1;
  const beat = (start - Math.floor(start)) * 4 + 1;
  const whole = Math.floor(beat);
  return `Bar ${bar}, beat ${whole}${beat - whole >= 0.5 ? '½' : ''}`;
}

/**
 * A closed list of the example's dissonances, each with its kind
 * (src/taneyev/florid.js). `ids` and `label` limit it to some voices and
 * say which, e.g. 'R over P'.
 */
function dissonanceList(abc, ids, label) {
  const list = dissonancesOf(abc, ids);
  const items = list.map((d) => `<li>${whereText(d.start)}: ${d.voices.map(voiceName).join(' over ')}, `
    + `${intervalName(d.steps)}, ${kindText(d)}</li>`).join('');
  const which = label ? ` (${label})` : '';
  return `<details class="notation"><summary>Dissonances${which}: ${list.length}; ${gradeCounts(list)}</summary>`
    + `<ul class="dissonances">${items}</ul></details>`;
}

/** An example's anchor on the page: its file name without '.abc', e.g. 'ic15-canon-12th-below-g-minor'. */
export const exampleId = (example) => example.file.replace(/\.abc$/, '');

/**
 * A closed list of the example's parallel unisons, octaves, and 5ths
 * (src/taneyev/parallels.js), limited to some voices like dissonanceList.
 */
function parallelList(abc, ids, label) {
  const list = parallelsOf(abc, ids);
  const items = list.map((p) => `<li>${whereText(p.start)}: ${p.voices.join(' and ')}, ${intervalName(p.steps)}</li>`).join('');
  const which = label ? ` (${label})` : '';
  return `<details class="notation"><summary>Parallel unisons, octaves, and 5ths${which}: ${list.length}</summary>`
    + `<ul class="dissonances">${items}</ul></details>`;
}

/** The checks under a score: dissonances, then parallels, for the voices `ids` (all when not given). */
const checksHtml = (abc, ids, label) => dissonanceList(abc, ids, label) + parallelList(abc, ids, label);

/** In-key copies grouped by bar and note: "Bar 2: B → F (twice)". */
function inKeyItems(inKey) {
  const counts = new Map();
  for (const copy of inKey) {
    const text = `Bar ${copy.bar}: ${copy.from} → ${copy.to}`;
    counts.set(text, (counts.get(text) ?? 0) + 1);
  }
  return [...counts].map(([text, n]) => `<li>${text}${n > 1 ? ` (${n} times)` : ''}</li>`).join('');
}

/**
 * For a canon at the 5th or 12th: how many of R's copies are exact and which
 * are in key (src/taneyev/canon-copies.js). Nothing for other canons.
 */
function copiesHtml(abc, example) {
  if (!example.canon || !isFifthLike(example.canon.entry)) return '';
  const { exact, inKey } = copyKinds(abc, example.canon);
  const why = '<p class="note">An exact copy keeps the half steps; an in-key copy stays in the key signature. '
    + 'Both are legitimate (<a href="../canon/ficta.html#copy-h">Ficta</a>). Strict imitation, as Hatfield teaches it, '
    + 'copies every note exactly and keeps the note that would need ficta out of P.</p>';
  if (!inKey.length) {
    return `<details class="notation"><summary>R’s copies: all ${exact} exact (strict)</summary>${why}</details>`;
  }
  return `<details class="notation"><summary>R’s copies: ${exact} exact, ${inKey.length} in key</summary>`
    + `<ul class="dissonances">${inKeyItems(inKey)}</ul>${why}</details>`;
}

/**
 * Renames the staves of each system from where the voices trade names
 * (`roles`): a system that starts at or after the change shows the new names.
 */
function relabelSystems(wrap, tune, drawn, example) {
  if (!example.roles) return;
  const barsPerLine = tune.lines.map((line) => line.staff?.[0].voices[0].filter((el) => el.el_type === 'bar').length ?? 0);
  const ids = voiceIds(drawn);
  systemFirstBars(barsPerLine).forEach((first, line) => {
    ids.forEach((id, voice) => {
      const label = wrap.querySelector(`.abcjs-voice-name.abcjs-l${line}.abcjs-v${voice}`);
      if (label) label.textContent = roleAt(example, id, first);
    });
  });
}

/** An example's own playback settings, if any: its tempo, breaths and ritardando. */
function playbackOf(example) {
  return { tempo: example.tempo, breaths: example.breaths, ritardando: example.ritardando };
}

/** Draws one example into `parent`, gray imaginary cantus and all. */
async function drawExample(parent, example) {
  const wrap = block(parent, example.title, captionOf(example));
  wrap.id = exampleId(example);
  const abc = await load(example.file);
  if (example.alternatives) {
    // two settings of the middle voice: each pair is checked, and heard, on its own
    const { upper, shared, lower } = example.alternatives;
    wrap.insertAdjacentHTML('beforeend', checksHtml(abc, [upper, shared], `${voiceName(upper)} over ${voiceName(shared)}`)
      + checksHtml(abc, [shared, lower], `${voiceName(shared)} over ${voiceName(lower)}`));
    showWithAudio(wrap, withBarNumbers(drawnAbc(abc, example)), heardAbc(abc, example), playbackOf(example));
    return;
  }
  wrap.insertAdjacentHTML('beforeend', checksHtml(abc) + copiesHtml(abc, example));
  // numbered here, not in drawnAbc, so the excerpts in a procedure keep no numbers of their own
  const drawn = withBarNumbers(drawnAbc(abc, example));
  if (!example.icf) {
    relabelSystems(wrap, showWithAudio(wrap, drawn, abc, playbackOf(example)), drawn, example);
    return;
  }
  showWithAudio(wrap, drawn, abc, { ...playbackOf(example), silentVoice: voiceIds(drawn).length - 1 });
}

/** Draws one procedure step's excerpt into `item`: a few bars of its example, with the named bars colored. */
async function drawSnippet(item, section, snippet) {
  const example = section.examples.find((e) => e.file === snippet.file);
  const { abc, colors } = snippetAbc(drawnAbc(await load(snippet.file), example), snippet);
  const box = document.createElement('div');
  box.className = 'snippet';
  item.append(box);
  const bars = snippet.bars[1] - snippet.bars[0] + 1;
  drawSmall(box, abc, Math.max(460, 120 + 170 * bars));
  const imaginary = (snippet.voices ?? voiceIds(abc)).indexOf(ICF.id);
  if (imaginary >= 0) box.querySelectorAll(`.abcjs-v${imaginary}`).forEach((el) => el.classList.add('silent-voice'));
  for (const { voice, bar, color } of colors) {
    box.querySelectorAll(`.abcjs-note.abcjs-v${voice}.abcjs-mm${bar}`).forEach((el) => el.classList.add(`snip-${color}`));
  }
}

/** Draws a section's procedure as a numbered list, each step with its excerpt, then the ICF diagram if asked for. */
async function drawProcedure(header, section) {
  if (section.procedure.length === 0) return;
  header.insertAdjacentHTML('beforeend', '<h3>Procedure</h3>');
  const list = document.createElement('ol');
  list.className = 'procedure';
  header.append(list);
  for (const { text, snippet, moves } of section.procedure) {
    const item = document.createElement('li');
    item.innerHTML = text + (moves ? movesTableHtml(moves) : '');
    list.append(item);
    if (snippet) await drawSnippet(item, section, snippet);
  }
  if (section.diagram === 'icf') header.insertAdjacentHTML('beforeend', icfDiagram());
}

/** Draws one section: its heading, its introduction, its procedure and its examples in order. */
export async function drawSection(main, section) {
  const card = document.createElement('section');
  card.className = 'chart';
  card.id = section.id;
  card.innerHTML = `<header><h2>${section.title}</h2><p class="note">${section.intro}</p></header>`;
  const examples = document.createElement('div');
  examples.className = 'examples';
  card.append(examples);
  main.append(card);
  await drawProcedure(card.querySelector('header'), section);
  for (const example of section.examples) await drawExample(examples, example);
}
