<h1><a href="https://choyun1.github.io/contrapunto-alla-mente/"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.svg">
  <img alt="Contrapunto alla mente" src="assets/banner-light.svg" height="64">
</picture></a></h1>

Contrapunto alla mente is a website for learning to improvise counterpoint. Its name is the Italian term for counterpoint made up in the mind while singing, without writing it down; the site's Introduction gives the sources for that term [Morucci 2013]. The site does not write counterpoint for you. It shows the rules so that they can be learned and checked, with fast drills for recall and a workbench for slower exercises. Every page draws its notation and plays it back in the browser. All pages use one rules core, and its tests check it against Taneyev's charts as shown in the *Movable Counterpoint* video course [Gran 2024, 2].

The first sections cover Sergei Taneyev's vertical-shifting counterpoint, the method of his *Convertible Counterpoint in the Strict Style* [Taneyev 1909/1962], and the canon. In a canon the proposta (the leading voice) is copied by the risposta (the voice that imitates it) after a delay. The near-term goal is to write a two-voice canon over a hymn tune used as a cantus firmus (CF), the given melody. Other methods, such as partimento, could become sections of their own, and the [Roadmap](#roadmap) lists the planned ones. [The site](https://choyun1.github.io/contrapunto-alla-mente/) runs in the browser, with nothing to install.

<!-- Contents: one entry per ## section, in order. -->
<table><tr><td>

