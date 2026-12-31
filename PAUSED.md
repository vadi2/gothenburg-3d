# T39, paused on 31 December 2026

Majorna, Masthugget, Kungsladugård, Sandarna. **Before a pull request delete `PAUSED.md` and the folder `t39-pause/`;** this branch holds nothing else.

## Done
Everything up to #2850 (railings on walls) is on `main`. Broströmska stiftelsen, Kungsladugårdsgatan 17–27, is finished and reviewed on `claude/t39-brostrom` (e683f3561, `main` merged in). Its full run on 31 December: 215 of 216 passed. Only `parked-cars` failed, and it failed the same way on `main` (`src/yards/near.js` line 15, `import.meta.glob` outside the build, since #2852 and #2853 met).
So there is no pull request yet. When that is repaired on `main`:
1. Merge `main` into `claude/t39-brostrom`. It conflicts in `docs/found/t120.md` (keep the lines of both sides) and in `src/features/shops.js` (the list `BARE`: keep both sides, with 'brostromFront' and 'brostromBack').
2. Run all tests, then open the pull request with `t39-pause/r32top.md`, `r32ph.md`, the review (two rounds, seven faults found by measuring, all repaired), the line of the tests and the footer.

## Next, in this order
1. **Kungsladugårdsskolan** (-2700,2480): paler ground floor, entrance towards the pool, low part of about 1970, animal reliefs over the doors to the yard and round-arched windows in the middle (city museum, conservation programme vol. 1 part 2, PDF pages 77 and 81), about 18 log stumps in a ring round (-2714,2507), 4 m.
2. **`docs/found/t39.md`**, all that is left there; Vagnborgen's name (-2433,1440), Standaret's emblem and long dormer (-2314,1478), the long brown house (-1841,1225), Stigbergsliden's panels and open balconies at the square (-1850,922) are known places.
3. **`docs/reference/from-above/`**: `west-east.md` (gangways (-3125,1322), wall of the terminal (-3025,1350), rock knolls (-2850,1870) and (-3060,2480), kerbed road (-3963,2430), gardens (-2280,2850), villa (-2482,1250), castle ruin's canopy (-3535,1895)) and `middle.md` (roof shadows (-1440,990), hilltop (-2015,1710)). T48's: (-3880,990), (-3738,1412), (-3803,1405), (-3770,1465).
4. **Older finds:** roof (-2600,2491) dark grey; (-2980,1597) low dark saddle roof; pavilion (-1242,981); tiles (-2961,1871); seams (-2100,1909); school (-2317,1322); Ärlegatan 7, 9, 11 too orange; balconies of Haråsgatan and (-1774,1569); outlines (-3438,2796) and (-3372,979); parking house before the gateway (-2794,1553); Bangatan's old house (-1848,1185); pergola (-3453,2345) and on the hall by Kronan (-2435,1140); solar cells (-1870,960); corner of Vattugatan (-1499,1303); towers (-3490,991) should be 43.8 m; granite busts on the museum's lawn (-2046,904); sheds (-3341,1992), (-3365,2019).
5. Compare the eaves in the city's base map (`t39-pause/lines3d.py`) with the game's heights for more steps and missing tall parts: that is how Broström's two heights and its round tower were found.
6. Lines for `docs/found/t120.md`, addresses still to be looked up: Stigbergshuset, Dalheimers hus, Elverket on Chapmansgatan (1926), Bangatan 22 (1934) and 9–17, Olsonska gården.

## Good to know
- Game height is the real one above the sea less 2 m. Outlines of the survey lie about (0.7, 1.3) m off the game's.
- Tools in `t39-pause/`: `shots.mjs` and `go8.sh`/`go9.sh` (types, build, pictures, one sheet), `ae.py` (aerial photo with a grid), `lines3d.py` (roof edges with heights), `ground.mjs` (game ground along a line), `one.mjs`/`pre.mjs` (build a look without a browser), `wind3.mjs` (faces that look the wrong way). Their paths are of the old machine. `state.md` is my log.
- No second browser or build beside `run-all.mjs`: the memory runs out.

## A note for T22 that never got onto main (30 December; look first whether it still holds)
- `clue-hunt`, "a clue far away is only offered null": fails about every other time, also on `main`: on 9f9641b32 one of two runs alone failed, on 6057e218f (a branch of T39 that does not touch the clue hunt) three of four (30 December). The step before clicks `#clue-hunt-toggle`
  to switch the game on again; `update()` in `src/ui/clue-hunt.js` shows the card only in the next frame, and the test reads it at once. Waiting there until the card is visible should do. (T39, 30 December)
