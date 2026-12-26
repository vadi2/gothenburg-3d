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

## In work
Lead: the first measurements on the Tuxedo (a session of its own there tests 83c031a96 and sends the figures; it waits for mains power, on battery the card gets 35 W), then pace and memory.

## Next
Weather, left open: trees stay in summer leaf with hardly any snow on them; nothing leaves tracks in the snow.
Streaming over the whole city; memory; the laptop's level; places side by side with the three.js game and with photos (`scripts/webgpu/jobs/tour.js` draws several places in one job).
Memory: here the page holds 3.7 GB of JavaScript, 760 MB of shapes and 410 MB of textures on the card after a ride. Too much for a 16 GB computer that does other things too.

## Waits for a measurement on the Tuxedo
`?renderer=webgpu&bench`, also with `&quality=cinematic` and `&share=1`. The times of the card's passes (`timer.js`) could not even be tried here: SwiftShader has no clock.

## Ideas taken from the Vancouver game (`vancouver.md`; ideas only, no text)
Light from bounces kept in the world, in cells that remember where their rays hit, so that relighting needs no ray. Lamps: an exact sum without shadows times a traced, smoothed share.
Rays for the sun only where a cheaper answer is unsure. Reflections moved by where the mirrored thing is. Pipelines made in a queue, the first picture with simple ones. After a lost device: start again one level lower, and say so.
