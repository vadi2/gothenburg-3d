# T36 paused, 31 December 2026, about 10:45 UTC

This branch is `claude/t36-crane-yard` plus this file and `pause/`.
**Delete before a PR:** `PAUSED.md` and `pause/`. Simplest: don't open a PR from this branch, use the two below.

## Done
Merged up to round L (#2811). Round M is finished in code and split in two, because it conflicted with `main` in code twice:
1. `claude/t36-waste-ground`: ground, field fence, straw colour. A full run was going at the pause. Look first whether its PR exists.
2. `claude/t36-crane-yard`, on top of 1: crane yard, containers, tram depot. `tests/crane-yard.mjs` and `tests/goods-yard.mjs` pass.
   **Not built, no types check and no full run** as a branch of its own; the combined branch before the split passed all 216.

## Next
1. If 1 has no PR: merge `origin/main`, `node tests/run-all.mjs`, put its line in `pause/pr-1-waste-ground.md`, open it with auto-merge.
   Title: "Waste ground on Hisingen as in the aerial photo, and the fenced field by Ringögatan (T36)".
2. When 1 is in: merge `origin/main` into 2, build, types, full run, `pause/pr-2-crane-yard.md`.
   Title: "The crane firm's yard, the rows of containers and the tram depot's yard (T36)".
3. A conflict in `landuse.json`: `git merge origin/main`, then `python3 -I pipeline/merge_layers.py` in the middle of the merge, build, `packed-layers`.
   `pipeline/rough_ground.py` needs shapely; running it twice changes nothing.
4. Then trees, `docs/found/t36.md`: birches change colour at 19:15 (far cards pale from 42-60 m: `src/features/trees/cards.js` CARD_SUN,
   `above.js`, `close-up.js`); outer woods thin from above. Trees named in issue #1422: Rya, Backa hill (620..800, -3700..-3450),
   the hill round (300,-4650), trees on paths at Flatås (-2130,5010). And ground floors along Gustaf Dalénsgatan in Kvillebäcken.

## Kept here
`pause/pr-*.md`: PR texts with their photo pairs, only the test line missing. `pause/STATE.md`: the log (its paths are of the old scratchpad).
`pause/shotm.mjs`, `pause/shots.sh`: the pictures and the cameras of round M.

Left over on origin, can go: `claude/t36-lifting-machines` (split into 1 and 2), `-large-trees-sharp`, `-houses-next`, `-beyond-edge-next`, `-boats-hisingsbron`.
