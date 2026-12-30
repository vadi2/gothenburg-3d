# T24, paused on 30 December, 09:35 UTC
This branch is `claude/t24-standing-trains` plus this file and `paused/`. **Delete both before a pull request.** T24's subject: highways, ramps and railways on land.

## Done
- The Central Station's platforms, red roofs and buffer stops: #2597, on `main` (squashed as c12e33576). Its run of all tests on `main` was still waiting to start: look at it once.
- Here, not on `main`: trains that stand at those platforms. `src/features/standing-trains.js` (order 9.5), `tests/standing-trains.mjs`; in `train-platforms.js` the buffer stops also carry `line, m`.
  9 trains, 38 cars, three kinds (regional, grey with a black rubber front, express), 2600 to 3900 triangles a car. Types: no faults.
- The test ran once: all right but "none into a roof" (11 places). That was the test's mistake, it took a car for a square box: measured, the roofs only reach over the outermost edge of a car, 4.45 m up or more, where the body
  is far lower. The check now follows the round shape. **It has not run since.**
- Seen in the game at 19:15: from the platform, from above, and along the tracks. The trains stand well between platforms and roofs.

## Next
1. This branch still has the commits of the platforms, which are on `main` as one: merge `origin/main`, and in a conflict in the platforms' files keep both `main`'s text and `line, m` of the stops. Then `npm run build`.
2. `node tests/standing-trains.mjs`.
3. Pictures not taken yet: the three fronts from close by (`sn1` to `sn6`), and the night (`sn4`, `cp2`, `cp7` with `T=22.75`). `node paused/shoot.mjs "$PWD" <folder> sn1 sn2 ...` (about 4 minutes to load, at most 8 views a run),
   then `python3 paused/grid.py <folder> sn1 sn2 ...` puts them in one picture (needs Pillow). A view is `[x, z, distance, yaw, pitch]`.
4. Repair the worst. Compare with real photos: the express has a dark glossy nose with a silver wedge from the side; the grey train's front is a thick black rounded frame with a small window, two red lamps under it and the coupling below;
   the blue and white one has a blue band over its windows and blue doors. No names, numbers or marks. Panes are one flat dark tone so far.
5. Load time and frame against `main`, credits if a new source is used, review (`review-own-change`), merge `main`, `node tests/run-all.mjs`, pull request. "Before" pictures: `main` as it is now, views `cp2`, `cp7`, `nr1`.

## Then
- Lundby (branch `claude/t24-lundby-tracks`, claimed, no commits): between Lundbyleden's guard rail and the single track, and between that and the tram, the game has dark asphalt with bushes at (-1140,-880). On the aerial photo: one overgrown
  track with withered grass and ballast south-east of the road, shrubs, a broad grey-pink strip of gravel, then the tram. Views `nr3`, `nr4`.
- Platforms not looked at yet: Gamlestaden, lines about (2189..2239, -2079..-2305), partly on a bridge; Mölndal (3053..3106, 5512..5772).

## Seen, not repaired, and not written down elsewhere (x, z)
- A ramp ends in the air at (1578,-1377) and (1551,-1405). On the photo it goes under the motorway bridge and joins the loop at (1575,-1410).
- Holes in motorway decks: (1365,-1290), (1385,-1282), (1500,-1300), (2202,2520).
- Marshalling yard (4040,-2275): 40 empty tracks, no wagons; a track is missing at (4080,-2432). Goods yard without trains (150,-1920).
- Tracks lie on lawn: (2290,-2690), (2250,-2900), (2260,-3450), (2290,-3795), (2320,-5050). A gap in a track (-5907,737). A stub of railway (-419,-2446). An unused track (565,-1640).
- A lane that is not on the photo: (1541,1762) to (1605,1695). A ribbed roof over the tracks (-4251,3531).
- Ramps or a bridge missing: (975,-2715), (995,-2612), (1100,-2680). A white wall across lanes (1661,-868). Dark green stripe (1684,-830), (1729,-1035).
- Railway bridges: end at (1385,-845); should be lattice (2090,-2095), (1658,-1188); viaduct (1945,-2640). Stub of a bridge (865,-2157).
- Steel joints (-2888,1408); railing at Falutorget (888,-1046); island (-1325,671); footbridge (2985,4522); guard rail before a door (1681,968); blob of lawn (570,-790); shards of paving (-1190,1490); crack in grass (804.9,-2190.1);
  a triangle in the lines at the Tingstad portal; planters (2060,-1590); mast for wires (1603,-765); ramp at the gore of Mejerigatan (2235,2461); no rail in the median about (2120..2150, 2040..2050).
- Kerb lamps beside ramps cannot take the first place (`sky-hung-lamps.js`).
- The lines in `docs/found/t24.md` stand as well.
- `red-crossings` failed several times in full runs because something in traffic covered the crossing; the test now hides traffic and looks more often. `animal-park` failed once on 30 December and passed when it ran again alone.
