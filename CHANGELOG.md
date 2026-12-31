# Changelog

Changes to what the site shows or plays, newest first. Code-only changes that
leave every page the same are not listed. See AGENTS.md.

## 2026-12-31 (tune screening)

- **New page, Screen a tune** (`canon/screen.html`, a new tab beside Write a
  canon under Canon over a CF): it takes one tune, tries every voice order,
  interval of entrance up to a 15th, and delay of 1 to 3 bars, writes
  the nearest whole-note sketch for each (`nearestSketch`), and lists them
  easiest first in a menu that shows one playable score at a time, with the
  bars a sketch breaks in red, a link to rework it on Write a canon, and a
  fold that draws the notes each bar allows as stacked chords. Each score is
  moved to the key and octave with the fewest ledger lines for a flute, a
  violin, and a cello (`src/notation/register.js`), each staff keeping one
  clef throughout (treble, treble, and bass from the top), and plays in that trio
  from the top staff down, with the CF a dynamic level louder (mf against
  mp). P and R each enter after a half rest with a half note, so the CF
  stands apart; later notes keep their downbeats. The sketch search prefers P
  within a 6th of the CF. A sample tune's CF keeps its hymn rhythm, one hymn
  beat to a canon bar (`src/common/hymn-rhythm.js`), while P and R stay in
  whole notes; the rules are checked against the CF note on each downbeat.
  Every sketch ends on a root-position chord with a third
  (`src/taneyev/cadence.js`), with R's last note leaving the canon when the
  copied note can't make one. A menu offers 20
  sample hymn tunes read from Mutopia Project LilyPond files, with their best
  settings worked out ahead, and a list compares them. A typed tune is worked
  out in the page with a progress line (several seconds). Typed sharps and
  flats are dropped and their bars named. The introduction's sources add
  [Mutopia].
- **Write a canon reads a setting from its address** (`?cf=…&order=…&size=…&delay=…&p=…`),
  so the screen's links open it filled in, with the sketch as the proposta. Without those, the page is as before.
- **Home page and README** list the new tab.

## 2026-12-31 (plans move to issues)

