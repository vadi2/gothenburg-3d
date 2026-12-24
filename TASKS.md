# Job board

Lessons copied from the Manhattan build ("Ride a bike through New York", Dec 2026):
**tiny jobs work best**, **agents build their own tester** (a robot cyclist hunting for places to get stuck),
and **a small team on one narrow, measurable mission** ("make it faster": 48 s → <20 s to first ride).

Each job is one agent session. "Owns" = the files it may create or rewrite freely.
Do **not** edit this file in your PR (22 agents would conflict on it) — the merged PR is the record.
The one exception is the list "Found by inspection" at the end: delete the lines you have fixed.

## Wave 1

| ID | Job | Owns | Done when |
|----|-----|------|-----------|
| T01 | **Terrain.** Gothenburg is hilly (Skansen Kronan, Masthugget, Ramberget, Otterhällan). Fetch Copernicus DEM GLO-30 tiles from the public S3 bucket `copernicus-dem-30m` (N57 E011, N57 E012), resample to a grid over the play area, write `public/data/terrain.bin` (+ json header). Feature sets `ctx.setHeightFn` (bilinear), renders a terrain mesh and hides the flat `ground` mesh. Smooth so streets don't look jagged. | `pipeline/build_terrain.py`, `src/features/terrain.js` (order 5) | Buildings/roads/bike follow the hills; screenshot from Skansen Kronan. |
| T02 | **Trees.** Overture has no tree points. Place trees procedurally: avenue rows along wide streets (Kungsportsavenyn, Allén, Linnégatan, Vasagatan — find them via segment names), clusters in parks/grass (`landuse`), none on roads/buildings/water. 2–3 low-poly species, instanced, deterministic seed. | `src/features/trees.js` | Tens of thousands of trees, < 5 extra draw calls, no FPS collapse. |
| T03 | **Robot rider (tester).** `tests/robot-rider.mjs`: N robot cyclists in headless Chromium using `player.autopilot`, steering along `ctx.nearestRoad` to random destinations across the map. Record every place a rider makes no progress for 3 s (stuck), gets blocked on a road (collider over a street), or falls into water. Write `test-results/stuck-report.json` + a top-N summary; add `npm run robot`. | `tests/robot-rider.mjs`, `docs/robot-rider.md` | Report lists coordinates with a cause guess; runs in < 5 min. |
| T04 | **Bike-share dock tester.** Visit all ~118 bike-share stations: each must be on/next to a rideable street, not inside a building or water, docks visible, and the bike must be able to ride 20 m away. Fix placement problems in `bike-share.js` (e.g. snap to sidewalk, orient to kerb). | `tests/bike-share-docks.mjs`, `src/features/bike-share.js` | 100% of stations pass; screenshot grid of 9 stations. |
| T05 | **Make it faster: load.** Only mission: cut wall-clock time to `__game.ready` and bytes downloaded. Ideas: binary/quantised layers instead of JSON, build meshes in a Web Worker, stream tiles near the spawn first. Measure before/after with `npm run smoke` (reports `wallClockReadyMs`) on 3 runs. | `pipeline/*` format code, `src/core/context.js` loader, new `src/core/worker*.js` | ≥ 40% faster to ready, no visual change. |
| T06 | **Make it faster: frame rate.** Only mission: higher FPS while riding. Add an FPS probe to smoke results, then: draw-call merging, frustum/distance culling of tiles, cheaper shadows, LOD for far buildings. | new `src/core/perf*.js`, tile/LOD code in feature files (coordinate via small edits) | ≥ 1.5× FPS in the smoke ride, no visual regression near the player. |
| T07 | **Facades.** Procedural windows/floors via shader (onBeforeCompile) on buildings, roof shapes from `rs` (gabled/hipped) where tagged, a Gothenburg look: *landshövdingehus* (stone ground floor + 2 wooden upper floors) for 3-storey residential blocks, brick/plaster for the inner city. | `src/features/buildings.js` | Street-level screenshots look like Gothenburg, not boxes. Load time within +10%. |
| T08 | **Landmarks A (river).** Low-poly hand-built models placed at real coordinates: Göteborgsoperan, "Läppstiftet" (Göteborgs-Utkiken), Barken Viking, Feskekôrka. Replace the auto-extruded footprint where they overlap. | `src/features/landmarks-river.js` | Recognisable from the fly-over. |
| T09 | **Landmarks B (hills & squares).** Skansen Kronan, Masthuggskyrkan, Poseidon at Götaplatsen, Gustaf Adolf statue, Domkyrkan tower, a generic amusement-park Ferris wheel near Liseberg (no logos). | `src/features/landmarks-city.js` | Recognisable from street level. |
| T10 | **Trams.** Gothenburg's tram network is its signature. Animated generic blue-and-white trams (no operator logos) running on the `rail`/`tram` segments, stopping at stops, bell sound hook. Trams are moving colliders for the bike (use `ctx.addPassRule` inversely or a dynamic check in `ctx.onUpdate`). | `src/features/trams.js` | ~30 trams moving, they don't drive through buildings. |
| T11 | **Overhead tram wires.** Catenary masts exist in data (`furniture.points.catenary_mast`); string wires between masts along tram lines + span wires across streets. | `src/features/catenary.js` | Wires visible along Drottningtorget/Brunnsparken. |
| T12 | **Boats.** Small ferries crossing Göta älv (Stenpiren ↔ Lindholmspiren), sightseeing boats looping Vallgraven/Stora Hamnkanalen (low enough for the bridges), moored boats at quays. | `src/features/boats.js` | Boats move on water only. |
| T13 | **People.** Pedestrians on footways/plazas, instanced, simple walk cycle (vertex shader), density by district. The Manhattan demo was criticised for its people — aim higher at low cost. | `src/features/people.js` | Hundreds of walkers around Avenyn/Nordstan, 60 fps budget kept. |
| T14 | **Traffic.** Cars and buses driving on car roads (not footways), simple lane following, stop at junctions randomly. Moving colliders for the bike. | `src/features/traffic.js` | Visible traffic on Södra vägen / Första Långgatan. |
| T15 | **Shops & signs.** Use `places` (category per point) to put shopfronts/awnings/signs on the nearest building facade, with **invented** Swedish-sounding names per category (bageri, kafé, cykelverkstad…). Never use real place names. | `src/features/shops.js` | Haga/Linné streets look lived-in at street level. |
| T16 | **Street details.** Zebra crossings (`crossing` points + segment direction), traffic signals, bollards, bins, post boxes, bike racks, bus-stop shelters — all instanced from `furniture.points`. Kerbs between road and sidewalk. | `src/features/street-details.js` | Close-up screenshots show crossings and kerbs. |
| T17 | **Bridges & quays.** Proper decks, railings and piers for bridges over Göta älv and the canals (segments with `br`), quay walls along water edges. Bike must ride over them; water stays blocked elsewhere. | `src/features/bridges.js` | Ride across Hisingsbron/Götaälvbron and a Vallgraven bridge without falling in. |
| T18 | **Sky & light.** Nordic sky shader, sun position for a Gothenburg summer evening, optional time-of-day slider (`?t=18`), light rain toggle, street lamps glow at night (lamp positions in `furniture`). | `src/features/environment.js`, `src/features/sky*.js` | Golden-hour screenshot. |
| T19 | **Minimap & places HUD.** Corner minimap (canvas 2D from roads/water), district name (Haga, Linnéstaden, Majorna, Inom Vallgraven, Lindholmen, Gamlestaden…) in the HUD, compass. | `src/features/minimap.js` | Minimap tracks the bike. |
| T20 | **Audio.** Procedural WebAudio: wind with speed, freewheel ticking, gulls near water, distant tram bells, starts on first user gesture. | `src/features/audio.js` | Sound toggle (M key). |
| T21 | **Touch controls.** On-screen joystick + sprint button for mobile/tablet, tap-to-land in fly mode. | `src/features/touch-controls.js` | Works in Playwright with a mobile viewport. |
| T22 | **CI + deploy.** GitHub Actions: on PR run `npm ci && npm run build && npm run smoke` (Playwright Chromium + SwiftShader) and upload screenshots as artifacts; on push to `main` deploy `dist/` to GitHub Pages (`vite.config.js` base path). Try to enable Pages via `gh api`; if not permitted, document the one click needed. | `.github/workflows/*`, `vite.config.js`, README deploy section | A PR shows a green check; `main` publishes a playable URL. |

