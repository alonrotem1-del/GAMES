# Math voice: reference files (phase 2 of the Hebrew recordings)

Saved so the work survives a container change. The plan is `docs/math-voice/plan.md`
(critique: `docs/math-voice/critique.json`, prototype results: `docs/math-voice/prototype.md`).

- `../numbers-he.json`: how numbers are said (rules R1-R14, decisions D1-D7), the clip inventory with IPA, and the noun lexicon.
- `numbers_spec.py`, `rules-he.json`: the reference speller the inventory was checked with.
- `catalog/engine.js`: loads robi/math.js in a vm with a choice engine (game-identical sampling, or exhaustive DFS).
  `catalog/enumerate.js`, `catalog.js`, `exactcount.js`, `fragments.js`: the catalog of spoken maths lines.
  These scripts still write to the old scratchpad path in their BASE constants; change it before running.
- `*.py` (step_*, clipmaker, lib, spec): the listening prototype (whole vs stitched, 8 lines).
- Seam tuning (prototype.md, "Seam tuning"):
  - `hejoin.py`: the join rule of one stitched sentence (heJoin), a numpy port of what the runtime must do, with the tuned table.
    `python -I hejoin.py` writes `hejoin-vectors.json` (test cases); `python -I hejoin.py --js` checks them against the
    runtime's heJoin in robi/core.js through `tools/voice/he/hejoin.js`.
  - `tune.py`: render the 8 lines from a part set and a join table, measure them against WHOLE, hear them.
  - `tune_parts.py`: remake the 41 parts at another synth speed, or with the take choice (`--first 4 --order cost`),
    heard as played with `--tempo 1.15 1.08`.
  - `tune_run.py`: the variants (metrics, both ears, the table); `tune_out.py`: tuned.mp3 and tuned-only.mp3.
  - They read the prototype's data under mathvoice/proto and write only under mathvoice-b/tune (both in the scratchpad).

Owner decisions so far (2026-12-23): stitched playback is good enough ("a little choppy, but good");
"1 עשרות" is said as written: "אחת עשרות" (not "עשרת אחת").
