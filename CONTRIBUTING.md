# Contributing to Contrapunto alla mente

This file is for anyone who wants to run the site locally or change its code. [AGENTS.md](AGENTS.md) holds the rules for code organization, style, tests, and writing, which apply to people and coding agents alike.

## Running the site and the tests

```sh
npm test        # run the rules tests (Node 22, no dependencies)
npm run serve   # serve the site at http://localhost:8000
```

There is no build step. The pages are plain ES modules that run as they are in the browser and in Node. Live notation uses abcjs, and LilyPond is used only for the fixed examples, because it can't run in a browser. Each push to `main` runs the tests and publishes the site to GitHub Pages.

## Where the code lives

| Path | What it holds |
| --- | --- |
| `src/taneyev/rules.js` | The rules core for Taneyev's vertical-shifting counterpoint. Every page and checker uses it. |
| `src/taneyev/shifts.js` | Which shifts J<sub>v</sub> the site offers (−21 to +21), which are common (0, −7, −9, −11), the ones Taneyev works through, and their chart titles. |
| `src/ui/jv-picker.js` | The J<sub>v</sub> dropdown shared by the charts and canon pages, with ★ on the common shifts and ☆ on the others Taneyev works through. |
| `src/taneyev/three-voices.js` | Splits an outer shift between the two inner pairs of a three-voice texture. |
| `src/taneyev/infinite-canon.js` | The J<sub>v</sub> that the counterpoint of an infinite two-voice canon must survive, worked out from the interval of entrance and the collateral interval [Hatfield 2026, V]. |
| `src/taneyev/canon-rows.js` | The J<sub>v</sub> conditions on every pair of voices in a canon of three or more voices, worked out from the row of imitation intervals [Hatfield 2026, VIII–IX]. |
| `src/taneyev/three-voice-examples.js` | Finds a four-bar, note-against-note example in three voices that stays correct under a split, for the three-voice page to draw and play. |
| `src/taneyev/self-questions.js` | The "Ask yourself" line on each chart: which consonances a shift turns dissonant or perfect, as a question (at the 12th: what if every 6th were a dissonance?). |
| `src/taneyev/canon.js` | The canon rules: which proposta intervals stay consonant at an interval of entrance, and the proposta checker. |
| `src/taneyev/imaginary-cantus.js` | For a canon over a cantus firmus, the imaginary cantus, its guide intervals (the J<sub>v</sub> of each bar) and the proposta notes each bar allows. |
| `src/taneyev/canon-hands.js` | The canon moves as a hand shape and a stacked chord: why there are always four note names (five at the unison), and which canons share them. |
| `src/taneyev/canon-walk.js` | Random first-species canons at any interval and delay, for the Follow the leader drill. |
| `src/taneyev/canon-voices.js` | Where the cantus, proposta, and risposta sit (the six orders), and the setup that follows from an order, interval size, and delay. |
| `src/taneyev/canon-check.js` | Checks a canon over a cantus bar by bar and says what is wrong in words. |
| `src/taneyev/canon-over-cantus.js` | Finds a whole-note canon framework over a cantus by the imaginary-cantus method, lists the setups that have one, and writes the nearest sketch (fewest broken bars) for any setup. |
| `src/taneyev/cadence.js` | The final chord of a sketch: root position with a third, with R's last note free if need be. |
| `src/taneyev/tune-screen.js` | Screens every setting of a canon over one tune and ranks them by how many bars the nearest whole-note sketch breaks, with bars with no note left, parallel dissonant guides, and dissonant guides as tie-breaks. |
| `src/taneyev/florid.js` | Finds every dissonance between two voices of florid counterpoint, spots suspensions (9–8, 7–6, 4–3 ...), and has the rest graded. The notebook lists them under each example. |
| `src/taneyev/dissonance-grade.js` | Grades a dissonance ok, mild, check, or miss from the figure that explains it (passing, neighbor, appoggiatura, ...) and where it falls in the bar, from one small table. |
| `src/taneyev/voice-notes.js` | Reads one florid voice: the note sounding at a time, and where a tied note was struck and goes next. |
| `src/taneyev/parallels.js` | Finds parallel unisons, octaves, and 5ths (simple or compound) between florid voices, from one attack to the next while both voices move, as in Fux. The notebook lists them under each example. |
| `src/taneyev/examples.js` | Builds the generated examples (interval strips, parallel chains) from the rules core. |
| `src/taneyev/motion.js` | Motion between two dyads (similar, contrary, oblique) and which moves survive a shift (Fux; §101). |
| `src/taneyev/first-species.js` | Finds a four-bar first-species phrase for a shift that is correct both before and after it. |
| `src/taneyev/dissonance.js` | Dissonance under a vertical shift: which suspensions and passing tones stay correct in both versions. |
| `src/taneyev/symmetry.js` | The shifts as symmetries of a heptagon (the group D7), for the 3D models and the Cayley graph. |
| `src/taneyev/three-voice-chords.js`, `three-voice-species.js`, `three-voice-pick.js` | Three-voice chords and how they move, the mixed-species search, and which example the three-voice page shows for a split. |
| `src/taneyev/canon-examples.js` | Generated first-species canons, one per interval of entrance, for the canon proposta page. |
| `src/taneyev/canon-spans.js` | Where a Notebook canon is strict or free, and the imaginary cantus under it. |
| `src/taneyev/bathe.js` | Bathe's canon table [Bathe c. 1596], with his places and courses, each cell, and how it maps onto Taneyev's shifts. |
| `src/notation/note-entry.js`, `src/notation/staff-click.js` | MuseScore-style note entry, with which key does what, the nearest octave for a typed letter, and where on a drawn staff a click landed. |
| `src/input/`, `src/audio/tone.js`, `src/drills/` | The drills' input and timing, with no music theory: notes from computer keys, clicks, and MIDI (`key-map.js`, `listen.js`), short Web Audio tones, a run beat by beat (`run.js`), and a deck that favors what you miss (`deck.js`). |
| `src/notation/playback.js`, `sustain.js`, `fade-out.js`, `final-chord.js`, `breaths.js`, `ritardando.js`, `clefs.js` | Drawing and playing examples with abcjs, and the playback shaping: long notes looped, the ending faded, a shared final chord, breaths, and ritardandos, and clefs that avoid ledger lines. |
| `src/ui/page-contents.js`, `src/ui/sub-nav.js` | The "On this page" contents panel and the notch on a section's tab tray. |
| `scripts/`, `data/` | Scripts that are run by hand. `build-survey.js` writes `data/three-voice-survey.json` (the three-voice page's answer key), and `favicon-png.js` draws the PNG icons. |
| `src/notation/range.js` | Moves a generated example by whole octaves into singing range (F2 to G5), keeping every interval. |
| `src/notation/register.js` | Picks the key and octave a whole score is moved to, so its staves (treble, treble, and bass, one clef each) need the fewest ledger lines. |
| `src/common/hymn-rhythm.js` | Lays a hymn tune's rhythm against a canon in whole notes: one hymn beat per canon bar, the note on each downbeat, and the tune drawn tied over bar lines. |
| `src/notation/`, `src/common/diatonic.js` | Turn diatonic pitches into abc notation, which the pages draw and play with [abcjs](https://www.abcjs.net/) (loaded from a CDN, pinned to 6.4.4). |
| `taneyev/` | The consonance charts page, the three-voice shifts page, and its tab Canon in more voices (`more-voices.js`), and the guide to the 3D models. `chart-card.js` draws one chart card for both; `notation.js` and `three-voice-notation.js` draw their examples; `shift-model.js` (coin and helix), `cayley.js` (Cayley graph), `model-dock.js` (the docked model on the charts page) and `models.js` (the guide page) draw the 3D models; `split-survey.js` lists the three-voice answer key. |
| `canon/` | The canon pages: `proposta.html` (proposta tables and checker), `handshapes.html` (the moves as hand shapes and chords, on the keyboard from `src/ui/keyboard.js`) and `over-cantus.html` (canon over a cantus firmus: `over-cantus.js` runs it, `over-cantus-score.js` draws the editable score, `over-cantus-entry.js` handles the entry cursor, `over-cantus-table.js` the guide table), `ficta.html` (hexachords, mi–fa, and the rules for ficta, static prose with links to the notebook) and `bathe.html` (William Bathe’s canon table of c. 1596, in his numbers and as Taneyev shifts; `bathe.js` draws it from `src/taneyev/bathe.js`, `bathe-examples.js` notates one row, `bathe-fold.js` animates the fold into Taneyev’s rows), and `screen.html` (Screen a tune: `screen.js` runs it, `screen-score.js` draws each sketch and its allowed notes, `screen-compare.js` lists the sample tunes, and `screen-tunes.js` holds them). `names.js` holds display names both use. |
| `notebook/` | The notebook page: `examples/` holds one abc file per worked example, `examples.js` lists them with their source page and notes, `score.js` adds the imaginary cantus staff and builds what is heard for alternative staves (the upper pair, then the lower pair) and draws the marks where each canon goes free or cadences (computed in `src/taneyev/canon-spans.js`), `icf-diagram.js` draws the imaginary-cantus diagram, `snippets.js` cuts the few bars that show each procedure step, `render.js` draws a section (scores, dissonance lists, procedure), and `notebook.js` draws the page with it, section by section from the simplest exercise to the hardest. |
| `wip/` | The work-in-progress page: `examples.js` lists the unfinished sketches, the reworks, and the failed attempts (their abc files are in `notebook/examples/`), and `wip.js` draws them with `notebook/render.js`. |
| `src/notation/abc-read.js` | Reads the small part of abc the notebook's hand-written examples use, key signature and accidentals included, for the tests, the dissonance list, and adding a staff. |
| `src/notation/beams.js` | Beams the notebook's eighths as engravers do in common time: by the beat, and four eighths across beats 1–2 or 3–4. The tests hold every example to it. |
| `drills/` | The drill pages `move-chords`, `lead`, `follow`, and `continue`, each an `.html` and a `.js`, with `common.js` for what they share. |
| `scores/` | LilyPond sources for fixed music examples. CI compiles each `.ly` file to SVG under `scores/` on the site. |
| `assets/` | Shared styles (`site.css`), the logo (`logo.svg`, a short canon in noteheads), the same canon on a staff for large sizes (`logo-staff.svg`), the README banner with the name beside it (`banner-light.svg`, `banner-dark.svg`), and the browser-tab icon (`favicon.svg`). |
| `test/` | Tests for the rules core, including the charts from *Movable Counterpoint* video 2. |