## Wave 2 (after wave 1 lands — needs the robot rider)

| ID | Job |
|----|-----|
| T30 | **Unstick, part 1–4.** Each takes one quarter of the map (NE/NW/SE/SW), runs `npm run robot` restricted to it, and fixes the causes (bad colliders, missing bridges, data gaps) until its quarter is clean. |
| T31 | **Make it faster, round 2** (two agents, same mission as T05/T06 on the new, heavier city). |
| T32 | **Hisingen & Lindholmen pass**, **Majorna & Masthugget pass**, **Haga & Linné pass**, **Inom Vallgraven pass**: one agent per district comparing street-level views with its knowledge of the area and fixing what's off. |
| T33 | **Landshövdingehus classifier**: better height/style guesses from footprint shape, age and district. |
| T38 | **Close up.** How walls, people and cars look from 1 to 15 m: the wall surface (`facade-shader.js`, `wall-material.js`, `core/materials.js`), skin, hair and cloth, car paint, glass and rubber. Not which houses, people or cars there are. |

## Districts (since 24 December)

T39 to T43, T47 and T48 each make one part of the city **correct**: every ordinary house in it with the right height, storeys, roof, material and colour, checked
against photos. Who has which part: "Who builds which house" in `CLAUDE.md`.
T44 (heights and roofs from open data), T45 (street layout) and T46 (parks) do the same for one subject in the whole city.

## Ideas for the downloadable version

Not for the browser version. Nobody works on these yet.

