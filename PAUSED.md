# T47 paused on 31 December (Team A winds down until the reset on 5 January, 12:00 UTC)

**Before any PR: delete `PAUSED.md` and `pause-t47/`.** They exist only on `claude/t47-pause`; the two branches below are clean.

## Branches
1. `claude/t47-linnegatan-42`: finished, reviewed in two rounds, `main` merged at 3f39e63b9 (with the parked-cars repair #2860). Linnégatan 42 to 46, 48, 50, 52, 54 to 62,
   the houses of 1968, 1981 and 1982, and Sprängkullsgatan 17. The full test run was started and stopped for the pause while it still loaded the city: **no result**.
   Next: merge `origin/main` if it has moved, `node tests/types.mjs`, `node tests/run-all.mjs --jobs=2`, put its line in place of `TESTS` in `pause-t47/pr42.md` (before/after pairs are stored already), push, open the PR, auto-merge.
2. `claude/t47-linnegatan-40-garden` (10a589f53, on top of the first before its merge of `main`): walls, pillars, gates and fence in front of nos. 40 to 46. Types pass. **Not yet:** pictures in the game,
   the review (stopped before it reported), the full tests. Its own PR, after the first is in.
   To check in the review: `WALLED` leaves out only the walls that are rebuilt; the survey's hedges 9, 10 and railings 100, 106, 108 still find room; every door can be reached; no wall on the pavement.
   Guess to state in the PR: the gates stand open. Cameras of the "before" pictures: `-871,1392,1.5,50,-2,75` `-868,1372,1.5,120,-2,75` `-868,1420,1.5,40,0,75` `-858,1376,40,5,-88,60`.

No PR of T47 is open.

## Next rounds
In `docs/reference/linnegatan.md`: the terrace with awnings and plants before no. 42 and the low iron rails on the brick walls; lawns before nos. 46 and 48; the east side at z 1650 orange-tan instead of red;
the granite wall with hedges before no. 52; the glazed veranda before no. 54 (x -832 to -827.5, z 1524 to 1539) and the dark pavilion before no. 56; the 1980s house east of no. 50. Then Haga's roofs and the terraces in no. 27's roof.

`pause-t47/` holds the working notes (`state.md`) and small tools: photo lists and crops, camera fits, a renderer without a browser. Reference photos are not in it.
