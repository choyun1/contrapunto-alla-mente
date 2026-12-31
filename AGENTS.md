# Agent instructions for contrapunto-alla-mente

This is the source of truth for any coding agent (Claude Code, Codex, Cursor,
Copilot, and others). `CLAUDE.md` only points here.

Cho reads and edits this code by hand, so it has to stay easy to find, read,
and change. Treat these as rules, not suggestions.

## Definition of done

- `npm test` passes (Node's built-in runner, no install needed). Run it before
  every commit; CI runs it on every push and PR.
- New `.ly` files in `scores/` compile with LilyPond (CI builds them).
- Preview locally with `npm run serve` (http://localhost:8000).
- Cho previews site changes before merge: publish a preview, number the
  examples, and fold corrections into the same PR.

## Commits, issues, and changes

- Work on a branch and open a pull request; Cho reviews and merges every one.
- Commits are authored as Adrian Cho, with a `Co-Authored-By` trailer for the
  AI assistant that helped.
- Open a GitHub issue for any idea or bug not done in the same sitting, saying
  what is wanted, how it came up, and what counts as done. Label it when it is
  opened, using the repository's existing labels; ask Cho before creating a
  new label. A pull request that finishes one says `Closes #N`. Close a declined idea as "not planned", with
  its reason. A fix done in the same sitting needs no issue.
- Any change to what a page shows or plays is listed in `CHANGELOG.md` with
  its size (which examples, which pages), and said in the pull request.
- Comments state the reason itself, so they read without a design document;
  a decision label ("D4") may follow as a pointer, never replace the reason.

## Organization

- **One rules core per method.** Music logic (intervals, marks, checks) lives in
  `src/<method>/` and nowhere else. Pages import it; they never re-implement a rule.
  Taneyev's is `src/taneyev/rules.js`.
- **Pages are thin.** Each section is a folder (`taneyev/`, `canon/`, `drills/`, …)
  holding its `.html` and one `.js` that renders. Rendering code calls the core
  and builds the page; it holds no theory.
- **Shared styles** go in `assets/site.css`. Add a page-specific `<style>` only for
  something truly local.
- **Fixed music examples** are LilyPond files in `scores/`, named for what they
  show (`parallel-thirds-jv-7.ly`). CI compiles them; don't commit generated SVG.
- **Plans live in one place.** What the site plans to add is listed only in the
  home page's Planned section and the README Roadmap, which hold the same
  items, each pointing to its GitHub issue. Other pages, like `intro/`, link
  there instead of naming plans.
- **The code map is in `CONTRIBUTING.md`.** Its table says what each folder
  and core file holds; add a row when you add one. The README is for people
  who use the site, so it names pages, not files.
- **No build step and no dependencies** unless there's a clear need. Plain ES
  modules that run as-is in the browser and in Node.

## Readable code

- Clear module boundaries, descriptive names, and small focused files and functions.
- Name things in the music's terms: `jv`, `original`, `derivative`, `above`,
  `below`, `suspension`. Keep Taneyev's zero-indexed numbering everywhere, and say
  so wherever an interval number could be misread.
- Comment wherever the music theory isn't obvious, and cite the source of every
  rule by section (`§135`, `Segall n. 16`, `video 2, 16:45`).
- Each function does one job and has a one-line comment saying what it returns.
  Prefer a small table of data (like `BASE` in `rules.js`) over branching logic.
- No clever one-liners. If a line needs a second read, split it or explain it.
- Keep files under about 300 lines. Split by topic when one grows past that.

## Tests

- Every rule in a core gets a test, preferably checked against a published chart
  or example (cite it in the test name).

## Writing (code, comments, docs, and site text)

- American spelling only: color, neighbor, gray, practice.
- Write CF and ICF without dots.
- Every quotation needs an exact source. Give every reference a `[shorthand]`,
  and link inline where relevant.
- Hedge historical claims.
- Spell out centuries ("fifteenth century"), since "15th" also reads as an interval.
- Keep notes neutral; no disparaging remarks about examples or attempts.
- Say only what was checked: a claim on the site names its source, test or
  listening, and a guess is called a guess. No self-praise ("simply", "really").
- Define a term the first time a page uses it (J<sub>v</sub>, CF, ICF, proposta).
- Use the Oxford comma: a comma before the "and" or "or" that ends a list of
  three or more ("pitch, loudness, and timbre"). Quoted text and titles keep
  their own punctuation.
- Write public text (pages, README, issues) plainly, as a researcher explains
  something to a student. Use complete sentences, not fragments or taglines.
  Captions say "The top panel shows ...", not "Top: ...". Headings say what
  the section covers, not a catchy phrase. Avoid colon tails, rhetorical
  questions, and lists whose entries all start the same way, and say each
  thing once.
- The site says, in every page footer, that it was built with Claude.
