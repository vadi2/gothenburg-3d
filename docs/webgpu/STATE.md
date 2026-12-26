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
5. The features keep a small WebGL renderer for pictures they make for themselves (the height of the ground for grass); it never draws the city.

## Parts and their interfaces
| Part | Files | Gives |
|---|---|---|
| core | `src/webgpu/index.js`, `device.js`, `layout.js`, `scene/` | reads the three.js scene, draws the surface pictures (`SURFACE` in layout.js) |
| shaders | `glsl/` | `toWGSL({ vertex, fragment })` |
| rays | `rays/` | WGSL `traceAny`, `traceNearest`; `setMesh`, `removeMesh`, `setInstances` |
| sky and film | `sky/`, `film/` | WGSL `skyLight(direction)`, `airBetween`; from light to the screen |
| light | `light/` | sun shadows, light from the sky and bounces, reflections, lamps, noise filter |

Rules for `src/webgpu/`: **never `import 'three'`**, take `THREE` from `ctx.THREE` (a second copy would miss the features' changes). WGSL in files of its own, `import text from './x.wgsl?raw'`. Imports relative.

## How to look at a change
`npm run build`, then `node scripts/webgpu/workbench.mjs` once (one browser for all; 75 s), then `node scripts/webgpu/job.mjs job.js --root <worktree> --out <folder>`: seconds.
No graphics card here: pictures can be checked, speed never.

## Done
- The workbench; the assembling of shader texts.

## Next
Transpiler, rays, sky; core with the first picture at Avenyn at noon.

## Waits for a measurement on the Tuxedo
Nothing yet.

## Ideas taken from the Vancouver game (`vancouver.md`; ideas only, no text)
Light from bounces kept in the world, in cells that remember where their rays hit, so that relighting needs no ray. Lamps: an exact sum without shadows times a traced, smoothed share.
Rays for the sun only where a cheaper answer is unsure. Reflections moved by where the mirrored thing is. Pipelines made in a queue, the first picture with simple ones. After a lost device: start again one level lower, and say so.
