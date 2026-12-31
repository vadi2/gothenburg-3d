# Rays (`src/webgpu/rays/`)
Rays through the city around the rider, in compute and fragment shaders. A tree per mesh (eight children per node, 80 bytes, after Ylitie et al. 2017, as `renderer/`), built in up to three web
workers, and two trees over the instances: the still ones (worker, only when they change) and the moving ones (on the page, every `setInstances`).

| File | |
|---|---|
| `index.js` | `createRays`: buffers, uploads, room, instances |
| `bvh.js` | builder, refit, tree over instances; says what every word in the buffers means |
| `rays.wgsl` | `traceNearest`, `traceAny`, `struct Hit`; `rays_stillOnly = true` before them: only what stands still (flag bit 1 not set) |
| `pick.js` | the same walk in JavaScript, for tests. Change both together |
| `alloc.js`, `worker.js` | free stretches of a buffer; the worker |

## How to use it
```js
const rays = createRays(device, { level: 'high' });   // also maxTriangles, maxInstances, uploadBytes, workers, pick: true, onEvict(id)
const ready = rays.setMesh(id, { positions, stride, offset, index, colours, glow, scale, normalized, importance, dynamic });   // promise<true when it can be hit>
rays.setInstances({ count, transforms, meshes, tints, flags, still });
// each picture: rays.setInstances(..) if anything moved, then rays.update(), then the passes that trace, with rays.bindGroup
const code = rays.wgsl({ group: 2 }) + yourShader;    // and rays.layout as that group of the pipeline layout
```
- **Colours and tints: sRGB, red in the lowest byte** (the order of rgba8). High byte of a colour: how much light goes through (0 solid, 2 to 255 clear); by `seed`, both functions. **1 is a shell:** solid from outside, but a ray that starts inside comes out, like bit 3 of the flags for single triangles, which must face outward (trunks: the drawn one bends inside the straight one of the rays).
- `update(most)`: `most` bytes may be sent at once, for when no picture waits; without it a few megabytes. Each worker holds up to six meshes.
- `update()` first, then encode: it may replace `bindGroup` (buffers grow or are packed; it submits that copy itself). Nothing becomes ready without `update()`; `rays.busy` says if something is on its way.
- Flags: bit 0, casts no sun shadow (`traceAny` passes it); bit 1, moves; bit 2, ground: a ray that starts less than 0.8 m under it, measured straight to the face, goes through (hidden layers of the ground: grass over rock, a road over its hollow), if it faces up and is less than about 72 degrees steep; bit 3, closed body: a ray that starts inside comes out (figures of people, coarser than what is drawn), and its triangles must face outward. Put moving instances after the still ones, and give `still`.
- An instance whose mesh is not ready, or whose matrix is flat (scale 0), is left out. A removed mesh is passed over at once; its room is used again.
- `updateMesh(id, positions)` needs `dynamic: true` or at most 512 triangles (only those keep what a refit needs); returns false otherwise, or while the mesh is being replaced.
- Full (`maxTriangles`, standard 1.5 million, high 6 million, less if the device's buffers are smaller: 3.05 million at 128 MB): meshes of strictly lower `importance` leave, the least first
  (`onEvict`), if that is enough; else the new one is refused (`false`). Give e.g. minus the distance.
- `uploadBytes`: 4 MB a picture (standard), 8 MB (high). Bindings: 5 read-only storage buffers.

## For whoever feeds it
- **Any triangle lets a ray out that started less than 0.1 m behind it**: what is drawn may lie a little deeper than the rays have it (a hedge that its own shader bends: 3.5 cm).
- `core/perf.js` hides originals (`layers.mask = 0`) and draws tiles and **copies with only the instances in view**. Rays want the originals with all instances (behind the camera too), not the copies.
- What the game's own shaders place or bend (close trees, people, the rider) is wrong or missing if its matrix and vertices are taken as they are.
- `setMesh` copies the used corners on the page (1.2 million triangles: 40 ms in all), so feed a few meshes per picture while riding.

## Measured (26 December; this machine, no graphics card: build times are real, tracing speed says nothing)
Avenyn, what the game shows within 250 m and 700 m of the camera:

| | 250 m | 700 m |
|---|---|---|
| meshes / triangles | 341 / 1.16 million | 588 / 2.46 million |
| built and uploaded, 3 workers / page alone | 1.1 s / 3.4 s | 2.3 s / 6.8 s |
| nodes per triangle; triangles + nodes per triangle | 0.138; 55 bytes | 0.139; 55 bytes |

- Instances: fixed 16 MB (65,536; the still ones twice, to swap them whole). Triangles and nodes get their room at the start (`LEVELS.room`, `NODES`): with those 16 MB about 111 MB in Standard, 136 in Cinematic, 70 in the level below Standard; the list of meshes has 16,384 places (0.5 MB). Triangles and nodes grow by about a quarter only if that is not enough.
- Memory here without `pick`: under 3 MB plus kept small meshes. With `pick: true`: as much again as the card's triangles and nodes.
- 60,000 still and 500 moving: `setInstances` 0.8 ms (median, 95th of 100: 1.1) with `still`, 3 ms without; the still tree 140 ms in its worker.

## Checked
- `node tests/webgpu-rays.mjs` (10 s): flat, slivers, one triangle, no area, tiny beside huge, turned/mirrored/stretched instances, moving, removal, refit, against trying every triangle, over the very
  bytes of a fake device's buffers; no hit from 1 cm above, no gap at shared edges 3 km out; room taken and given 20,000 times; 2,000 meshes come and go without overlap or leak.
- Workbench: 20,000 rays in the city, WGSL and `pick` agree (hit, distance, normal, colour, any). In 32 bits: no self hit, no leaks at 2.5 km, also on a 5 km mesh. A 320 x 180 picture of traced
  depth against the game's own: 0.3 % of pixels go further (where its shaders move things), 2 % stop earlier (the same).

- **Lost rays** (found with the Tuxedo, 27 December): a ray whose origin or way is not a number is sorted out by no box, walks its full 6,000 steps, and one single pixel of that kind held up the card for 17 ms, in 7 of 100
  pictures at 1080p. They came from pixels whose normal had no length: relief on a triangle seen exactly edge-on, as in the folds of clothes. Such a pixel now takes the triangle's own normal (`points_` in `glsl/chunks.js`), and a ray
  from nowhere or to nowhere ends at once. The sun's pass was never hit, as a comparison with such a normal is false. `scripts/webgpu/jobs/no-normal.js` looks for such pixels. The longest usual ray in 70 million took 420 steps.

- **Buffers that move** (28 December). They used to begin small, and grew or closed their holes in a new buffer: 15 to 19 times until the end of the ride of `&bench`, 6 or 7 of them on the way. In about 1 of 12 rides on the Tuxedo everything that traces was
  4 to 7 times as slow for a second, with the same trees as in the other rides, and got better in steps of 0.3 s. The suspicion that a new buffer lies badly at first was wrong: the slow start stayed (STATE.md). Now they do not move at all on that ride
  (`scripts/webgpu/jobs/relocate.js` counts it, without drawing). `&bench&room=130000` brings the old way back, `relocated` in the trail says in which picture it happened.
- **Counting** (`count.js`, `&bench&count`): for each picture and pass, in `window.__game.rays[i].steps`: [steps through the trees, triangles tried, rays, longest walk in steps]. The rays of a bounce and those from there to the sun count
  for `allRound` and `mirrors`. Here at Avenyn, 480 x 270: sun 3.03 million steps, all round 3.98, mirrors 0.22, within 1 % from picture to picture. The counting costs time of its own; without it the programs are the same as before.
- **A tree fitted round other things** (found with the Tuxedo): as many things moved as before, but not the same ones, and the old tree was used for them for one picture, up to 9 times as large as a new one. It is now made anew at once.
- **Things that vanished for some pictures** (28 December): what had moved and now stood left the tree of what moves at once, but came into that of what stands only when the worker had made it, 3 to 7 pictures later on the Tuxedo, hundreds
  of things at a time. `casters.js` now writes them among what moves until then (`leaving`). Counted here on the ride of `&bench`: 15 times 168 to 1,272 things for 2 to 17 pictures before, none now.
- Aboard a ferry the picture is told nothing of the way the deck goes along with the camera (instances have no place of the picture before): shadows are softer there than at rest, without streaks.

## Open or weak
- No speed measured on a graphics card. No coarser far meshes: every triangle that is given is traced.
- Triangles are a hair (1e-5 of their size) wider than given, against leaks.
- If workers cannot start, the meshes already sent to them are lost (their promises say false); later ones are built on the page.
- A `setInstances` that changes still ones is seen a picture or more later (the worker); moving ones at once.
