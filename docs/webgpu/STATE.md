# The WebGPU renderer (T103): state
Branch `webgpu-renderer`, made from aef00d6d8. Nothing goes to `main`. The three.js game stays, as the picture to compare with and for browsers without WebGPU.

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
- **Lost card:** the page comes back at the same place one level lower (`&level=low`), after the second time with three.js. Never tried with a real loss.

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
- **Stutter:** with the card behind, Chrome makes the page wait in `writeBuffer` and `writeTexture` (7.4 and 3.4 s in one ride). At most two pictures under way took that away (page drawing, 99 %: 12 ms instead of 49)
  but cost far more: 50 pictures/s, 68 with three, 82 without a limit, as Chrome waited 16 ms for its next turn after each one left out. So there is no limit now. To be measured: `&bench&flying=2` and `3`, where a turn
  left out is made up for as soon as a picture is finished (`landed()` in `stand-in.js`).
- About one picture in ten takes over 9 ms longer on the card, at random; a test page without the game did that too. Perhaps Chrome or the driver; not proven.
- **Nothing arrives late:** `renderer.settled(most)` also fills the rays' city, unseen, before the loading screen lifts and (2 s at most) before a landing or a jump. Cutting the houses at a new place costs
  about 0.5 s once; here a jump of 700 m was complete after 1.4 s. After a flight down from the air the walk starts anew, with the cuts already there.
- Tried in the built game (software card, 256 x 144, two minutes): no error, nothing that cannot be drawn, all patches found.
- The page's own work for a picture, 7.8 ms: preparing the draws 30 %, the game 22 %, matrices 10 %, the list 8 %. JavaScript 6.2 GB in Standard: far too much.

## In work
Lead: rays again for share=1 and Cinematic (fewer all round per pixel, a pass for each kind of ray so that each has a time), preparing the draws, memory.

## Next
Weather, left open: trees stay in summer leaf with hardly any snow on them; nothing leaves tracks in the snow.
Streaming over the whole city; memory; the laptop's level; places side by side with the three.js game and with photos (`scripts/webgpu/jobs/tour.js` draws several places in one job).
Memory: here the page holds 3.7 GB of JavaScript, 760 MB of shapes and 410 MB of textures on the card after a ride. Too much for a 16 GB computer that does other things too.

## Waits for a measurement on the Tuxedo
Standard, `share=1`, Cinematic as they are (no limit), and Standard with `flying=2` and `flying=3`.

## Ideas taken from the Vancouver game (`vancouver.md`; ideas only, no text)
Light from bounces kept in the world, in cells that remember where their rays hit, so that relighting needs no ray. Lamps: an exact sum without shadows times a traced, smoothed share.
Rays for the sun only where a cheaper answer is unsure. Reflections moved by where the mirrored thing is. Pipelines made in a queue, the first picture with simple ones. After a lost device: start again one level lower, and say so.