- **Tessellated ground.** Setts, kerbs and bark as real shapes, with outlines you can see from the side. WebGL has no tessellation
  shaders, so this needs another engine or WebGPU with its own subdivision. The browser version imitates the depth in the photo
  (`DEPTH` in `src/features/street-surfaces.js`), and the outlines stay flat. Heights: the shade in `setts-arcs-relief.webp`.

## Found by inspection

Flaws T25 saw when looking over the whole map, sorted by session, worst first, five at most for each. Look here at the start of
a round. Fix your lines before looking for new work, and delete each in the PR that fixes it. If a line turns out to be wrong, delete
it and say why in the PR. Coordinates are world x, z: open `?ride&x=..&z=..`. `node tests/city-sense.mjs out` writes every counted
place to `out/city-sense.json`; lower the limit there when a count falls, but leave room (see `CLAUDE.md`).

- **T07** About 58 houses with a sloping roof in a district's table or in OpenStreetMap are built flat, whole rows of them on Karlagatan (2162,-263 to 2246,-493). In `planRoof` (`extrude.js`) the second try, which leaves out
  bays and notches, runs only for `pitched`, STONE and LANDSHOVDING. Tried in Node, not looked at: `(pitched || (rs && rs !== 'skillion' && rs !== 'round') || style === STONE || ...)` gives them a roof, also in
  Gårda and Gamlestaden (1563,576; 1745,-461; 2797,-2389). The build takes no longer.
- **T07** Houses that lie across the edge of the map data are cut (`CLIP` in `pipeline/build_city.py`): 47 are slices under 5 m wide, among them a slab of four floors 2 m wide by Långströmsgatan (-3972,-1826). Keep a house whole or leave it out.
- **T01** Streets steeper than 30 % since the laser-scanned ground (`street too steep`; `out/city-sense.json` has them all, two are under T24). Celsiusgatan (-3012,201), 61 %, and
  Bratteråsgatan (-3138,302), 40 %, dip into the cutting of Hamnbanan, which is a tunnel on the map there. Slottsberget (-2153,312) 56 %; Solhusgatan (3454,3423) 53 %;
  Björkedalsgatan (-3665,3701) 38 %; Amerikagatan (-1937,831) 31 %; Oscarsleden (-2887,1393) 31 %, below the bridges of Taubegatan.
- **T24** A slip road of Kungsbackaleden, mapped as a bridge from (1882,1801) to (2029,2019), has a deck only from (1925,1904) on: `findRaised` in `src/bridges/raised.js` leaves its first 110 m on
  the ground, which falls from 9.3 to 1.5 m within 16 m (81 %). Högsboleden (-1644,4054): 35 % on the ground just after its deck ends.
- **T18** Looking exactly north-east, south-west or north-west (45°, 225°, 315°), large blue and white shapes of the sky are drawn over the houses and trees. Seen in
  headless Chromium, Standard, `?t=14`, at -1606, 2350 facing 225°; pictures at other angles did not show it. Not checked on a real graphics card.
- **T13** A person more than 0.6 m off the ground at 2457,3558, in one of two runs of `city-sense` on the same houses (24 December, T41): it comes and goes with where people happen to walk. In the same way one stood in the wall of a house at -2528,1317, once in CI. Cause unknown; the check for walls in `people.js` ("The corner of a house may jut out") does nothing where the middle of the path is itself inside a wall.
- **T45** Linnégatan, -931,1033 and all along: two carriageways of 8 m, so that the kerb runs along the middle of the cycle path. In the aerial photo of 2025 each way
  has one lane, then a strip of trees and parked cars, then the cycle path of slabs beside the pavement.
  (13 trees, `tree crown in a house` in `city-sense`). They need another place on the pavement, or crowns half as deep.
- **T28** The city's base map (Baskarta, CC0) has about 200 km of surveyed hedges on this map; cemeteries and parks use 23 km of them. Most of the
  rest stand between houses, where the game places its own. `surveyed()` in `pipeline/cemetery_hedges.py` reads them all; `park-hedges.js`
  shows how to plant them (it does so for the parks only).
- **T40** Backaplan: in the city's aerial photo of 2025 the house at (-1130,-2297) covers only a corner of a hall, and the houses at (-1047,-2288) and (-1030,-2205) are missing.
- **T40** Ringön: three more houses that are gone in the city's aerial photo of 2025 and that #972 leaves standing: (843,-1565), (109,-1376), (473,-1867).
- **T08** Ringön, the shipyard by the floating docks (650,-1400): its five cranes (two level-luffing, three tower cranes) are missing.
- **T23** Skårs kyrka (2371, 1819) is a low barn with a hipped roof. Really a brick gable under a steep dark roof that comes down almost to the ground, a flat wing to the west and an open bell tower: a box of sheet on four white posts. See `docs/reference/skar.md`.
- **T07** `roof_colours.py`: in a corner of Skår (2490 to 2590, 2080 to 2120, and 2750, 2113) the aerial photo leans north, the script expects south, and black and brown roofs got the near-white of the walls below them. Set by hand in `districts/skar.js`; look for the same along other seams between strips: a colour far from that at the middle of the outline gives them away.
