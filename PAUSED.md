# T01 Terrain, paused on 31 December

Delete this file and `t01-pictures/` before a pull request. No code waits on this branch.

## Done, but without a pull request
Round 55, branch `claude/t01-kungsportsbron`, commit 89e1df0d9: both banks at Kungsportsbron at the height of the scan, the bridge straight between them, Drottninggatan's
foot and the steps to Ekelundsgatan, stairs that begin where their street ends, mooring ropes over a higher quay. Reviewed: one fault found (a stair was not cut back at one end when it lay
long on a street at the other), repaired, with a check in `tests/stairs.mjs`.

Full run on that commit, 31 December: 215 of 216 passed. `parked-cars` failed. It fails the same on `main` (fc2b9701a, d2876340c): `src/yards/near.js` line 15 calls `import.meta.glob`,
which plain node does not have, and the test reaches that file through `traced-fences.js`. That is T22's to repair; at 11:05 UTC there was no repair on `main` (c42c74ed4).
So by rule 3 there is no pull request yet. When the repair is on `main`: `git merge origin/main`, `node tests/run-all.mjs`, open the pull request with the line it prints.

Pictures for it, before and after, Standard, 19:15, in `t01-pictures/` here (`node scripts/pr-photos.mjs`):
- `bridge-before.png`, `bridge-after.png`: Kungsportsbron from Avenyn, `--at=214,402`
- `steps-before.png`, `steps-after.png`: the steps at Drottninggatan, `--at=-328,274`
- `quay-before.png`, `quay-after.png`: the quay at Stora Nygatan, `--at=335,270`

## Next
1. The other bridges whose streets dip to the quays: the list is in `docs/found/t01.md`. Idea: the measured height up to the brink, along the street and the quay
   streets it crosses (`CLIMBS` in `pipeline/level_streets.py`, one line of [x, y, height] each). `straight()` in `src/bridges/plan.js` can serve other bridges.
2. The other lines in `docs/found/t01.md`, and the rows for T01 in `docs/reference/worst-first.md`: 306 (harbour railway at Eriksberg, with T10), 45, 81 and 256 (colour of rock), 170, 103, 94.
3. Open issues "For Team A" for the ground: #1473, #1392, #1325, #1439, #1400.

## Good to know
- A full run of `level_streets.py` also moves some 70 small places elsewhere: take only the cells of your own place into main's `terrain-fine.bin`, then run
  `python3 -B -I pipeline/sharp_steps.py public/data data-raw`. The same way solves a conflict in that file: main's file, your cells on top, `sharp_steps.py`.
- In `level_streets.py` y points north: y = -z.
- Never run `build_terrain.py --heights` in `public/data`: it rebuilds everything.
