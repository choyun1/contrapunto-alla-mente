// Hexachords for canon at the 5th: which hexachord each voice sings in, and
// how both voices mutate together to modulate.
//
// Strict imitation at the 5th turns the proposta's 7th degree into a chromatic
// note in the risposta, and every fix in P is copied into R again: Hatfield's
// "chromatic runaway". Leaving out the 7th degree leaves a hexachord, six notes
// with one half step in the middle, which moves up a 5th without any change
// [Hatfield 2026, II, 01:21–02:08].
//
// A hexachord is named here by its place on the line of 5ths, counted from the
// key's tonic: −1 subdominant (soft, on F in C), 0 tonic (natural, on C),
// 1 dominant (hard, on G), 2 dominant of the dominant (on D).
// `direction` is +1 for a risposta a 5th above (or a 12th above, or a 4th
// below: the same pitch classes) and −1 for a 5th below.

/** Letters on the line of 5ths, starting from F at place −1. */
const FIFTHS = ['F', 'C', 'G', 'D', 'A', 'E', 'B'];

/** ut re mi fa sol la, as places on the line of 5ths from ut. */
const SYLLABLE_PLACES = [0, 2, 4, -1, 1, 3];

/** The key's own seven notes are places −1 to 5 from the tonic (F to B in C). */
const KEY_SPAN = { lowest: -1, highest: 5 };

/** Spelled name of a place on the line of 5ths: 0 → "C", 6 → "F♯", −2 → "B♭". */
export function noteName(place) {
  const shifted = place + 1; // F, at place −1, becomes 0
  const letter = FIFTHS[((shifted % 7) + 7) % 7];
  const sharps = Math.floor(shifted / 7);
  const accidental = sharps > 0 ? '♯'.repeat(sharps) : '♭'.repeat(-sharps);
  return letter + accidental;
}

/** The six notes of the hexachord at `place`, ut to la, in the key on `tonic` (a place, C = 0). */
export function hexachordNotes(place, tonic = 0) {
  return SYLLABLE_PLACES.map((step) => noteName(tonic + place + step));
}

/** Notes of the hexachord at `place` that lie outside the key: the ficta it brings in. */
export function newNotes(place, tonic = 0) {
  const outside = SYLLABLE_PLACES
    .map((step) => place + step)
    .filter((p) => p < KEY_SPAN.lowest || p > KEY_SPAN.highest);
  return outside.map((p) => noteName(tonic + p));
}

/** Names for the hexachords a canon at the 5th uses [Hatfield 2026, II, 02:08; III, 00:14]. */
export const ROLE = {
  [-1]: 'subdominant',
  0: 'tonic',
  1: 'dominant',
  2: 'dominant of the dominant',
};

/** The risposta's hexachord when the proposta sings in `place`: one 5th further in `direction`. */
export const rispostaPlace = (place, direction) => place + direction;

/**
 * Where the canon starts: at the 5th above, P in the tonic hexachord and R in
 * the dominant; at the 5th below, the roles reversed [Hatfield 2026, II, 02:59].
 * Returns { proposta, risposta } as places.
 */
export function startingPlaces(direction) {
  const proposta = direction > 0 ? 0 : 1;
  return { proposta, risposta: rispostaPlace(proposta, direction) };
}

/**
 * A modulation by mutation: P moves one hexachord up (+1) or down (−1) the
 * circle of 5ths, and R, imitating it, mutates by the same step
 * [Hatfield 2026, III, 00:14–01:59].
 * Returns { from, to } for each voice, as places, with the ficta each new
 * hexachord brings in.
 */
export function mutation(direction, way) {
  const from = startingPlaces(direction);
  const to = { proposta: from.proposta + way, risposta: from.risposta + way };
  return {
    proposta: { from: from.proposta, to: to.proposta, ficta: newNotes(to.proposta) },
    risposta: { from: from.risposta, to: to.risposta, ficta: newNotes(to.risposta) },
  };
}
