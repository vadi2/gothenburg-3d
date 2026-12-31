# T16 paused on 31 December, 10:35 UTC (weekly limit, on the coordinator's word)

**Delete before a PR: this file and `t16-tools/`.** The branch holds nothing else that differs from `main`.

## Done
- #2819 (known corners) and #2846 (paved slopes) are on `main`.
- Round G, the floors of known squares: branch `claude/t16-square-floors`. Finished and reviewed, **no PR yet**: on 3d28a9cfe 216 of 217 tests passed, and `parked-cars` failed. It fails in the same way on `main` (87296190b: `import.meta.glob` of `src/yards/near.js` in node), so it is T22's.
  When `main` is repaired: merge `origin/main`, `node tests/run-all.mjs`, put its line in the place of TESTLINE in `t16-tools/pr-squares.md` (text and pictures are ready), push, open the PR, auto-merge on.

## Next
1. T16's list in `docs/reference/worst-first.md` ("By session"), top first; then `docs/found/t16.md`.
2. Left of round G: planted strips at both ends of Drottningtorget's bicycle field and four narrow pale lines across the square (187); the strip by the river, the pale walk along the trees and the fan of seven pale bands before the opera (184); scraps of grass beside the cycle paths at Linnéplatsen.
3. Squares without a simple outline in `landuse.json`, looked at but not begun: 223 Bastionsplatsen, 163 Haga Nygata's square, 253 Chapmans torg.
4. `claude/t16-far-yards-ride` (pushed, unfinished): riding on yards far from the centre. Look whether it is still wanted before going on.

## Know-how
- A new floor for a square: a line in `NETS` of `src/core/square-nets.js`; new ground: `GROUND` in `pipeline/seen_ground.py`. Running that script again also changes a few pieces elsewhere: `t16-tools/keepnear.py` takes only those in a box.
- `t16-tools/` are copies from a scratchpad: their paths have to be put right. `wearcam.sh` takes pictures from a list of places, `pp.py` puts before and after side by side, `orto.py` fetches the city's aerial photo, `netfine.py` fits nets of lines to it.