- **The home page's Planned list is now one link** (home page, the Planned
  section, renamed Planned additions). The seven planned items it listed are
  open GitHub issues labeled enhancement (#87 to #94), and the section now
  links to that list instead of repeating it, so the plans are kept in one
  place. The README's Roadmap is replaced by the same link.

## 2026-12-31 (bug hunt)

- **Handshapes keyboards light the allowed notes again** (Canon handshapes
  page: the keyboard in section 1 and the three in section 2). PR #71 changed
  the on-screen keyboard to name keys by semitones, and this page still passed
  diatonic steps, so since then no key was lit and no R or P letter was drawn,
  although the legend promises both. They are back as they were before PR #71.
- **Handshapes page fits a phone** (section 2): the row holding each keyboard
  and its chords was 18 pixels wider than a 390-pixel screen, so the whole
  page scrolled sideways. The keyboard now scrolls inside its own box instead.
- **"an 11th", not "a 11th"** (Continue the proposta drill): a leap past the
  octave was written "P leaps a 11th". The site now has one rule for "a" or
  "an" in `src/taneyev/rules.js`, used by the drill, the Jv chart titles, and
  the canon pages, in place of three copies that disagreed (only the charts
  had "an 18th"). No other text changes.
- **"2 misses", not "2 miss"** (one summary today: "CF over derivative"
  under "Invertible counterpoint at the 12th, crossed out", IC p. 29, on the
  WIP page).

## 2026-12-30 (graded dissonances)

- **Dissonances graded ok, mild, check, or miss** (the dissonance lists under
  all 22 Notebook and all 5 WIP examples, and the Continue the proposta
  drill): each dissonance is now graded by the figure that explains it and by
  where it falls in the bar, from one table in
  `src/taneyev/dissonance-grade.js`, in place of allowed or "check". The note
  a passing or neighbor tone is heard against may now have arrived by leap,
  which undoes PR #71's rule for two notes struck together. A dissonance an
  eighth long on a beat counts one grade milder. Of the 142 "check" marks the
  pages listed (counting each pair of staves as listed), 23 are now ok (21 of
  them drop off the lists, being on weak beats), 41 are mild, 70 stay check
  (37 of them augmented or diminished intervals, unchanged), and 8 are miss. Of the 24 marks in items
  2–14 of the review sheet, 13 are ok, 6 mild, and 5 check. No dissonance
  that was ok before is graded worse. Each list's summary now counts mild,
  check, and miss, and each entry names its figure and voice ("mild:
  appoggiatura in R"). The Notebook opening has a new paragraph on the grades,
  and the WIP opening points to it. In the drill, a mild dissonance is shown
  in gray and is not a mistake; a dissonance graded check on beat 1 or 3 is
  now a check instead of a miss. Two drill cases are stricter than before: a
  passing tone on beat 1 against a held note is a check (Fux allows only a
  suspension there), and two voices passing together on beat 3 are mild.
  Tied notes are read as one held note, so a
  tie into a dissonance is no longer treated as a note repeated on the beat.
  A held note is graded as the dissonance only when it is syncopated (tied
  over, or struck on a weaker beat); otherwise the other voice's note is.

## 2026-12-30 (later)

- **Bar numbers on the Notebook and WIP scores** (all 22 Notebook examples
  and all 5 WIP examples): each full score now shows a bar number over every
  bar of its top staff, counted from 1 as the dissonance and parallel lists
  count them. Bar 1 is left unnumbered, as abcjs does. The small excerpts in
  the procedures, notes, checks, and playback are unchanged.

## 2026-12-30 (night)

- **Terms, numbering, plans, and sources** (items 48–59 of the review page):
  wording only, with no notes, checks, or playback changed. A short definition
  now appears at the first use of proposta, risposta, Jv, CF, ICF, or ΔH on
  Handshapes, Imaginary voices, the charts, Three-voice shifts, Ficta, Bathe's
  table, and the Move chords, Lead, and Continue drills. The Notebook and WIP
  check labels say "original" and "derivative" instead of O and D. The WIP
  and Lead pages say that intervals are zero-indexed. The Notebook's canon at
  the 5th below in F with ficta and the WIP Reworks intro now point to issue
  #94 rather than naming the plan. Ficta: the English-cadence paragraph cites
  [Chan 2021] for Morley's "naught and stale" in place of Wikipedia, drops the
  unsourced dating and composer list, and cites the notebook page as
  [IC p. 17]. The WIP opening is now full sentences.

## 2026-12-30 (evening)

- **Site text, plain-text and Oxford-comma rules** (items 1–47 of the
  plain-text review page): wording only, on all 18 pages and the README; no
  notes, checks, or playback changed. Headings that were catchy phrases or
  "X: Y" pairs now say what the section covers (home, models, three-voice,
  canon proposta, handshapes, canon over a CF, ficta, and two drills).
  Fragments, "Top: … Bottom: …" captions, and colon tails are now full
  sentences, including the home page's link lines and Planned list (which the
  README Roadmap matches), the chart notes for each shift, the handshape
  captions, the Bathe wheel key and cell lines, the ficta checklist, and the
  drills' background lines. Every Notebook and WIP caption now opens with a
  sentence, "This example is from IC p. N, where the note beside it reads
  …", in place of the bare page reference. The home Drills section drops its
  four "In progress" badges, since its opening says it once. Lists of three
  or more take the Oxford comma, including the "Parallel unisons, octaves, and
  5ths" counter under every example. On the Intro page, only the opening
  sentence, the glossary lead-in, and four commas changed.

## 2026-12-30 (later)

From six pull requests merged the same afternoon (#71, #81–#85).

- **Canon proposta, infinite canon index (PR #81):** a new panel with two pickers (interval of entrance, collateral interval) that gives the Jv the counterpoint must survive, with a link to its chart.
- **Canon in more voices (PR #83):** a new page, `taneyev/more-voices.html`, as a tab beside Three-voice shifts, with an "Also" link on the home page: the Jv of every pair of voices from a canon's row of imitation intervals.
- **Ficta, canon at the 5th (PR #82):** a new section on hexachords and mutation: the starting hexachords of P and R, and a table of the four mutations with the ficta each brings.
- **Imaginary voices (PR #84):** a new prose page, `canon/imaginary-voices.html`, as a third tab under Canon proposta, with an "Also" link on the home page.
- **Notebook and WIP, R's copies (PR #85):** each canon at the 4th, 5th, or 12th gets a closed list of which notes R copies exactly and which in key. The infinite canons' intro and step 3 are reworded in Hatfield's terms (a returning subject, a second-order canon); no notes changed.
- **Drills, Continue the proposta (PR #71):** a new drill page, `drills/continue.html`, and its tab in the drills tray and line on the home page (and out of Planned). Same PR, across all drills: black keys are playable, and Move chords, Lead, and Follow get a key signature setting. Canon pages color every consonance green with perfect ones bold, as on the charts; the hand shape is no longer drawn on the keys. Notebook: a dissonance struck by both voices now needs both to move by step, which adds or changes to "check" 24 dissonances in 10 Notebook and 3 WIP examples; altered intervals are named exactly (tritone only for the augmented 4th and diminished 5th), which renames one dissonance. Counted by comparing every dissonance list on the Notebook and WIP pages just before and after PR #71.

## 2026-12-30

- **Site text** (working-rules audit): every page footer says the site was
  built with Claude (Anthropic). The home Planned list and README Roadmap now
  hold the same eight items, each linking to its GitHub issue (#87–#94) or
  PR; Work in progress is no longer listed as planned, since the WIP page
  exists. The Notebook and charts leads no longer name plans. Sources on the
  charts, models, three-voice, canon proposta, canon over a CF, and Bathe pages
  use [shorthands] from the introduction's list; the −11 chart is cited by
  video time instead of a frame number. Wording changed in the home, intro,
  Follow the leader, canon over a CF, and Bathe leads, and J<sub>v</sub> is
  defined on the three-voice page.
- No change to any chart, example, check, or playback: the code changes in
  the same PR are tested to give the same results.
