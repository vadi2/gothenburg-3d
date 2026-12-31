# T06 (frame rate, memory) paused on 31 December 2026

This branch = `claude/t06-folded` (the code, from `main` 799b759cc) + this file and `pause/`. **No pull request is open.** Go on in `claude/t06-folded`; never merge this branch.
Before a pull request: nothing to delete there. If you go on from this branch instead, delete `PAUSED.md` and `pause/`.

## What it does (issue #2003, memory)
Numbers of shapes that wait to be drawn wait folded, and are unfolded when three.js asks for them.
- `src/core/folded.js`: positions in 8 bytes instead of 12 (0.1 mm; up to 0.25 mm in shapes wider than 256 m), lists of corners as steps of a byte, four numbers a corner with a constant fourth as three.
- `src/core/one-copy.js`: `foldNext()` during the start, `unfold(geometry)` before it is drawn. WebGL only.
- `src/core/perf.js`: folds during the start; what comes into reach goes into `near` and is unfolded in `ctx.spare()` steps, before a landing all that is in reach.
- `tests/folded.mjs`.

## Done
- Review: code-reviewer and code-simplifier on the first part; code-reviewer on the second. All findings true and repaired: lists that only exist on demand were asked for; folding again at every landing;
  `soon` was hidden by a number of the same name in `place()`; unfolding ahead stayed off if a download was given up; what was behind you at a start with `?ride`.
- Found on the way: a loop over more than four types of array runs 15 to 50 times slower (`threes()`), so it copies by size.
- Measured (Standard, baked, x0 = `main` 799b759cc): see "Numbers".

## Numbers
NUMBERS

## Next, in this order
1. A short reviewer round over the last commit ("Queue what is in reach under a name of its own ..."): it has not been read by anybody else yet.
2. Merge `origin/main` once, `node tests/types.mjs`, commit, push, then `node tests/run-all.mjs` with nothing else running.
3. Pull request with the text in `pause/pr-folded.md` (fill in PICTURES and TESTS), auto-merge, subscribe.
4. Look once whether `main` is green since #2790.

## Later (#2003)
Instance matrices 126 MB, arrays under 16 KB 138 MB, `grain`/`hub`/`at` as Float32x3, arrays outside the scene (outskirts' lanes 55, trees 55, posts 51, geo rings 49, height-field 46 MB); Cinematic's textures (~2.3 GB);
a lighter level that the visitor picks; `leaves.webp` is fetched 3 times and `worker-drape` twice; `water-mirror.js` has no `finally`; sound pieces of 20-37 ms at the first touch; at 480x270 the key card lies over the menu.
Reports of errors to Sentry: not started. It waits for the owner's own yes in this session.

## `pause/`: how it was measured
`node <script> <build>`: from a folder that has `builds/<name>/` (built with `npx vite build --outDir`, then `node scripts/bake.mjs <folder>`) and `lib.mjs`. One at a time, nothing else running.
`mem` memory, `ready` loading time, `tour <build> standard 40` slow frames (summary: function `s` in `x6.sh`), `unfoldms` unfolding per landing, `geod.mjs` + `geod.py` every shape compared with a tolerance,
`pc`/`pd`/`sq` pictures into `pm/`, `cmpim.py` compares them, `pin` the car park with the clouds pinned, `poly` speed of folding in node, `est5` where memory lies.