<small><b>Contents</b><br>
1&ensp;The site<br>
&emsp;1.1&ensp;[What the main pages do](#what-the-main-pages-do)<br>
&emsp;1.2&ensp;[How intervals are numbered](#how-intervals-are-numbered)<br>
2&ensp;The code<br>
&emsp;2.1&ensp;[Layout](#layout)<br>
&emsp;2.2&ensp;[Running the site and tests locally](#running-the-site-and-tests-locally)<br>
3&ensp;The project<br>
&emsp;3.1&ensp;[Roadmap](#roadmap)<br>
&emsp;3.2&ensp;[Sources, credits, and license](#sources-credits-and-license)</small>

</td></tr></table>

## What the main pages do

- The **Taneyev consonance charts** let you pick a vertical shift (J<sub>v</sub>) and see what every interval of the original becomes, with Taneyev's suspension marks and which consonances stay free, which turn perfect, and which become dissonant. Each chart shows n = m + J<sub>v</sub>, the interval strip on a staff, and a Play button, and any J<sub>v</sub> from −21 to +21 can be picked. The common shifts (0, −7, −9, −11) are marked ★ in the dropdown and the others Taneyev works through ☆. The canon proposta page uses the same dropdown.
- The **Canon proposta intervals** page starts from the fact that in a two-voice canon every melodic interval the proposta makes across the delay becomes a harmonic interval between the voices. Pick an interval of entrance to see which melodic intervals stay consonant, and paste a proposta in pitch names to have every pairing checked. A second tab, **Handshapes**, turns the allowed moves into a hand shape on the keyboard (the thumb goes on the risposta's note, with the right hand above it, the left hand below it, and both hands at the unison) and the same notes stacked in thirds as a seventh chord.
- **Canon over a cantus firmus** explains Taneyev's imaginary-cantus method and is the workbench for it. Choose where the cantus, proposta, and risposta sit, the interval of entrance, and the delay; see the imaginary cantus, the J<sub>v</sub> each bar must be written in, and the notes that fit; then write the cantus and proposta on the staff, MuseScore style (click a line or space, or type A–G, with the arrow keys to move by step or octave), or type pitch names and have every bar checked against the cantus, the imaginary cantus, and the risposta. The imaginary cantus is drawn in gray but not played.
- On **Three-voice shifts** you enter the outer voices' J<sub>v</sub> and see every way a middle voice can split it, since J<sub>v</sub>(upper, lower) = J<sub>v</sub>(upper, middle) + J<sub>v</sub>(middle, lower), with all three pair charts. Splits where both inner pairs land on an easy shift (0, −7, −9, or −11) are marked, because the hardest pair decides how hard the texture is to write. Its tab **Canon in more voices** takes a canon's row of imitation intervals and lists the J<sub>v</sub> every pair of voices has to survive.

- The **drills** are practiced at the keyboard, and the site marks each note as it sounds. In **Move chords** the site names a canon and the risposta's note, and you play every note the proposta may move to, timed, with the ones you miss coming back more often. In **Lead the canon** you improvise the proposta and the site plays it back as the risposta. In **Follow the leader** the site plays a fresh first-species proposta and you play (or sing) the risposta. **Continue the proposta** gives the opening of one of Cho's notebook canons, and you write the rest of the proposta in a rhythm you choose, checked against the risposta and the cantus. Play on the on-screen keys, the computer keyboard (one octave per row of letters), or a MIDI keyboard, either waiting for each note or on a beat.
- The **Notebook** has worked examples from Cho's handwritten counterpoint notebooks, notated and played back, each with its notebook page and the note written beside it. Sections run from the simplest to the hardest: two-part canons, infinite canons, invertible counterpoint over a cantus, one proposta with two answers, and canons over a cantus firmus with the imaginary cantus (drawn in gray, not played). Each section has a procedure with short excerpts, and the scores mark where a canon goes free or cadences.
- **Bathe's canon table (c. 1596)** shows William Bathe's lookup table for two parts in one over a plain song, notated row by row and folded, step by step, into seven Taneyev shifts, one per row.

See the [Roadmap](#roadmap) for what comes next.

## How intervals are numbered

Intervals are zero-indexed, as Taneyev numbers them: unison 0, 2nd 1, 3rd 2, 5th 4, octave 7, 10th 9, 12th 11. The derivative of interval m at index J<sub>v</sub> is n = m + J<sub>v</sub>. A negative interval means the voices have crossed. The 4th counts as a dissonance, as in two-voice writing.

## Layout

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
| `src/taneyev/canon-over-cantus.js` | Finds a whole-note canon framework over a cantus by the imaginary-cantus method, and lists the setups that have one. |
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
| `src/notation/`, `src/common/diatonic.js` | Turn diatonic pitches into abc notation, which the pages draw and play with [abcjs](https://www.abcjs.net/) (loaded from a CDN, pinned to 6.4.4). |
| `taneyev/` | The consonance charts page, the three-voice shifts page, and its tab Canon in more voices (`more-voices.js`), and the guide to the 3D models. `chart-card.js` draws one chart card for both; `notation.js` and `three-voice-notation.js` draw their examples; `shift-model.js` (coin and helix), `cayley.js` (Cayley graph), `model-dock.js` (the docked model on the charts page), and `models.js` (the guide page) draw the 3D models; `split-survey.js` lists the three-voice answer key. |
| `canon/` | The canon pages: `proposta.html` (proposta tables and checker), `handshapes.html` (the moves as hand shapes and chords, on the keyboard from `src/ui/keyboard.js`) and `over-cantus.html` (canon over a cantus firmus: `over-cantus.js` runs it, `over-cantus-score.js` draws the editable score, `over-cantus-entry.js` handles the entry cursor, `over-cantus-table.js` the guide table), `ficta.html` (hexachords, mi–fa, and the rules for ficta, static prose with links to the notebook) and `bathe.html` (William Bathe’s canon table of c. 1596, in his numbers and as Taneyev shifts; `bathe.js` draws it from `src/taneyev/bathe.js`, `bathe-examples.js` notates one row, `bathe-fold.js` animates the fold into Taneyev’s rows). `names.js` holds display names both use. |
| `notebook/` | The notebook page: `examples/` holds one abc file per worked example, `examples.js` lists them with their source page and notes, `score.js` adds the imaginary cantus staff and builds what is heard for alternative staves (the upper pair, then the lower pair) and draws the marks where each canon goes free or cadences (computed in `src/taneyev/canon-spans.js`), `icf-diagram.js` draws the imaginary-cantus diagram, `snippets.js` cuts the few bars that show each procedure step, `render.js` draws a section (scores, dissonance lists, procedure), and `notebook.js` draws the page with it, section by section from the simplest exercise to the hardest. |
| `wip/` | The work-in-progress page: `examples.js` lists the unfinished sketches, the reworks, and the failed attempts (their abc files are in `notebook/examples/`), and `wip.js` draws them with `notebook/render.js`. |
| `src/notation/abc-read.js` | Reads the small part of abc the notebook's hand-written examples use, key signature and accidentals included, for the tests, the dissonance list, and adding a staff. |
| `src/notation/beams.js` | Beams the notebook's eighths as engravers do in common time: by the beat, and four eighths across beats 1–2 or 3–4. The tests hold every example to it. |
| `drills/` | The drill pages `move-chords`, `lead`, `follow`, and `continue`, each an `.html` and a `.js`, with `common.js` for what they share. |
| `scores/` | LilyPond sources for fixed music examples. CI compiles each `.ly` file to SVG under `scores/` on the site. |
| `assets/` | Shared styles (`site.css`), the logo (`logo.svg`, a short canon in noteheads), the same canon on a staff for large sizes (`logo-staff.svg`), the README banner with the name beside it (`banner-light.svg`, `banner-dark.svg`), and the browser-tab icon (`favicon.svg`). |
| `test/` | Tests for the rules core, including the charts from *Movable Counterpoint* video 2. |

## Running the site and tests locally

```sh
npm test        # run the rules tests (Node 22, no dependencies)
npm run serve   # serve the site at http://localhost:8000
```

There is no build step. The pages are plain ES modules that run as they are in the browser and in Node. Live notation uses abcjs, and LilyPond is used only for the fixed examples, because it can't run in a browser. Each push to `main` runs the tests and publishes the site to GitHub Pages.

See [AGENTS.md](AGENTS.md) for the code organization and style rules.

## Roadmap

This is the same list as the home page's Planned section. Each item's detail lives in its GitHub issue.

- A tune screener would rank a tune's canon intervals and time distances by how hard their indices are, to find hymn tunes that take a canon well ([#87](https://github.com/choyun1/contrapunto-alla-mente/issues/87)).
- Two drills would work over a hymn tune: a counterpoint over a chorale tune, heard shifted by J<sub>v</sub>, and then a live canon over one, with imaginary-cantus hints ([#88](https://github.com/choyun1/contrapunto-alla-mente/issues/88), [#89](https://github.com/choyun1/contrapunto-alla-mente/issues/89)).
- The drills would take sung notes through the microphone ([#90](https://github.com/choyun1/contrapunto-alla-mente/issues/90)).
- The move chords would flag the two B–F tritones that they now treat as diatonic, where ficta is needed ([#91](https://github.com/choyun1/contrapunto-alla-mente/issues/91)).
- Bathe's six observations around his canon table would become checks on the Canon over a cantus firmus page ([#92](https://github.com/choyun1/contrapunto-alla-mente/issues/92)).
- Cho's fixes for Notebook examples marked as not working would go on the WIP page ([#94](https://github.com/choyun1/contrapunto-alla-mente/issues/94)).
- A partimento section would cover realizing basses with the rule of the octave and the common schemata ([#93](https://github.com/choyun1/contrapunto-alla-mente/issues/93)).

## Sources, credits, and license

The rules follow Taneyev [Taneyev 1909/1962, §§81–82, 90, 101, 128, 135] and Christopher Segall's [introduction](https://mtosmt.org/issues/mto.14.20.3/mto.14.20.3.segall.php) [Segall 2014], with the charts checked against the *Movable Counterpoint* video course [Gran 2024]. The canon pages also draw on Ericsson Hatfield's *Art of Canon* videos [Hatfield 2026]. Rules in the code cite their source by section where it has been checked; issues [#95](https://github.com/choyun1/contrapunto-alla-mente/issues/95), [#96](https://github.com/choyun1/contrapunto-alla-mente/issues/96), and [#101](https://github.com/choyun1/contrapunto-alla-mente/issues/101) track the sections still to be cited. The site's [Introduction](https://choyun1.github.io/contrapunto-alla-mente/intro/#sources-h) lists every source in full under these shorthands. Notation and playback are by [abcjs](https://www.abcjs.net/) (MIT), and the GitHub mark in the footer is from Primer Octicons (MIT).

It was built by Adrian Cho with Claude (Anthropic) in 2026. The code is under the MIT License ([LICENSE](LICENSE)).
