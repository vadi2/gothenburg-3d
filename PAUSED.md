# T40, paused on 31 December 2026, 12:20 UTC

Delete this file and the folder `paused-t40/` before any PR. No PR of T40 is open; no timers or programs are left running.

## Done, waiting for tests: round 2, branch `claude/t40-moat-east` (`cb780bad8`)
Packhusplatsen 4, Köpmansgatan 4 to 6, Smedjegatan 3 and 6, Postgatan 3 and 3 B, Drottninggatan 75 and 77, Kungsgatan 10 (the "castle"), Kapellplatsen 1 and more, after photos.
Reviewed twice and all findings repaired, pictures looked at, `main` merged. **The full test run was stopped after about ten minutes for the pause** (no failure until then), and smoke has not run on this commit.
Next: check for conflicts with `main`, `node tests/run-all.mjs`, then `npm run build && npm run smoke`, then the PR. Its text with three pairs of pictures is `paused-t40/pb52.md`: fill in the lines TESTS and SMOKE.

## Written, never built or looked at: `claude/t40-moat-west` (`7f1c1100b`, stands on round 2)
`src/buildings/districts/inner-fronts.js`: the old bank Södra Hamngatan 19 to 21 (-109,150), Östra Hamngatan 41 to 43 (112,280), Östra Larmgatan 20 (252,276). Notes and histories are written.
Measured with a script only: the drawings are attached to the right walls and stay below the eaves. Next: build, pictures from the street and from above, own review, PR after round 2.
Unsure: the colours of the bank (its photo is black and white).

## After that
- About 130 ordinary houses inside the moat have no look of their own: `paused-t40/checks/nolook.mjs -450 330 60 560 150` (some in its list are landmark models, so search `src/` first). For example Kungsgatan 17 with Magasinsgatan 11 (-268,399), the office block (64,150), and the blocks around (-208,411), (-232,334), (38,323), (206,262).
- Vallgatan 21 to 25 (-22,393) is one outline for several houses: left out, positions and heights too uncertain.
- The rest of the Örebrohus block (345,-892) to (372,-870), north negative; Vasagatan 30 (-95,990); Vasaplatsen 8 and 10; Kristinelundsgatan 5; Kungsgatan 6 A (-561,462); the grey granite house beside Regina (-375,520).
- `docs/found/t40.md`: the low building missing in the yard (503,946); the lowest windows of Otterhällan's oval house.
- `docs/reference/from-above/middle.md`: 16 lines left under T40. `worst-first.md`: rows 254, 312 to 318, 322, 354, 357 to 359; look whether 361 to 369 name T40.

## The tools in `paused-t40/`
Written for one scratch folder, with its paths inside: adjust them. `shw.sh` takes pictures, `getks.py` fetches photos of the National Heritage Board (reference only, never into the repository), `orto52.py` the city's aerial photo, `vz.py` heights.
`checks/n.mjs` and `t3.mjs` list what is drawn on a wall, what covers a passage and what flickers; `diff.py` shows which houses a data script changed.
Wikimedia, geologiskaforeningen.se, skydb.net, hemnet.se, booli.se, gamlagoteborg.se and other sites refused automated reading: leave them alone.
