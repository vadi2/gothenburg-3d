# T26 (photographed materials): paused 31 December 2026

Paused at the coordinator's request, because of the weekly limit. **Before a PR delete this file and the folder `pause-t26/`.**

## Done
- On `main`: #2791, #2809, #2826, #2855 (rounds 69 to 72). No PR of T26 is open.
- Round 73, not on `main`: `src/features/landmarks-river.js` only. The same commits are on `claude/t26-river-landmarks`, without these pause files.
  - Both levels: no streaks and no grime on the walls of the river landmarks (opera, Feskekôrka, Läppstiftet, Viking).
  - Standard: their glass mirrors the photographed houses of `src/buildings/houses-across.js` instead of a stepped, drawn skyline. Cinematic's glass is as it was.
- Checked: types; the build before the last commit, which changes only a comment; pictures in Standard (all 9 views) and in Cinematic (4 of 9: Feskekôrka three times, the opera from the south), nothing wrong seen.
- Reviewed by one agent: no bug, one comment that was out of date, put right.

## Not done
- Cinematic pictures of the other five views, a picture at night, frame time against `main`, all tests.

## Next
1. From `claude/t26-river-landmarks`: a night picture; frame time (`pause-t26/time54.mjs`) on Feskekôrka and Läppstiftet against a build of `main`.
2. Merge `origin/main` once, build, commit, `node tests/run-all.mjs`, then the PR with its line, the smoke pictures described, and these pairs:

**Before | After** Feskekôrka, Standard, 19:15
![Before and after: Feskekôrka, Standard, 19:15](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t26-river-landmarks/20261231103127-5545.jpg#at=-538,686)
**Before | After** The opera from the south, Standard, 13:00
![Before and after: The opera from the south, Standard, 13:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t26-river-landmarks/20261231103130-5613.jpg#at=-205,-372)

3. After that: `docs/found/t26.md` (one line, the dry-dock stair, put off), then the materials that look least like a photo from the saddle, on the best known streets. Universeum's glass mirrors a street though it faces a wooded hill.

## Tools
`pause-t26/`: `shoot54.mjs <built tree> <absolute prefix> <quality> <absolute views.json> [names]` takes pictures, `time54.mjs` (same arguments) frame times, `grid.py` a sheet of them.
`ab55.sh` holds the path of the old scratchpad. One picture run at a time: two are killed for lack of memory.
