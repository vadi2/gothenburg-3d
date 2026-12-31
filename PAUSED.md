# T10, paused on 31 December 2026 (delete this file before a PR)

Round 74: the harbour railway's tunnel mouths at Eriksberg (-3771,749) and Sannegården (-2912,110), row 306 of `docs/reference/worst-first.md`.
The same commits are on `claude/t10-harbour-railway-tunnel`. No PR is open, and no full test run was made.

**Done:** heights of the tracks and the ground (`pipeline/harbour_tunnel.py`), the troughs (`src/core/trenches.js`, `src/features/tunnel-mouths.js`), plates, slopes and fences
(`src/features/harbour-tunnel.js`), wires over a deep cutting (`src/features/catenary.js`), `tests/harbour-tunnel.mjs`, `docs/reference/harbour-tunnel.md`, `credits/t10.html`.
`main` is merged up to #2858. `tests/harbour-tunnel.mjs`, `tests/tunnel-mouths.mjs` and `tests/underpasses.mjs` pass.
One review round was made. It found that only one of the two western tracks had its mouth moved, that the data script could not be run again, and that `pipeline/underpasses.py` would delete the heights: all repaired, but not reviewed again.

**Next**
1. Look at the western mouth again since that repair: cameras `[x, m above the ground, z, look x, look z]` `[-3830,25,748,-3755,742]` and `[-3785,2,755,-3771,751]`, `t=14`. Is the wall between the tracks at the mouth gone?
2. The wires: `beside()` in `catenary.js` lifts them at every deep railway cutting, not only here. Look at one before and after: `[1385,14,-850,1406,-867]` (Västlänken), `[1110,12,-505,1070,-530]`, `[1835,14,-300,1852,-330]`.
   If they look worse there, limit it to tracks with `fl`.
3. A second round of review on the repairs.
4. Not checked: riding through in the game (`tests/tunnel-rides.mjs`), trains at the right height, load time.
5. Before/after pairs (`scripts/pr-photos.mjs`): `[-3830,25,748,-3755,742]` and `[-2885,4,88,-2917,112]`, Standard, `t=14`; the "before" from `main`.
6. Merge `main` (data conflict: take main's `roads`, `landuse`, `trees`, `soil` and `terrain-fine.bin`, then run `python3 -I pipeline/harbour_tunnel.py public/data` once), full test run, PR: row 306 is fixed.

Known and small: the northern fence crosses the last 3 m of a dead-end service road at (-3858.6,776.1).
