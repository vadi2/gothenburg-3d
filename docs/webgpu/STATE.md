# The WebGPU renderer (T103): state
Branch `webgpu-renderer`, made from aef00d6d8, `main` merged on 30 December (up to 591b012ad). On `main` as an opt-in, `?renderer=webgpu`, by the owner's word of 28 December (pull requests #2332 to #2750); it is not the default, and further work goes on in this branch. The three.js game stays, as the picture to compare with and for browsers without WebGPU.

## Decisions (26 December)
1. **What one sees first is rasterised, the light on it is traced.** Not a path tracer for everything, as T27's. Tracing the first hit too would need every surface of the game again as
   code for rays, among them a house front of 1,000 lines. The graphics card draws 3 to 4 million triangles, the city in view, with exact edges and with the draw order and offsets that streets and parks rely on.
2. **The game's own shaders are translated, not redone.** three.js puts a program together on a WebGL context that only remembers texts (`glsl/fake-gl.js`), with our own ends in place of its lights
   (`glsl/chunks.js`): colour, normal, roughness, glow. `glsl/to-wgsl.js` turns that into WGSL. At Avenyn that is 202 programs, assembled in 0.12 s, all 404 texts valid. So all 87 files
   with shaders of their own work, and new ones from `main` too. By kind and by hand only: what must mirror (windows, water, cars) and what painted light on the ground.
3. **Rays see a simpler city:** triangles near the rider with one colour each, in a hierarchy of two levels, built in workers, coming and going as one rides.
4. From T27 carry over: the hierarchy's form (eight children, 80 bytes, `src/bvh.cpp`) and `trace.wgsl`, ideas of `live.wgsl` (history, filter), lamps in a grid, haze. Not: C++ and Emscripten
   (a second build for everybody, and the scene is in JavaScript), the export, `material.wgsl`.
5. The features keep `ctx.renderer`: three's own class on that context without a card (`stand-in.js`). Pictures they make for themselves (the ground from above, for grass) are drawn by `ground.js`.

## Parts and their interfaces
| Part | Files | Gives |
|---|---|---|
| core | `src/webgpu/index.js`, `device.js`, `layout.js`, `scene/` | reads the three.js scene, draws the surface pictures (`SURFACE` in layout.js) |
| shaders | `glsl/` | `toWGSL({ vertex, fragment })` |
| rays | `rays/` | WGSL `traceAny`, `traceNearest`; `setMesh`, `removeMesh`, `setInstances` |
| sky and film | `sky/`, `film/` | WGSL `skyLight(direction)`, `airBetween`; from light to the screen |
| light | `light/` | sun shadows, light from the sky and bounces, reflections, lamps, noise filter |

