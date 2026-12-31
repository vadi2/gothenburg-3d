# T07 (facades) is paused, 31 December 2026

The owner winds Team A down to T22, T23 and T25 until the weekly reset on 5 January. This branch only holds notes and small tools. Delete `PAUSED.md` and `pause-t07/` before any PR; nothing here belongs in `main`.

## Done
Everything up to #2829 is merged. Round 95, Kvarnberget, Sankt Eriksgatan and the north end of Östra Hamngatan (28 houses, `src/buildings/districts/kvarnberget.js`, `sankt-eriksgatan.js`), is on the branch `claude/t07-kvarnberget`.
It is finished, reviewed twice and pushed, but has no PR yet. Its last full run (d3fdbec3f, 31 December, 10:50 UTC) passed 215 of 216. The one that failed, `parked-cars`, crashes in the same way on plain `main` (c42c74ed4): `import.meta.glob is not a function` in `src/yards/near.js`. That is not repaired there.
To land it: wait until `parked-cars` passes on `main`; merge `origin/main` (conflicts in lists only: `districts/index.js`, the `BARE` list in `src/features/shops.js`, `docs/found/t120.md`: keep both sides); run `node tests/run-all.mjs`; open the PR with `pause-t07/b95.md` (put the pictures of `ph95.txt` for PHOTOS and the line of the run for TESTSLINE).

## Next
1. Kvarnberget, details still missing: two corner balconies at Kvarnbergsgatan 6, the colonnade under the eaves at Östra Hamngatan 19, the round dormers at Kronhusgatan 14.
2. Nine houses there without a register text, still in a look by lot: (-130,-192), (-123,-134), (-100,-219), (-80,-161), (-54,-139), (-75,-133), (-80,-211), (-32,-116), (-59,-107). They need a photo.
3. Low doors that still cut the stone band, 15 of 153: `docs/found/t07.md`.
4. Gable windows hidden by houses built against them (about 200); black skylights on landshövdingehus; brown streaks on white wood at (-3572,3076).
5. Roof colours: 583 dead rows in `roofs.json`; very dark small roofs there, darker than about `#485868`, are shadow, not roof.
6. Laser roof shapes wait for the owner: they need an account at Lantmäteriet.
7. Register of buildings: K-samsök (kulturarvsdata.se/ksamsok/api) answers `text="…"` with `serviceName="arkiv-bilder"`, header `Accept: application/xml`. Wikimedia Commons and Openverse throttled on 31 December.

## Tools in `pause-t07/`
`S` in the scripts is a scratch directory of a session that is gone: set it anew.
- `edges.mjs <worktree> x0 x1 z0 z1 [min length]`: every outer wall with its direction, length and middle, for `to` and `at` of wall art.
- `walls.mjs <worktree> x z radius`: base, eaves, seed, floors and look of each house. `gshotw.mjs out name:x:north:height:lookx:looknorth:lookheight`: pictures of a build (`DIST`).
- `ortoat.py`, `ov.py`: the city's aerial photo, with outlines over it. `sheet.py`: contact sheet.
- `land.sh`, `push95.sh`: merge `main`, all tests, push, PR; `b95.md`, `ph95.txt`: text and pictures of the PR of round 95.
