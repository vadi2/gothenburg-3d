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

## Ideas for the downloadable version

Not for the browser version. Nobody works on these yet.

- **Tessellated ground.** Setts, kerbs and bark as real shapes, with outlines you can see from the side. WebGL has no tessellation
  shaders, so this needs another engine or WebGPU with its own subdivision. The browser version imitates the depth in the photo
  (`DEPTH` in `src/features/street-surfaces.js`), and the outlines stay flat. Heights: the shade in `setts-arcs-relief.webp`.

## Found by inspection

Flaws T25 saw when looking over the whole map, sorted by session, worst first, five at most for each. Look here at the start of
a round. Fix your lines before looking for new work, and delete each in the PR that fixes it. If a line turns out to be wrong, delete
it and say why in the PR. Coordinates are world x, z: open `?ride&x=..&z=..`. `node tests/city-sense.mjs out` writes every counted
place to `out/city-sense.json`; lower the limit there when a count falls.

**T02 (trees)**, with T06
- Avenyn (420,700), Standard, on the live game: the painted balls stand in for the photographed leaves for more than a minute on a machine
  without a graphics card, because `tree-leaves` waits in `ctx.later` behind the rider, slabs, bark, lawn and gravel, one at a time. Trees
  fill more of the picture than any of those: let the leaves go first, and make the stand-in darker and less like scales. Measure how long it
  takes with the processor slowed four times, not only here.
- `plant()` in `trees.js`: `taken` keeps only the last tree of each 4 m bucket, so a third tree can land on one it has forgotten: (-1423,4034)
  gets two in one spot as soon as the random numbers shift.
- `add()` returns before its random draws where something new stands, so one new wall on a mapped tree reshuffles every later tree in the city, and
  `thing inside another` in `city-sense` goes over its limit far away from the change. Drawing first, as is done for the bike racks, stops that.

**T24 (what stands in the lanes)**: `house in a lane` and `wall or water in a lane` in `city-sense` list every place
- (1880,1807): the portal of the railway tunnel stands in the southbound motorway, over half its width.
- (657,-868), (1500,-1432), (439,-662): stubs of wall across lanes that run together. `trenches.js` sets the depth by the distance from the
  mouth alone, so two sunk roads that already overlap still differ by 0.3 m or more, and each gets its own wall.
- (184,-712), (244,-583): a street on the ground meets a raised cycle path or tram ramp: a step of 0.8 to 1 m and a railing across the lane.
- (-3,2392), (-229,242), (-3886,764), (1131,2936), 62 in all: the usual width of a street is more than there is between the houses, which
  stand up to 2 m inside the lane. A width of its own (`w`) for such a stretch, measured from the walls, would do.

**T15 (shops)**
- (-920,-1187), (-194,-38), (-256,49): the shop door opens straight on to the carriageway, 134 places in all. Most are narrow
  streets without a pavement: check which ones are really wrong.

**T17 (bridges and quays)**
- (-604,112), the timber jetty at Stenpiren: where its pieces meet, handrails end in the air, two posts stand side by side, planks lie at
  two angles through each other, and edge beams stick up through the deck. A lamp post stands outside the railing, over the water.

**T24 (highways and railways)**
- (-2472,-323), (2262,2485): bridges with only 2 to 3 m of room over a street (`low bridge over a street`).
- (121,-616): Gullbergs Strandgata ends in nothing.
