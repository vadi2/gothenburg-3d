# T08 (river landmarks), paused on 31 December 2026, about 10:50 UTC

No PR is open. This branch holds only this file and `pause/` (tools and notes from the scratchpad, which is gone after a restart). It is never merged: delete it when work goes on. Nothing in the four branches below needs deleting before a PR.

## In this order
1. **`claude/t08-tour-boats`** (row 332, the moving sightseeing boats). Finished and reviewed. All 216 tests passed on 6f8a0fab8, then main changed the boats' course (#2847, T17's two bridges); merged since in 65817a35b with the course bent anew, node tests pass, **not built and no full run since**.
   - First: headroom under the new Stora Bommens bro (-471,71) and Residensbron (-419,86). Build, serve `dist`, `pause/r72/grid2.mjs` (browser, 4 min), then `sim2.py` from the worktree: contacts between the boat (`prof.json`, top 1.54 m) and the decks should be 0. Paths in the scripts point to the old scratchpad.
   - Then main, types, run-all, PR with `pause/r72/body.md` (pictures are in it; add a line on the two new bridges). `mkpr.py` adds the Tests line.
2. **`claude/t08-klippan-marina`** (row 285, Lindholmen's yacht harbour, and row 296, Klippan's marina, in **one PR**: it contains `claude/t08-lindholmen-yachts` whole). Reviewed, each once; what was found is fixed. Built and seen in Standard 13:00 (Lindholmen from above and from the quay, Klippan from above and from the water): right. Open: before/after pairs (cameras `pause/r73`, `pause/r74`), a look in Cinematic, PR text, run-all.
   - For the PR: 33 boats and 38 booms (no floating houses), 23 old boats; the map's jetties at Klippan lie 2.3 m further south than on the photo, the boats moved with them; two boats at the ferry stage are left out, as the map lacks the stage; bowsprits, rigs and heights are guesses.
3. **`claude/t08-stenpiren-steps`** (row 219, T08's part). Seven sign posts at their places, three flagpoles, lamp mast, green pillar, banded stone on the pier's southern edge. Built and seen (bands and posts right). Open: a look at the green pillar close up (camera `pillar` in `pause/r75`), review, the edge's inner piece from (-582.3,100.3) to (-583.9,106.7) and on is still plain concrete, docs/reference/stenpiren.md, credits line, before/after, run-all.
   - Not done: the five steps up to the terminal. They need the ground round the hall about 0.7 m higher (an estimate), with quay, tram stops and road: a job for the terrain, not for this file.

## After that
Rows of worst-first.md: 308 (twelve fingers at Eriksberg's dock jetty), 284 (Kuggen's slate roof), 179 (pool too turquoise: `POOL` in harbour-pool.js), 243 and 244 (cranes); then T08's lines in `docs/reference/from-above/*.md` and `docs/found/t08.md` (two ponds not level).
`pause/state.md` is the whole log. Pictures: `ROOT=<worktree> Q='&t=13' MAT=1 WAIT=20 ./shots1.sh OUT spec.json key`, about 2 minutes each, never two at once.
