# T48 paused, 31 December
Never open a pull request from this branch: it holds only this file and `PR-TEXT.md`.

**Done.** Rounds up to 35 are on `main` (#2849). Round 36 (rows 342, 343 and 344 of `docs/reference/worst-first.md`) is on `claude/t48-eketragatan`, commit a93cfeb88, reviewed and with `main` merged in.
**There is no pull request yet.** The full run on that commit (31 December, 10:46 UTC) passed 184 of 185 tests. `parked-cars` failed, and fails the same way on `main` at c42c74ed4:
`src/yards/near.js` uses `import.meta.glob`, which Node does not have. It is not from this change. The branch merges with that `main` without a conflict.
When `main` is repaired: merge it, run `node tests/run-all.mjs --jobs=2`, put its line in place of `@@TESTS@@` in `PR-TEXT.md` (beside this file, on this branch only) and open the pull request with auto-merge.
Title: "Kyrkbyn's long houses are white, its high ones have three roofs; new roofs at Åbogårdsgatan and Bautastensgatan". Its pictures are on `pr-photos`, in `t48-round36/`.

**Next.**
- The high houses at Eketrägatan: the small roof over the balconies in the southern gable.
- Look at the district at 19:15, in Cinematic and at phone sizes.
- The heights along the quay in Eriksberg; the plant beside Sjöporten's terrace (-3045,649); pergolas on the wings of the four dark-roofed point houses.
- Friskväderstorget's benches and beds; small cross gables on Länsmansgården's steps; the ventilation box that touches a room on the brick curve.
- 16 smaller terraces in Eriksberg, if T22 changes the test `heights`.
- Row 345 (what lies in the yards) and the car park with two planted sheds at Åbogårdsgatan (-2951,-502; -2946,-492) are T28's.

**Tips.** The city's aerial photos lean: 2025 shows northern walls, 2017 and 2021 southern ones. What looks like a roof window near the eaves of a high house can be a window in the wall.
