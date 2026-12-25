# Notes for whoever works on the renderer (T27)

## Decision: WebGPU, one C++ code base, compute shaders only
- **WebGPU rather than Vulkan.** The same C++ and WGSL runs on Linux through wgpu-native (Vulkan underneath) and in a browser
  through Emscripten. The owner can open a link instead of installing something. Price: no hardware ray tracing in the
  browser. wgpu-native has a ray query extension that a Linux build could use later; the traversal is one function (`trace`).
- **Path tracing for everything**, first hit included. One algorithm gives soft shadows, bounce light, mirrors in windows and
  water, and light from lamps. The reference mode and the live mode are the same code with different sample counts.
- **Own hierarchy** (`src/bvh.cpp`): two levels, eight children per node, 80 bytes, after Ylitie et al. 2017. `gbg-test`
  compares it with trying every triangle.

## The parts
| | |
|---|---|
| `tools/export.mjs` | takes a place out of the running game: raw meshes, instances, trees |
| `tools/compile.cpp`, `facade.h`, `tree.h` | dump to `.gscn`: real windows, sills, cornices, grown trees, named materials |
| `tools/people.mjs`, `winter.mjs`, `people.h`, `fetch-people.sh` | Rocketbox people: 4 poses and 16 steps of a walk each; `winter.mjs` sews coats, collars, scarves and hats around them for every pose |
| `tools/garland.h` | garlands with lit hearts across a street, from a line `garland` in `shots/*-street.txt` |
| `tools/plants.h` | skimmia in the plant boxes of the cafés, one twig where the game has a leaf |
| `tools/wear.h` | manholes, drains, patches, cracks, tar seams and leaves, where the game draws them |
| `tools/stroll.h`, `src/crowd.cpp`, `shaders/crowd.wgsl` | people who walk about: free ways found when the scene is made, bodies bent and their trees refitted on the graphics card each frame |
| `tools/film-scenes.sh`, `film-join.py`, `film-sound.py` | the film: its scenes, one file out of all shots, a soundtrack made in code |
| `tools/place.py`, `shots/*-street.txt` | who and what stands where, written along a street, turned into `--extras` for `gbg-compile` |
| `src/sparks.*` | fairy lights: points drawn exactly after tracing, since rays would hit them only now and then and flicker |
| `tools/fetch-assets.py` | materials and skies from Poly Haven (CC0) |
| `shaders/pathtrace.wgsl`, `material.wgsl`, `trace.wgsl` | light |
| `shaders/film.wgsl` | lens and film: glow, streaks, ghosts, halation, colour fringes, AgX curve, grain |
| `shaders/live.wgsl`, `src/live.cpp` | live mode: history, noise filter, anti-aliasing on 1 ray per pixel |
| `src/render_main.cpp` | stills (`gbg-render`) |
| `src/viewer.cpp`, `web/` | window on Linux (`gbg-view`) and web page, one source |
| `src/flight.cpp`, `shots/` | camera paths and still positions |
| `tools/pack-web.py`, `pack-linux.sh` | the two downloads; `.github/workflows/renderer.yml` puts them into the release `renderer-latest` |

## Things that cost time to find out
- Storage buffers may be limited to 128 MB (the default of WebGPU, and all of lavapipe): 36 bytes per triangle, so about
  3.7 million triangles. `--detail`, `--mid` and `--reach` of `gbg-compile` trade them.
- The game hands trees to the graphics card only where the camera looks: the exporter lifts the camera to 300 m.
- Half-precision texture coordinates run out of precision after a few dozen repeats: large surfaces use world coordinates.
- The browser's shader compiler wants brackets where `*` or `<<` meets `^` or `|`, and reserves more words (`from`). `tests/shaders.mjs` checks.
- Chromium without a graphics card shows WebGPU canvases only with `--use-angle=swiftshader --disable-vulkan-surface --use-vulkan=swiftshader`,
  and even then screenshots miss them: read the canvas with `toDataURL`.
- Terrain comes up through streets in the dump: `compile.cpp` cuts it away under them.
- A sun below the horizon still cost a ray per bounce. `options.cpp` switches it off.
- The site's address ends at its own domain over plain http, where browsers have no WebGPU: `web/film.js` changes to https.
- Release files on GitHub cannot be fetched by a web page (no CORS).

- An `extras` entry without a name matched the game's unnamed far landscape: one copy per person, and half the speed. Check
  instance counts when a scene is slower than it should be.
- The game loads shops, trees and lamps after its start; on a busy computer that takes longer than 300 steps. The exporter waits for them.
- Four fifths of the windows of a city are far away. As single panes they took 460 000 triangles; a row is now one strip, and
  `cutoutOpen` (`trace.wgsl`) lets rays through between the windows. That paid for fine house fronts up to 90 m.
