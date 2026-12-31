<h1><a href="https://choyun1.github.io/contrapunto-alla-mente/"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.svg">
  <img alt="Contrapunto alla mente" src="assets/banner-light.svg" height="64">
</picture></a></h1>

Contrapunto alla mente is a website for learning to improvise counterpoint. Its name is the Italian term for counterpoint made up in the mind while singing, without writing it down; the site's Introduction gives the sources for that term [Morucci 2013]. The site does not write counterpoint for you. It shows the rules so that they can be learned and checked, with fast drills for recall and a workbench for slower exercises. Every page draws its notation and plays it back in the browser. All pages use one rules core, and its tests check it against Taneyev's charts as shown in the *Movable Counterpoint* video course [Gran 2024, 2].

The first sections cover Sergei Taneyev's vertical-shifting counterpoint, the method of his *Convertible Counterpoint in the Strict Style* [Taneyev 1909/1962], and the canon. In a canon the proposta (the leading voice) is copied by the risposta (the voice that imitates it) after a delay. The near-term goal is to write a two-voice canon over a hymn tune used as a cantus firmus (CF), the given melody. Other methods, such as partimento, could become sections of their own, and the [Roadmap](#roadmap) lists the planned ones. [The site](https://choyun1.github.io/contrapunto-alla-mente/) runs in the browser, with nothing to install.

## The pages of the site

- The [consonance charts](https://choyun1.github.io/contrapunto-alla-mente/taneyev/charts.html) show what each interval becomes when one voice is moved against the other by a vertical shift (J<sub>v</sub>), with Taneyev's marks for where a suspension is needed. Each chart can be played, and the [three-voice shifts](https://choyun1.github.io/contrapunto-alla-mente/taneyev/three-voices.html) page splits a shift between the outer voices into two shifts through a middle voice.
- For a two-voice canon, the [proposta intervals](https://choyun1.github.io/contrapunto-alla-mente/canon/proposta.html) page lists the melodic intervals of the proposta that stay consonant at a chosen interval of entrance, and checks a proposta that you paste in. Its [Handshapes](https://choyun1.github.io/contrapunto-alla-mente/canon/handshapes.html) tab shows those moves as hand shapes on the keyboard.
- [Canon over a cantus firmus](https://choyun1.github.io/contrapunto-alla-mente/canon/over-cantus.html) explains Taneyev's imaginary-cantus method and checks a canon that you write over a cantus, bar by bar. Its [Screen a tune](https://choyun1.github.io/contrapunto-alla-mente/canon/screen.html) tab tries every setting of a canon over a hymn tune and plays the easiest as whole-note sketches, with the tune in its own rhythm.
- Four [drills](https://choyun1.github.io/contrapunto-alla-mente/drills/move-chords.html) are practiced at the keyboard, on screen, with the computer keys, or with a MIDI keyboard. You find the notes a proposta may move to, lead a canon that the site answers, follow a proposta that the site plays, or finish the proposta of one of Cho's notebook canons.
- The [Notebook](https://choyun1.github.io/contrapunto-alla-mente/notebook/) holds worked examples from Cho's handwritten counterpoint notebooks, notated and played back, from simple two-part canons to canons over a cantus firmus.
- [Bathe's canon table](https://choyun1.github.io/contrapunto-alla-mente/canon/bathe.html) of about 1596 is shown in William Bathe's numbers and folded into Taneyev's shifts.

The [Introduction](https://choyun1.github.io/contrapunto-alla-mente/intro/) defines the terms the site uses and lists its sources.

## How intervals are numbered

The site numbers intervals from zero, as Taneyev does, so the unison is 0, the 2nd is 1, the 3rd is 2, the 5th is 4, and the octave is 7. Shifting interval m by J<sub>v</sub> gives the interval n = m + J<sub>v</sub>. A negative interval means the voices have crossed.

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

To run the site or the tests on your own computer, or to change the code, see [CONTRIBUTING.md](CONTRIBUTING.md).

It was built by Adrian Cho with Claude (Anthropic) in 2026. The code is under the MIT License ([LICENSE](LICENSE)).
