# T46 paused on 31 December (weekly limit)

This branch holds two rounds: round 29 (reviewed, almost ready) and on top of it the start of round 30 (not looked at).
**Before a PR delete `PAUSED.md` and the folder `pause/`.**

## Round 29: Stora Katrinelund and Wieselgrensplatsen (rows 91 and 265)
Also alone on the branch `claude/t46-stora-katrinelund`, head b006e5b3b: use that one for the PR, it has no pause files.
- Done: code, data, docs, pictures looked at, before/after pairs stored, two rounds of review (the second found nothing). Text of the PR: `pause/pr45b.md`; TESTLINE is to be filled with the line of a full run.
- The full run of 31 December was stopped when it could no longer pass: 180 test files had passed, two had failed, the rest had not run:
  - `parked-cars` and `park-data` stop with "import.meta.glob is not a function". Since #2852 `src/yards/near.js` uses it, and node cannot load that file. `parked-cars` is not touched by this round, and T47 is waiting for its repair on `main` too.
  - `park-data` fails only through this round: its two new checks import `seen-parks.js` and `traced-fences.js`, which lead to `near.js`. On a base without `near.js` they passed, and each failed with its fault put back. `main`'s own version of the test passes on this code.
- Next: merge `origin/main`; when `near.js` loads in node there, `node tests/park-data.mjs` should pass as it is. If not, give the two checks lists that do not lead to `near.js`. Then the full run and the PR.

## Round 30: Fogelbergsparken (row 94)
Last commit before this one, also on `claude/t46-fogelbergsparken`. Written after the city's aerial photos of 2021 and 2025; **never built, no picture taken, no test run.**
- `src/yards/fogelberg-park.js`: trodden earth, a square sandbox in timbers, two things to climb on (which: a guess), a table. The yellow sand in `park-ground.js` is gone, a floor of leaves lies in the south, one tree is a dark pine now (`trees.json` and KINDS in `small_parks.py`).
- Next: build, look (from above over -140,1220; at eye level -150,1262 facing 30 and -121,1268 facing 348), correct the line *Game* in `docs/reference/city-parks.md`, tests, review, before/after pairs.

## After that
- The rows under T46 in `docs/reference/worst-first.md`: 60, 81, 103 (birches), 181 (wall), 210 (Heden's masts), 239, 308 (strip), 309 (hill), 349 (pond). Look first which are built already.
- `docs/found/t46.md`, one line; allotments (1890,2530) and (-1150,3465) in `docs/reference/from-above/middle.md`.
- `pause/state.md` is the whole log of the work, newest at the end. `pause/tools/` are small scripts for looking and measuring; the paths in them point to a scratchpad that is gone.
- `pause/animal-park-old.patch`: 8 files left uncommitted on the old branch `claude/t46-slottsskogen-animal-park`, nearly all on `main` since; only to compare.