- Light from lamps in the haze (`lampHaze`) picks the point on the ray in even angles as seen from the lamp: nearly free of noise.
  It is added before the ray's light is dimmed by the haze: afterwards, the glow in front of far houses and the sky is lost and the houses look brighter than the sky.
  Fog for a street at night: `fog .032 fogheight .02 envscale .05`. For a morning by the river: `fog .005 fogheight .035`, sun behind something thin.
- In the viewer, cars with a speed drive round a loop for ever (`loop` in `shots/avenyn-street.txt`, `rounds` in `tools/compile.cpp`); all have the same
  timetable (`Actor::gone`), so they never meet. Their headlights are sorted into the cells of the lamp grid for every picture (`Renderer::drive`).
  The compiler prints what stands in their way. The film (`--moving`) sends them straight on instead.
- 1 - cos of a small angle is 0 in 32 bits. Headlights 300 m away therefore got an endless brightness and lit half the city; `capOf` in
  `pathtrace.wgsl` does it without the loss. White light without a source in the picture: switch lamps off (`lights 0`) and compare first.
- The game changes how it marks surfaces. `glass` below -3 is a photographed material (`landmarks-river.js`); read as metal it was black.
  When something is black or missing, look at the same view in the game first.
- The game hands moored boats to the graphics card only where the camera looks, like the trees: `export.mjs` remembers them from high up.
- `export.mjs` holds the game's clock at 19:15 (`t=19.25`) and waits up to four minutes for trees and lamps: the city takes over 90 seconds by now.
- Trams near the camera have a saloon, glass and small parts only within 38 m: `export.mjs` writes these parts as patterns with a count of 0, and
  `tram <x z heading m/s share of seats taken>` in a file of extras (`wholeTram` in `compile.cpp`) builds a tram with passengers, lamps and sign from them.
  Its passengers are pose 20 of `people.mjs`, on a seat 44 cm high.