Rules for `src/webgpu/`: **never `import 'three'`**, take `THREE` from `ctx.THREE` (a second copy would miss the features' changes). WGSL in files of its own, `import text from './x.wgsl?raw'`. Imports relative.

**Unit of light:** sunlit white is about 1, lamplit pavement about 0.0002, a material's glow of 1.0 is `sky.glowUnit`. `FRAME.gShake` is y up, `film.shake()` y down.

## How to look at a change
`npm run build`, then `node scripts/webgpu/workbench.mjs` once (one browser for all, with OUR renderer; `--renderer three` for the old one; 75 s), then a copy of `scripts/webgpu/jobs/look.js` (one place), `jobs/tour.js` (several) or
`jobs/ride.js` (riding) with `node scripts/webgpu/job.mjs job.js --root <worktree> --out <folder>`: it draws with the worktree's code and takes the parts that have not changed from the running game (`parts`).
No graphics card here: pictures can be checked, speed never. After drawing call `scene.onAfterRender(renderer, scene, camera)`: until then the scene lacks its hidden parts. Chromium needs `--enable-features=Vulkan` beside the flags for SwiftShader, or asking a canvas for WebGPU ends its graphics process.

## Done
- `?renderer=webgpu` shows and loads the whole game: all 202 programs translated, textures, skinned and blended shapes, near and far copies as `perf.js` picks them.
- Traced sun shadows, light from all round with bounces, mirrors in the light pipeline; gathered over time and smoothed. Sky, clouds, exposure, smoothing, glare.
- `&bench` (`bench.js`): the same 900 m every time, Avenyn to Brunnsparken at noon, then figures with a Copy button; `&share=0.67` fixes the traced pixels. Route checked: 67 s, no bumps.
- Fewer pixels traced while the frame rate is poor (`pace.js`, moved by `core/perf.js`): 0.75 of the screen's per side in Standard, 1 in Cinematic, 0.42 at the least.
- Texts through `t()`, with their Swedish.
- **Roughness, metal and mirrors** by kind (`glsl/kinds.js`, `kinds.md`). `kind.b` is the share of mirror times its strength head on, times four. Mirrors are traced, kept over time (`light/mirror.wgsl`) and smoothed by roughness.
- **Night:** every street lamp of the city in a grid, an exact sum, one ray for the shadow (`light/lamps.*`); headlamps, tail lamps, trams and the bike's lamp, the 24 nearest (`light/vehicles.js`). Lamp heads dazzle.
- **Seen through:** glass, wires, nets, halos, spray, rain (`over/`, `over.md`).
- Programs are made ahead (`raster.warm`, `compileAsync`): none is missing at a new place.
- **Lost card:** the page comes back at the same place one level lower (`&level=low`), after the second time with three.js. So too when the card stops without a word: ten seconds on the way, or in a jump, with nothing finished, two minutes while the city is loading (`createWatch` in `pace.js`). Tried here in the built game with a card made silent: back at the same place, on the way and in a jump; when it stays silent while loading, with three.js.

- **Weather:** fog, falling and lying snow, rain, by day and night (`weather/`, `weather.md`); time panel (T) or `&weather=snow`. Looked at from the street and from the air at 12 and 23.
- **Speed test in a hidden Chrome:** `node scripts/webgpu/bench.mjs` after `npm run build`, no Playwright needed; tried here with the software renderer (it works; its times mean nothing).
- **The built game is not the source:** the build takes the indentation out of some shader texts. The workbench loads `src/webgpu/` as it is, so what `kinds.js` changes must also be looked for in a run of `bench.mjs` (its `said`).

## Measured on the Tuxedo (RTX 5090 laptop, mains, 1920 x 1080; all figures: issue #2100)
| | before (83c031a96): pictures/s, slowest 1 %, card, of it rays | now (877ca6a16) |
|---|---|---|
| Standard (0.75) | 66, 18, 14.6 ms, 12.6 ms | **82, 30, 10.7 ms, 8.8 ms** (without the limit below) |
| Standard, share=1 | 40, 10, 24.6 ms, 22.0 ms | 39, 19, 18.1 ms, 15.6 ms (with the limit) |
| Cinematic | 36 to 43, 7 to 11, 23 to 27 ms, 20 to 24 ms | 40, 23, 15.1 ms, 12.4 ms (with the limit) |

- **Rays:** the pieces of houses and shop fronts lay over one another (cut in the order of their list, up to 7 km wide): the sun's ray looked into 16 meshes, the one all round into 28. Now they are cut by place
  (`scene/casters/places.js`). Counted here at 480 x 270, steps in the tree per pixel, before and after: Avenyn sun 31 / 14, all round 61 / 27; Brunnsparken 28 / 16 and 54 / 29. Nothing is left out for lack of room
  any more (before: 205,000 and 618,000 triangles), on the card 33 and 50 MB instead of 60 and 66. Same picture. Measured: 30 % less time for the rays.
- **Stutter:** with the card behind, Chrome makes the page wait in `writeBuffer` and `writeTexture`, up to 0.4 s at a time. So at most **three pictures** may be under way, and a turn of the page that is left out is made
  up for as soon as one is finished (`landed()` in `stand-in.js`). Measured at 6f6e103f8 with the card held to 120 W (the laptop's quiet profile: not to be compared with the table), Standard, pictures/s, slowest 1 %, gaps
  over 50 ms: no limit 65 to 76, 11 to 22, 28 to 109; two 59 to 62, 21, 4; **three 72 to 73, 25, none**. `&bench&flying=2` tries another number, 99 none.
- **Light from all round from every second pixel** (`hasRay` in `light/common.wgsl`), in turns like the fields of a chessboard; the others take that of their neighbours on the same surface (`gather.wgsl`). The rays are now
  three passes, `rays: sun`, `rays: all round`, `rays: mirrors`, each with a time of its own in the bench.
  Measured at 92f13fed0 with the city of 27 December, card at 120 W, two rides each (pictures/s, slowest 1 %, card, of it rays, page's own drawing): Standard **68 and 73, 23 to 24, 8.6 to 8.9 ms, 6.6 to 6.8 ms, 8.6 to 9.3 ms**;
  `share=1` 65 to 66, 21 to 22, 12.7 to 13.4, 10.1 to 10.8; Cinematic **53 to 56, 26 to 28, 11.9 to 12.3, 8.9 to 9.2, 12.4 to 12.9**. In Standard the light from all round takes 4.3 ms, the mirrors 1.5, the sun 0.9.
  So in Standard the page's own drawing now takes as long as the card: fewer rays alone will hardly help there. Each ride bumps once, at 171.7, 343.8: into the
  post of a tram stop at 171.55, 343.38, about 1 m beside the way from 200, 375 to 165, 338. After 6ab8a4de6 that point was moved to 170, 338: rides from before and after differ a little.
- **People close by** had two faults. The dots over someone nearer than about 4 m are the game's own dissolving (`src/core/lens-fade.js` and others: a grain fixed on the screen), not the halved rays; the grain now turns with every
  picture (`gTurn` in `glsl/chunks.js`), so that the smoothing makes a veil of it. And their shaded side was nearly black, as rays began inside the boxes that stand for them: those are marked as closed bodies (bit 3, `rays.md`),
  and a ray from inside comes out. Seen on the Tuxedo
  at 67e48d4dd in 14 rows of pictures, day and night: no flicker, an even fine weave for 4 to 6 pictures, nothing slower (Standard 70 and 73 pictures/s, Cinematic 55 and 56). Left open: at night white specks for two or three
  pictures where a dark head dissolves before a brightly lit window; thin railings behind somebody who has just gone come back in pieces for a few pictures.
- About one picture in ten takes over 9 ms longer on the card, at random; a test page without the game did that too. Perhaps Chrome or the driver; not proven.
- **Nothing arrives late:** `renderer.settled(most)` also fills the rays' city, unseen, before the loading screen lifts and (2 s at most) before a landing or a jump. Cutting the houses at a new place costs
  about 0.5 s once; here a jump of 700 m was complete after 1.4 s. After a flight down from the air the walk starts anew, with the cuts already there.
- Tried in the built game (software card, 256 x 144, two minutes): no error, nothing that cannot be drawn, all patches found.
- The page's own work for a picture, 7.8 ms: preparing the draws 30 %, the game 22 %, matrices 10 %, the list 8 %. JavaScript 6.2 GB in Standard: far too much.

- **After a jump of the clock** (more than 2 degrees of the sun in one picture) the gathered light and the film's history are forgotten and the exposure follows at once (`turned` in `index.js`). Seen here from 12:00 to 23:00: right from the
  third picture on; before, the walls kept daylight on them and the exposure took some ten seconds.
- **The page's own drawing:** what stands at the origin (three quarters of the 630 draws) shares one block of numbers; whether something shines is looked up once, buffers are looked up only when they change. Preparing the draws takes a
  quarter less here in a ride, 2.9 to 2.2 ms, same picture; not measured on the Tuxedo. What is left in a ride here, middle values: matrices 1.8, list 1.2, `perf.js` 0.5. The list is short already (`skip-hidden.js`: 3,500 of 21,000).
- **Night:** the camera's white balance leaves the lamps more of their warmth (`sky.white`). What glass mirrored of lit things was 2,000 times too bright
  (`over_seen` in `over.wgsl` had left out `GLOW`): that burnt out the shop fronts behind the glass verandas.

- **6ab8a4de6 on the Tuxedo** (card at 120 W, two rides each): Standard 70 and 72 pictures/s, slowest 1 % 23 to 24; Cinematic 55 and 56, 27; the page's drawing 8.4 to 8.6 and 12.4 to 12.5 ms. Nothing gained that one could measure
  from the shorter preparing. The jump of the clock is right from the first picture on, the verandas too.
- **Evening and night, compared with three.js** at Avenyn, Kungsportsplatsen, Brunnsparken (and Haga), 19:15 and 23:00. Before sunset the air is hazier, the balance warmer and the exposure a third of a stop up (`golden` in
  `sky/index.js`): the road at Avenyn is 76, 69, 69 of 255 where three.js has 78, 75, 74 and we had 56, 57, 66. Street lamps now also light what is beside and above them, half as strongly (`SPILL` in `lamps.wgsl`): house fronts
  1.2 to 3 times as bright, still darker than with three.js; photos (`docs/reference/sky-and-light.md`) say that walls get darker upwards. The night sky is brown, not blue, as in the photos.
- **f5bb5d33e on the Tuxedo** (one ride, Standard, card at 120 W): 71.9 pictures/s, slowest 1 % 23.5, card 8.7 ms, rays 6.7, the page's drawing 8.5, no bump, no error. 19:15 at Avenyn and 23:00 right; Kungsportsplatsen at 19:15
  still darker than with three.js; **20:45 wrong:** a purple street, no lamp or window lit, a patch of orange haze.
- **Dusk repaired:** white balance by the height of the sun (`WHITE` in `sky/index.js`), lamps, windows and shop fronts stronger while it is light (`sky.lit`, 16 at the most, 1 at night), near haze lit by all the sky instead of the glow
  round the sun, the meter looks at the street more than at the sky. Here at Avenyn, the road at 20:45: 88, 77, 70 of 255 (warm grey, as with three.js); at 21:15 a blue sky, lit shops and lamp heads. Night as before (82, 63, 47 against 81, 62, 46).
  Weak: the lamps' pools on the ground hardly show at 21:15; dark vehicles in the shade are nearly black.
- **004a10a98 on the Tuxedo** (one ride, Standard, card at 120 W): 72.3 pictures/s, slowest 1 % 24.4, card 8.1 ms, rays 6.0 (sun 0.92, all round 4.12, mirrors 0.93), the page's drawing 8.7, no bump, no error. The purple is gone, lamps and
  shops are lit at dusk, 23:00 as before, Kungsportsplatsen at 19:15 like three.js (whole picture 128, 132, 131 against 130, 126, 120). Wrong: rain at noon too bright, whitish lamps at 21:15, trees mirrored in puddles like heaps of
  dark triangles, puddles with edges like sheet metal, fewer windows lit upstairs than with three.js.
- **After that:** the meter looks lower only near dusk in dry weather (`sky.low`); lamps, windows and glows have the night's warmth at dusk too (`sky_u.lamp`, a colour); crowns within 45 m are finer for the rays (`DETAIL`, `CLUMPS` in
  `scene/casters/trees.js`); puddles run out into the wet street (`shore_` in `glsl/kinds.js`).
  The page's own work: the rays' tree of moving things is kept and only made to fit again, anew every 15 pictures or when it has got a third larger (`before` in `rays/bvh.js`); things that have not moved for 120 pictures are looked at in
  every eighth only (`src/core/skip-hidden.js`, shared with the three.js game). Here in a ride: 1,600 instead of 8,400 objects visited for their matrices, 1.4 instead of 4.3 ms; the tree 0.3 instead of 1.5 ms. Not measured on the Tuxedo.
  Trams and traffic always count as moving for the rays (`drives` in `scene/casters.js`): after a pause they were taken for still and left their image in puddles and shadows for up to three seconds.
  Colours: our steep film curve made strong ones stronger still (a lawn's blue from 48 to 26). By day they now come out as they went in (`show.wgsl`; night as before), and grass lets no light through from below. The lawn at
  Kungsportsplatsen, 19:15: 104, 117, 68 (three.js 99, 105, 62; before 107, 124, 58).
- **6aefda55f on the Tuxedo** (two rides, Standard, card at 120 W): **78.4 and 83.2 pictures/s**, slowest 1 % 26.7 and 32.3, card 8.8 and 7.9 ms, rays 6.7 and 5.9, **the page's drawing 7.2 and 7.0** (8.7 before), no bump, no error. All rides since
  67e48d4d were between 70 and 73. Rain at noon as bright as it should be (116, 116, 113), colours at noon right, 23:00 as before. Every matrix checked in a ride of 3,283 pictures: the copies of walls that are drawn first (`depth-first.js`)
  stood at the origin for up to 7 pictures (drawn by three.js only), nothing else but a far tower's parts, 0.2 m.
- **After that:** those copies stand right at once; the shore of a puddle has no edge any more (`coated` and `around` in `finish.wgsl` were yes or no); crowns within 25 m have 2,400 clumps for the rays, and every tree
  shape stays loaded; street lamps are stronger between sunset and night (`sky.lit`): under a lamp at Avenyn, 21:15, here 161, 144, 126 (before 141, 125, 111).
- **6727a786e on the Tuxedo** (two rides, Standard, card at 120 W): 80.4 and 80.2 pictures/s, slowest 1 % 27.8 and 28.1, card 8.6 and 8.7 ms, rays 6.5 and 6.6, the page's drawing 7.0 and 7.1: the finer crowns cost nothing. Of 3,303 pictures
  no mesh was ever in the wrong place. Puddles right; 21:15 under a lamp 136, 119, 103 (three.js 153, 123, 100). Weak at 21:15: crowns beside lamps are brighter than with three.js (53, 57, 25 against 34, 36, 22; looked at again on 28 December: lit from the front by the lamp beside them, nothing counted twice, left so), and windows on the
  left of Avenyn that mirror the sky look lit too.
- **The stutter: a lost ray** (rays.md, "Lost rays"). On the Tuxedo one picture in twelve took over 25 ms at 80 pictures/s: "all round" or "mirrors" took 17.4 ms longer, 35.2 with `&bench&steps=12000` and 1.4 with `&steps=600`
  (then 83.4 pictures/s, slowest 1 % 36.0 instead of 27.4, 108 late pictures instead of 372). Single pixels in the folds of clothes had a normal that was not a number, and their rays walked all of their 6,000 steps. Counted here on the
  stretch with the most stalls, 1920 x 1080: 3 of 38 pictures before, none after. **ea58d3c6d on the Tuxedo** (120 W): no stall in more than 14,000 pictures. Standard 83.1 and 84.6 pictures/s, slowest 1 % 35.1 and 38.3, card 7.3 to 7.5 ms, rays
  5.3 to 5.4, 122 and 71 late pictures; Cinematic 60.7 (55 to 56 before), 28.6, card 12.4 ms, rays 9.4: there the page needs 16 ms for a picture, its features 4.6 and our drawing 10.9.
- **58e81fe0b on the Tuxedo** (30 rides, Standard, card at 120 W, middle values): 85.2 pictures/s, slowest 1 % 37.9, 74 gaps over 25 ms, none over 50, no error. Single slow pictures of "all round": 2 in 166,846 (64 in 66,553 before).
- **Open: a slow start in some rides,** 7 of those 30: what traces takes 4 to 6 times as long, back to normal in steps within 1.3 s. Not the trees and not new buffers (none moved in any ride). In all 12 cases seen, the card's memory clock fell within 2 s
  after the beginning, in none of the 30 other rides in their first 10 s; but it falls after the beginning, not before it. **Not the power limit either:** it came in 1 of 16 rides with `&share=0.5` too, at 85 W and both clocks up (2 of 16 as they are).
  **Counted** (f30705456, `&bench&count`, 20 rides, 3 with it): the same steps, triangles and rays as before, 7 times the time; hardly anything on the card's bus; each pass by itself, in steps of 0.2 to 0.3 s. So it is the card or its driver (620.85.02), not our data. Another card or driver would tell; the owner's to decide.
- **The start in a browser that does less than it should** (28 December: a visitor with Chrome on Linux and an RTX 4080 ended at "The city could not be loaded"; the cause is not proven, no such card here): a picture that the browser refuses to hand to the card (`copyExternalImageToTexture` throws, which ended in exactly that message when simulated) goes through memory, and any other fault of the start loads the page once more with three.js, the reason in the notice. `tests/webgpu-start.mjs` breaks the browser in eight ways.
- **One of these rides ended the card's work** (Tuxedo, 28 December, near 534, 811): "Graphics SM Warp Exception, MMU Fault" in the system's log, a program that reached for an address that is not there; one in well over 100 rides, no `lost`, a frozen picture. Which pass is not known.
- **What stops moving** no longer leaves the rays for some pictures (62d89c6cf, `rays.md`): on the ride of `&bench` here 15 times up to 1,272 things before, none now.
- **Trees** (29 December, side by side with three.js in the park): trunks near by were black, as the drawn one bends inside the straight one of the rays: that lets rays out now (a shell, `rays.md`). The shade inside a crown was counted twice, painted by
  the game and traced. Leaves near by have lost most of the paint (`glsl/kinds.js`). Trees from 34 m on (`WEBGPU` in `features/trees.js`; 22 with three.js; Cinematic: 52 in both) are pictures, and those know from Blender how much sun each spot throws back (`features/trees/cards.js`): that is used as it is, `kind.b` = 0.992 says so, and their rays begin
  outside their own crown (`outOfCrown` in `trace.wgsl`). Left crown at 12:00, dark, middle, bright (green, of 255): 16, 51, 86; three.js 26, 50, 80; before 8, 32, 75. In the shade leaves near by were 1.3 to 1.4 times as bright as the pictures behind them (Linnégatan 18:00, 31 December; of 255), as light from all round came through each leaf from behind, where the dark inside of the crown is: now a third of that (`finish.wgsl`), 1.2 to 1.3. Light through leaves for the rays' own crowns was tried: 1 to 3 % in the shade below, not worth its rays.
- **Shade beside the sun** (29 December, side by side with three.js at eight places): people, cars and trees in the shade were nearly black, as the film's curve leaves 2 of 255 four stops below middle grey. Now dark surfaces are lifted by up
  to 1.5 stops by day (`film/lift.wgsl`, sky-and-film.md) and the curve ends less steeply. The darkest twentieth of the picture: Majorna 11:00 19 to 50, Brunnsparken 16:00 8 to 34, the park at noon 8 to 40; middle and bright parts within 5 but for
  Majorna's middle (84 to 99), night as before. Views that lie all in shade (Haga 17:00, Linnégatan 9:00) were bluish and pale:
  the white balance now follows the light on what is in view (`light.fallen`, `sky.adapt`).
- **Black spots on rock and hedges** (29 December, Eriksberg and Liseberg): what is drawn lay a little inside what the rays see (rock 0.3 m under the hidden grass, a hedge 3.5 cm inside its simpler self), so no ray got out. Now a ray goes
  through a face that it meets from behind if it began less than 0.1 m under it, ground 0.8 m (`rays_behind`, rays.md). Six places looked at: no light where none belongs.
- **Clouds after sunset** (29 December, Heden 21:00 and 21:30) have shape: pink where they look to the west, grey-blue below; they were flat salmon patches (sky-and-film.md).
- **Rain without pale veins** (29 December, Kungsportsavenyn's upper end and Korsvägen): surfaces rougher than 0.45 have no image of their own and take the light from all round, mostly sky; the strip round each puddle shone with it, brighter than puddle
  and street. In rain all paving now has a film smooth enough (0.24 to 0.36) for a traced image (`glsl/kinds.js`); lamps draw long streaks at night. Cost: mirror rays for 51 instead of 39 % of the pixels in one view, time not measured.
  Under a coat (pane, paint, water) only the coat mirrors, and metal by its colour: both together gave a puddle at a low angle 0.67 of the light instead of 0.45 (`finish.wgsl`). So water and panes are a little darker at low angles, by day too; four dry places looked at.
- **Snow** (29 December, Slottsskogen, Kungsportsavenyn, Haga): crowns are rimed all through, their green dulled, with clumps of white; beside houses snow ends in wavy patches, no longer in 11 cm squares (`weather/snow.wgsl`).
- **Specks:** a pixel that chance left dark found no neighbour like it in the smoothing and stayed dark (`own` in `light/smooth.wgsl`): on a flat wall 0.54 instead of 0.90 % of the pixels after 14 pictures. All come right within 45.
- **Exposure by day** (29 December): a view all in shade stays a little darker than one in the sun, and the sky counts a third (sky-and-film.md). The middle of the picture, before, after, three.js: Haga 17:00 117, 96, 89;
  Linnégatan 9:00 106, 95, 69; Brunnsparken 16:00 123, 142, 169; Kungsparken 15:00 129, 136, 121. So too until sunset, more gently: Haga 20:00 127, 111; the wood in Slottsskogen 109, 98; Avenyn 129, 121. Views from the air, 19:15 and one nearly all sky looked at, too.
- **Light that only three.js' shaders painted** (29 December, at 23:00): gateways, the ground under tram shelters, Nordstan's indoor streets and the road tunnels were black, or nearly. Ceiling lamps of gateways and tubes of shelters are now real lamps
  (`ctx.ceilingLamps`, joined to the street lamps in `stand-in.js`, up to 10 a cell besides the 14 of the street); Nordstan and the tunnels, whose light is part of their colours, glow by them (`gOwn`, `glsl/kinds.js`), also for the rays. By day no lamp burns
  in a gateway. The pieces that `core/perf.js` cuts from a mesh have no name: `nameOf` in `roles.js` gives them that of the mesh. The bike's rear light threw five times too much onto the road.
- **Lamplight painted on things** (29 December, 22:30): people, bikes, prams, cars (Cinematic) and brick landmarks carried a painted share of the street lamps' light as a glow, besides the real light of our lamps. The painting is left out (`glsl/kinds.js`):
  they are lit where they stand, dark between two lamps.
- **Clouds by day** (29 December) have flat feet and heads with shape instead of a grey felt, sharper by a dome of 1024 instead of 512 (sky-and-film.md). About 1.7 times the work of the old ones in the software renderer; on a card not measured.
- **Dark leaves without a grey veil** (30 December, the bushes on Linnégatan's slope): ferns, wild bushes and beds had a roughness of 0.7, so 5 % of the sky and the sun's gloss lay on leaves that themselves throw back 2 to 3 %. Now they are as dull as
  the leaves of trees (0.9, `glsl/kinds.js`), and all leaves mirror half as much, since half of what they mirror is other leaves (`gloss` in `light/finish.wgsl`).
- **Lawns and earth in their own colour** (30 December, side by side with three.js on Linnégatan's slope): three shaders of the game raise the green of a finished pixel by 0.1, to tell `sky-wet.js` that this ground soaks up rain. We read the colour after that, so every
  lawn was lime, bare earth green, and the blades with it, as they take their colour from the ground. Now it is read where three.js lights it (`plain_` in `glsl/chunks.js`). A sunlit lawn in Lindholmen: 141, 144, 101; before 146, 171, 108; three.js, darker as a whole, 100, 107, 60.
- **Shade without a milky veil** (30 December, side by side with three.js at eleven places): the rays took a material's colour for what its shader draws (hedges 3 times too bright, soil white, walls without their windows, asphalt half as bright),
  so shade was full of light, green beside a hedge. `DYES` in `scene/casters/kinds.js` corrects it (casters.md: measured). And lifted shade gets one stop at most, its darkest parts less. The darkest 1 % of the picture: Eriksberg's road
  21 (before 37, three.js 14), a yard by Heden 24 (37, 21), a preschool in Kålltorp 32 (42, 22). A white fence beside the hedge is grey-white again.
- **Sunlit walls behind a street in shade** (30 December, Götaplatsen 20:18): the art museum and the sky were nearly white, as the exposure followed the shade (16). The bright part of the view now holds it back (`meter.wgsl`, sky-and-film.md): 10, the
  museum golden. Avenyn at 19:15 9.1 instead of 12.3, its
  sunlit houses less white. Kålltorp at noon, Majorna 18:00, a slope at 9:00, a yard by Heden at 13:00 and Brunnsparken looked at: right.
- **Eight more places beside three.js** (30 December): Haga Nygata 12:00 and 22:00, Järntorget, Feskekörka, Lilla Bommen, Kungstorget in snow, Gamlestaden's mill in fog, Lindholmen 21:00: no new fault seen; dusk, night and glass better than there.
- **Haze in rain** thinner (`sky/index.js`): one sees 7 km, as in light to moderate rain (first 3, then 4.3): the veil lay grey on dark wet stone 170 m away. And no glint of the sun in wet streets behind closed clouds (`light/finish.wgsl`).
- **The picture while riding** (30 December; 8 m/s, 60 pictures a second, held against the same view standing still). The rider had no shadow, by day or under a lamp: shadows keep 12 pictures, and one that moves along was only a faint smear.
  Now the past is over at once where the rays round a pixel say something quite different (`gather.wgsl`). Setts, signs and boards were blurred: every pixel followed the fastest of its neighbours, which on a road is always
  the one below, and the history was read softly. Now each follows its own surface, and the read is sharper (`crisp`, `taa.wgsl`). Haga and Avenyn at 640x360: fine detail 0.87 and 0.90 of the still picture's, before 0.84 and 0.85; flicker as before. With 67 % of the pixels 0.82 and 0.85, before 0.77 and 0.79.
  (Recorded once with `film.draw` wrapped, then played back through eight versions of the film in two minutes; the review found that nine rays alone would make soft shadows restless, so the past must have been sure.) Left: the seams of a driving car's doors go, and the dark under it is missing below its front (light from all round keeps 40 pictures; the rest is there: too little to pay for a second mean).
- **What moves by itself** (30 December): every instance whose buffer may change was marked as moving: hedges, trees, benches, bins, parked cars. So no snow lay on them, and their light and shadows were kept for 8 and 3 pictures
  only. Now a mesh moves if its places are written anew in this picture or the two before it (`moves` in `scene/raster.js`; after 30 in a row for good). Measured in four places over 30 pictures each: traffic, trams, boats,
  prams and people are, and by their code the cyclists, the big wheel's cabins and the coasters' trains. A copy of those in view (`core/perf-instances.js`) asks the mesh it is made from.
- **Wheels** (30 December): the rider's wheels broke up into specks while riding. Each point was followed round the hub, so its past was looked for behind the mudguard. Now a round thing that turns more than 2.6 degrees in a picture is
  taken for one that does not turn (`unspun` in `scene/raster.js`): a clean rim, and spokes that run into each other.
- **Rain one can see** (30 December): a drop is in a place for one picture only, and the smoothing over time took a tenth of it: hardly any rain by night, none by day. Now drops and splashes mark their pixels (`FLEETING` in
  `over/`, 128 in `way.w`): four fifths of this picture count there, and the next one does not hold on to it (`taa.wgsl`). As many and about as bright as with three.js, standing and riding. Splashes are not smoothed any more, for the 0.2 s they last.
- **Denser crowns for the rays** (30 December): half the sky came through a crown, so a tree in a puddle looked like a heap of grey stones and the shade under the park's lindens was half sun. Their clumps have twice the area now
  (`trees.js`): a dark green tree in the puddle, shade with flecks of sun. The path in the park at 12:00: 166 before (green, of 255), 154 with 1.6 times and 147 with 2.4 times the area, so about 150 now; the crowns themselves as bright as before. Counted at three places: steps of the rays -5 to +2 %, triangles tried -1 to +13 %.
- **Soft shadows keep their shape** (31 December, seen in pictures of 1280 x 720): the smoothing took its share of sun from any neighbour, however different, or from none where a pixel was sure. Half shade was too bright, lit from places far off, and
  what is all shade stayed in it as sharp dark flecks (Mariaplan 7:30, a tree's shadow on a wall). Now a neighbour counts if its sun differs by no more than chance may explain, as for light from all round (`farSun` in `light/smooth.wgsl`; nothing more is read).
  A pixel is as unsure as those round it (`torn`), or one that has drawn only shade by chance stays as a dot. The rider's shadow is as sharp as before.
- **No line on the horizon** (31 December, seen from the air at 5:12, 13:00 and 18:48): the air before far land had the light of the sky 2 degrees up, the sky behind it that of the horizon. At dawn that was a pale strip under a red sky, in the
  evening a paler one over the hills. From 1 km out the air now turns towards the light of the horizon, and has it from 12 km (`airBetween` in `sky/public.wgsl`).
- **Snow under trees in patches, not rings** (31 December, Lilla Bommen, Haga, Slottsskogen by day): the rays that look for what is overhead turned full circle within half a metre of ground, so every clump of leaves was folded into
  curls like contour lines. Now they go one with the wind and one against it, lean gently, and begin a few centimetres to the side (`open_` in `weather/snow.wgsl`); as many rays as before.
- **A snowy day is white** (31 December, from the air at 13:00, Lilla Bommen, Slottsskogen): the sky and the far air were darker than the snow. White ground and closed clouds throw the light to and fro, so 0.4 of what is overhead comes
  down on top, the same from everywhere (`sky_BACK`: lid, rim, fog, ground). And the exposure is opened by 0.9 stops instead of 0.4 by day, with the guard for what would be white at work there too (`sky.guard`).
- **No black specks at the edge of the shade under cars** (31 December, Vasagatan 9:00, after 12, 30 and 70 pictures): pixels whose first rays had all met the dark took themselves for sure and turned brighter neighbours away. Now the
  allowance is wide while the light from all round has few pictures and ends at 40 (`LONG`), or true shade under tyres and sills would be lighter for good (`light/smooth.wgsl`; the count lies in the fourth number of `surface kept`). After 12 pictures the
  specks are a soft shade, after 70 all is as before.
- **No black patches in lawns** (30 December, seen in pictures of 1280 x 720 at Haga and Vasaplatsen), three causes. Soil round trees and plants is a flat plate of which the shader leaves a ragged middle: the
  rays had all of it, now none (`SHEETS` in `casters/kinds.js`). Lawns write no depth (the game's own way), so the light on them begins on the ground below, 0.1 to 0.25 m lower, and the lawn itself or the pavement beside it was in
  the way: what counts as ground is now measured by area, not by the number of triangles (a pavement has more of them in its kerbs), and everything solid that writes no depth counts (`casters.js`, `level`).
- **People in their own colours for the rays** (30 December): in mirrors, puddles and the light they throw back all scanned people were the same dark blue-grey; now each has the colour of the own top (`writePeople` in `casters.js`).
- **Lawns and park paving have a depth** (30 December, Drottningtorget at night, 1280 x 720): they write none in the game, so that the later of two at the same height wins, and their light, shadows and the bike's lamp were worked out for the
  terrain 0.1 to 0.25 m below: a straight cut through the lamp's spot where such a surface begins. Now they are drawn once more after everything solid, for the depth alone, with an empty program (`hasNoHeight` in `scene/roles.js`, `heights` in `scene/list.js`, role `height` in `scene/raster.js`).
  And the bike's lamp was about 100 times too bright in the metre before the wheel: less light goes down there now (`dipped`, `light/lamps.wgsl`).
- **Paved ground in its own colour for the rays** (30 December, a green kerb at Götaplatsen): casters.md, "Colours".
- **Snow round the bike** (30 December, a slope at Korsvägen, 1280 x 720): the ridden bike carries no snow, told by its height above the wheels, so on a slope half a disc of road beside it was bare; now the slope is known
  (`slopeAt` in `weather/index.js`). And rays up from the snow hit the bike and people on their way, who dragged bare specks along: those rays see only what stands still (`rays_stillOnly`). The backpack stood still for the rays
  until the scene was gone through again, some metres after a landing: all that is on the player's bike moves from the start (`carried` in `casters.js`).
- **Potted trees** (30 December, Kungsgatan) were nearly black: not known as leaves, and denser for the rays than a tree's crown (`potted-leaves` in `glsl/kinds.js`, `AIRY` in `casters/kinds.js`). Twice the light in them now, 0.02 to 0.04; the linden beside them has 0.04 to 0.06.
- **The far city** (30 December, from the air over the Garden Society's park): beyond the reach of the game's fog there was a dark flat sea with white houses on it. The game puts a coarse ground with a map of the city and plain houses there
  (`sky-ridges.js`, `sky-far-city.js`); the ground was not drawn at all, and both threw every pixel away, as their shaders do without three's fog. Now both are drawn, from the same distance on (`fogFar`), with our light and air (`glsl/kinds.js`), the houses in rain too: three.js hides them there, but our rain lets one see further. Water on that map is a mirror like the river (from Masthugget's hill in rain it broke off along a line 1 km away).
- **Leaves without streaks** (31 December, Götaplatsen, Liseberg, Avenyn at 1280 x 720): a card of leaves seen at a flat angle drew its leaves out up to five times as long, like strokes of a brush. The game drops it below 11 degrees; here it
  thins out from 33 degrees on, leaf by leaf (`glsl/kinds.js`).
- **Dry streets had one roughness everywhere** in the built game since the start (in Standard; in Cinematic only the trams' rails were no metal): that change went by a comment in the feature's shader, and the build takes comments out. Now it goes by a line of code, and `tests/webgpu-patches.mjs` looks up every such line in the build.
- `&bench` now says "where the time went", for pictures in time and late ones. Looked at in the page's drawing and left alone: writing to the card is 0.6 ms in a usual picture, the list visit could give about 0.2 of 12.5 ms.

## In work
- **Paused by the owner on 31 December until 5 January.** Snow, the specks under cars and the horizon are finished, reviewed and in this branch, but not on `main`. All tests ran on 7bedde502: 215 of 216 passed. `parked-cars` failed, on `main`
  too since #2852 and #2853 met: `tests/parked-cars.mjs` imports `yards/traced-fences.js` directly, which now reaches `import.meta.glob` in `yards/near.js`; `gameModule` (`tests/lib/game-module.mjs`) loads such files. T22's to repair.
  Then: merge `main`, take `next-pr.md` out, types, build, ride, all tests, open the pull request with that text, auto-merge.
The owner lets this session go to 98 % of the weekly limit (27 December). The page's own drawing further: only what has changed looked at in every picture, as with the materials (`STILL`, `LOOK`). After that the light from all round, still two thirds of the rays; then memory.

## Next
Weather, left open: trees keep their leaves in snow (rimed; bare ones would need models of their own), clipped bushes stay green; nothing leaves tracks in the snow.
Streaming over the whole city; memory; the laptop's level; places side by side with the three.js game and with photos (`scripts/webgpu/jobs/tour.js` draws several places in one job).
Memory: on the Tuxedo, after clearing up, 5091 MB against 4896 with three.js: this renderer adds about 200 MB. Most of it is the city's own. Counted here after loading with `main` of 27 December: the numbers of the shapes are 3.13 GB (places 930 MB, normals 630, colours 560, copies 310,
indices 260), the same with three.js. (The heap that the browser tells here, 3760 MB, is only its upper limit; the Tuxedo's 4.3 to 6.2 GB are exact.) On the card then 280 MB of shapes and 420 MB of textures. Less would mean: normals and colours in 16 bits instead of 32 (about 400 MB), or shapes that are let go once they are on the
card and in the rays' city, for which every feature that reads them again must be known. (Done by T06 on 29 December, #2448, normals and colours in 16 bits: 0.8 GB less; looked at five places with this renderer, no difference.)
Load time: `main` of 27 December takes twice as long as that of 26 December, here 179 s with three.js and 194 s with this renderer (92 to 97 s before): not this renderer's doing. On the Tuxedo 101 to 108 s, three.js 115 s, 44 s before the merge.

## Waits for a measurement on the Tuxedo
Still to do: all of it at 175 W, when the owner has the laptop back in its full-power profile. Also what the second pass of the lawns' depth costs.

## Ideas taken from the Vancouver game (`vancouver.md`; ideas only, no text)
Light from bounces kept in the world, in cells that remember where their rays hit, so that relighting needs no ray. Lamps: an exact sum without shadows times a traced, smoothed share.
Rays for the sun only where a cheaper answer is unsure. Reflections moved by where the mirrored thing is. Pipelines made in a queue, the first picture with simple ones. After a lost device: start again one level lower, and say so.
