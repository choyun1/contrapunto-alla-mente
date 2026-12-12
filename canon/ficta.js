// The Ficta page's two hexachord tables for canon at the 5th: which hexachord
// each voice starts in, and how both voices mutate to modulate. All the theory
// is in src/taneyev/hexachords.js; this file only builds the tables.

import { hexachordNotes, startingPlaces, mutation, ROLE } from '../src/taneyev/hexachords.js';

const DIRECTIONS = [
  { direction: 1, name: '5th above (or 12th above, 4th below)' },
  { direction: -1, name: '5th below (or 12th below, 4th above)' },
];
const WAYS = [
  { way: 1, name: 'Up the circle of 5ths (toward the dominant)' },
  { way: -1, name: 'Down the circle of 5ths (toward the subdominant)' },
];

/** A hexachord as "dominant: G A B C D E". */
const hexName = (place) => `${ROLE[place]}: ${hexachordNotes(place).join(' ')}`;

/** The ficta a voice's new hexachord brings in, or "none". */
const fictaCell = (list) => (list.length ? `<b>${list.join(', ')}</b>` : 'none');

/** HTML rows: where P and R start for each direction. */
function startRows() {
  return DIRECTIONS.map(({ direction, name }) => {
    const start = startingPlaces(direction);
    return `<tr><td>${name}</td><td>${hexName(start.proposta)}</td><td>${hexName(start.risposta)}</td></tr>`;
  }).join('');
}

/** HTML rows: every mutation, for both directions. */
function mutationRows() {
  const rows = [];
  for (const { direction, name } of DIRECTIONS) {
    for (const { way, name: wayName } of WAYS) {
      const m = mutation(direction, way);
      rows.push(`<tr><td>${name}</td><td>${wayName}</td>
        <td>${ROLE[m.proposta.from]} → ${ROLE[m.proposta.to]}</td><td>${fictaCell(m.proposta.ficta)}</td>
        <td>${ROLE[m.risposta.from]} → ${ROLE[m.risposta.to]}</td><td>${fictaCell(m.risposta.ficta)}</td></tr>`);
    }
  }
  return rows.join('');
}

document.getElementById('hex-start').innerHTML = startRows();
document.getElementById('hex-mutation').innerHTML = mutationRows();
