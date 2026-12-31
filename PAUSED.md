# T01 Terrain, paused on 31 December

Delete this file before a pull request. No code waits on this branch.

## Done
- Round 55, branch `claude/t01-kungsportsbron`: both banks at Kungsportsbron at the height of the scan, the bridge straight between them, Drottninggatan's foot
  and the steps to Ekelundsgatan, stairs that begin where their street ends, mooring ropes over a higher quay. See its pull request.
  Is there none, or did it not merge? `git merge origin/main`, the full run (`node tests/run-all.mjs`), then open it.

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