- Behind shop windows (`shopRoom` in `material.wgsl`) stand photographs where the game has them (`public/cinematic/shops/rooms.webp`, exported as
  `shop-photos.jpg`), else drawings. In front of these, people and tables: they really stand 33.2 m below the pavement, and `shop()` in
  `pathtrace.wgsl` lets the ray go on there. `compile.cpp` puts them behind panes less than 45 m from the focus line (bit 9 of a pane's number).
- Shops without a photograph are built (`tools/shopfit.h`): shelves, goods, counters. They stand on their own level below the panes (33 m, photo rooms 43 m),
  so that the walls of one never show in the next. Nearest first, until 170 000 triangles are spent. `SHOPS=1 gbg-compile ...` lists them with their positions.
- What the game shows only close by is hidden during the export, which looks from high above: `export.mjs` has to switch it on (tables of the cafés).
  What it shows only at certain hours is always in the dump: `compile.cpp` has to leave it out (the "Stängt" cards).
- `scene.json` has `tables`: every café table with its seats. `compile.cpp` leaves out the game's box chairs there and puts chairs of `tools/chairs.h` (cane, steel), blankets,
  cups and candles in their place. Guests cost about 19 000 triangles per person and pose, however often they are used: keep to a few different ones.
- Wooden houses near the focus line have real boards (`facade.h`), lapped or upright with battens by the house's seed. `WALLS=1 gbg-compile ...` lists the walls within 40 m.
- Windows in December: candle arches and paper stars are drawn by `advent()` in `pathtrace.wgsl`, 11 cm behind the pane, when `night` is above 0.3. They cost no triangles.
- `pack-web.py` takes the start page's backgrounds from `gallery/`: when a picture there is replaced, change the list.
- Hair and skull above a hat's rim are left out when compiling (`people.h`): they poked through the wool.
- Knitted hats start two fingers above the brow bones, not a fixed length below the top of the head: hair is high on some. A scarf may not reach further out than the
  collar over it (`inside` in `winter.mjs`). The photographed knit has 130 stitches per repeat: 1.4 repeats per metre gives stitches of 5 mm.
- Room photos can show real names. `shopPhoto` darkens the one that was found; look at a photo at full size before adding it.
- Snow: `snow 0..1` lies (`settle` in `pathtrace.wgsl`: whatever is level and has open sky above it), `flakes 80` falls, `trod x,z,dx,dz,half width` is where
  people have walked. Those work with every scene. `gbg-compile --snow <m>` also builds ridges on sills, ledges and garlands (`drift` in `geo.h`).
- A list of viewpoints (`shots/<place>.txt`) needs all settings on every line; only camera paths know `all`. Without them the viewer opens at 0,0.
- Footprints (`tracks` in `pathtrace.wgsl`) cross every surface marked `F_GROUND` under untrodden snow; they fade out where a pixel is wider than 5 cm.
- Lamps for a floodlit statue belong inside its basin, for a wall 12 m before it and close to the ground: from further off they shine into the picture.
- Bronze has no photographed layer with streaks: with `rust` on it Poseidon looked carved from driftwood.
- Falling snow is a grid of flakes that sinks through the city. Stills trace them (`flake`); the live picture draws the same flakes after its smoothing over time (`flakes` in
  `sparks.wgsl`), which would swallow them. Change both together.
- `pow` of a number a hair below 0, such as sin(pi), is not a number: ridges lost their fronts. `max(..., 0)` first.
- Exposure is measured once per shot. A piece of a film shot that starts later renders frame 0 first and measures there, else brightness jumps at the seam;
  `film-join.py` also levels out seams of older pieces.
- The fish hall (`tools/fishhall.h`) is really there inside: roof, counters, lamps and customers stand 62 m below, and a ray through its panes goes on there
  (shop level 10 in `path()`). `shots/canal-street.txt` has the flood lamps on the gable: wide and weak, a narrow one draws a hard circle.
- Bridges and quays come from the game as one mesh; the alpha of its colour says what each triangle is (`bridges/bridge-structure` in `compile.cpp`). Water has its
  kind in the red channel: canals are calm and mirror the houses, the river has waves.
- Snow and streets: what cars drive on (`F_ROAD`) is mostly bare, unless the shot has a `trod` path. Trees are full models at every distance: far ones share the models of the near ones (`--trees 1`, the default), which is cheaper than a second, simpler set. With fewer twigs (`--trees .4`) a hill of bare trees looks like a hill of poles.
- Smoke: `gbg-compile` finds the chimneys as small level tops of the houses' walls and puts a box on one in sixteen; `smoke()` in `pathtrace.wgsl` steps through it.
  `smoke x z  height length` in a file of extras adds one, for the heat plant. Rays stop at it only when `smoky` is set: seen directly or in a mirror.

- The ship at night: `lights` and `floodat` in a file of extras take absolute heights. A bulb is drawn after tracing (`sparks`), hidden when anything stands more than 6 cm
  before its centre: a bulb with a larger radius than that hides itself. Stains and dents on a hull (`M_PAINT` with `F_WET`) run along one of eight fixed directions, or they jump from plate to plate.
- Live picture: `gbg-render --live 24 --step 0` shows what the viewer makes of 24 frames (`--step 0.1`: the camera slides, people and cars move in both). Compare it with a still of 48 rays.
  History is trusted fully only while camera and things stand still (`still` in `resolve`); trusting it more in motion leaves trails behind lamp posts. In mirrors, rays that are far
  brighter than their surroundings are shared with 7 x 7 pixels (`variance`), or every lamp in the water becomes loose sparks.
- The live picture is traced small and shown large (`Live::show`): `resolve` in `live.wgsl` puts each frame's rays, which are all shifted alike (`jitter`), where they belong in the
  finer picture. A change of the traced size keeps the picture; `reset()` only for a cut to another place, since it starts from noise. To see it without a window:
  `gbg-render --live 36 --every 12 --step 0 --size 480x200 --show 960x400 --exposure 1.6` writes the last 12 frames; compare neighbours for flicker, with `--step 0` and `.05`.
- Fairy lights and lamps remember how much of them showed (`shows` in `sparks.wgsl`), by their number in the list: keep the order of `beacons()` the same from frame to frame.
- In a film the same lights are remembered over some five pictures (`--remember 5`) and each is drawn as a dot of .8 pixels. A sharper one changes shape with every pixel it passes: measured at Avenyn, .55 blinked twice as much.
- That memory is for twigs only: when the nearest thing before a light is an actor (somebody walking, a car), the light is gone at once and its memory stays as it was. Before, lights shone through whoever passed a lit tree (run 51543410571). The live picture does the same (`passing` in `sparks.wgsl`),
  except for lamps on cars and trams, which sit on the actor itself, and with clear glass: a tram's window hides the lights behind it live, in a film it does not.
- `gbg-compile --guests 1` to `4` seats the café's guests in another order, for when a window bar hides a head.
- Coats: a person's instance has a tint without alpha, which dyes only materials with `F_DYE` (the coat), so one character walks past in many colours (`coats` in `compile.cpp`). Folds are made in the
  coat's own texture coordinates (`creases` in `material.wgsl`) and walk along; creases that are too narrow look like drawn lines.

- `--moving` (films) lets people walk straight on without looking where: check the shot for walls in their way, as at Götaplatsen, where the cut starts later for that reason.
  `--living` (viewer) looks for free ways first.
- `height()` in `compile.cpp` gives the finished surface once the world is built (`trod`), so whatever stands on the ground is placed after that. The hills' own height is up to 13 cm off beside the streets.
- 128 MB per buffer is all that many drivers allow: 3.72 M triangles. The game's houses grow every day (landmarks went from 0.25 to 1 M in a night), so `compile.cpp` leaves out loose pieces of modelled
  houses that look smaller than `--small`, and runs again with less until the scene fits; a scene that cannot fit is an error. The self-test does not see this: start `gbg-view` on a fresh export.
- What belongs to the game's people (prams, tram passengers) must be skipped with them, see `skip` in `compile.cpp`. Look there when something odd stands in a street.

## Next
Weak: in the live picture a tram's window hides the lights in the trees behind it; the plant boxes have no earth and are closed with a board.
