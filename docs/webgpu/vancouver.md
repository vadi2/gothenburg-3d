# How the "Explore the city" mode of danluu.com/game/vancouver draws with WebGPU

Read from the downloaded source on 26 December 2026. Nothing was run, so nothing here is measured. The licence is not stated. Take ideas only. No code, shader, picture or data of theirs may enter our repository.
Numbers are defaults or limits found in the source. Settings and special cases can override them.

In short: the first hit is rasterised. Light is traced in compute shaders through their own BVH. A world-space cache makes bounce light almost free.

## 1. First hit and resolution
- Rasterised. The GPU writes a visibility buffer: two 32-bit words per pixel (which triangle, which instance, a few flags).
- There are no vertex buffers. Vertices are fetched from storage buffers. Draws are indirect. A compute pass then finds the exact hit from that one triangle. Each pixel's material is shaded once.
- Culling runs on the card: frustum, distance detail, and occlusion in two phases against a depth pyramid.
- Clusters of up to 64 are tested. A second pass drops triangles that cover no pixel centre. Thin things are widened to a pixel. Detail levels cross-fade with dithering.
- Pixels are sorted by kind of material (about 12 kinds) and dispatched per kind.
- Glass is a second layer on top. A short loop (up to 7 steps) handles see-through, mirrors and water.
- Render size is the output size times a scale: 0.8 on low, 0.85 on medium, 1 on high and above.
- Most lighting runs at half that size (a third or a quarter on slow cards). It is scaled up by depth and normal.
- A temporal upscaler with 64 jitter positions then makes the output picture.
- With the camera still, a path tracer accumulates a still picture.

## 2. The hierarchy
- A 4-wide BVH. A node is 64 bytes: a float box and four child boxes in 8 bits per axis.
- A node's boxes may be turned 45 or 15 degrees, chosen per node. This fits the city's skew street grid.
- Leaves hold 1 to 3 triangles. Traversal keeps a stack of 40 and sorts only the nearest child first.
- Two levels: one tree per mesh, and a top tree over instances. Cut-out leaves are tested at the hit.
- Built in Rust compiled to WebAssembly, on the CPU, not on the card. Mesh trees are built in web workers.
- The still top tree is rebuilt in a worker into the other half of a double buffer. It happens on change or after 20 m.
- It waits at least 500 ms (or 6 build times, at most 3 s) between rebuilds.
- Moving things (up to 2048) get their own small top tree, rebuilt every frame on the main thread. Removed meshes stay until the new tree is in. The city itself is loaded and built piece by piece by workers.
- Buffers: one for nodes, one for triangles, one for vertex data. Each is as big as the card's binding limit. They do NOT split a pool over several buffers. A smaller limit just means less geometry.
- Pools grow, shrink and compact while running, and evict unused meshes.
- Triangles are packed in blocks of 16 with a shared origin, 21-bit positions and shared vertices.
- Budgets: 24 M triangles and 4.5 M nodes (288 MB) on large cards, 10 M and 1.6 M on middle, 3.6 M and 0.7 M on small.
- They ask for the adapter's maximum of: buffer and binding sizes, storage buffers and textures and sampled textures per stage, workgroup sizes, array layers.
- With fewer than 10 storage buffers per stage (the WebGPU default is 8) they switch to a lean mode.

## 3. Light
- Sun: cached shadow maps first. 8 nested levels of 2048² (1024 to 4096 by tier), from about 32 m wide to 4 km. Levels are redrawn in slices, only when needed. The 4 near levels have an extra map for movers.
- The map is read with soft-edge filtering. A pyramid over it settles fully lit and fully dark places early.
- One ray per pixel is traced only where the map is unsure: hard contact edges, close movers, skin.
- A short screen-space march (2 to 14 steps) runs before many world rays, for close detail.
- Bounce and sky light: a hash table in world space. No probe grid seen.
- A cell is 12 cm near the eye and doubles with distance (from 5 m). It also keys on 6 surface directions.
- The table has 2^19 cells by default (2^17 low, 2^20 ultra), about 350 bytes each.
- Up to 20 000 cells are updated per frame. Each has its own sun and lamp sample.
- The key idea: a cell keeps 64 "links", each the address of the cell its ray hit (or the sky).
- Relighting a cell only reads those 64 targets. No ray is needed. Bounces build up over frames.
- A new cell traces 4 rays per update until it is full. After that, about one ray now and then.
- Moving things are listed as boxes. Only links whose ray crosses a box are traced again (at most 12 per cell). A half-size pixel traces its own bounce ray only while its cell is young. Otherwise it just reads the cache.
- Lamps: a light grid on the card around the eye. 3 levels of 24×12×24 cells, 1.5, 6 and 24 m each.
- A cell lists up to 44 lamps and 20 area lights, plus 7 samples standing for all the others.
- Per half-size pixel: the listed lamps are summed without shadows (no noise).
- Then 1 shadow ray to a lamp picked by its share. It gives the fraction that is in shadow. Only that fraction is denoised.
- Lamps seen by neighbouring pixels are preferred. On half the pixels a second ray may cover unlisted lamps.
- A second world-space memory keeps each lamp's visibility per surface patch. Settled patches skip rays.
- Where light is even and stable, a pixel reuses history and traces only every fourth frame.
- Far lamps are drawn as points. Reflections, smooth (roughness under about 0.2): one ray per two pixels per frame at render size.
- Roughness about 0.2 to 0.4: one ray per half-size pixel. Rougher: no ray, the cell's links are sampled.
- A screen-space march (up to 64 steps in a depth pyramid) is used as well. Rain moves these limits.
- Near ambient occlusion is screen-space, plus simple stand-in shapes for movers.

## 4. Noise
- A 64×64 blue-noise-like tile, stepped through 64 frames of a low-discrepancy sequence.
- Separate history and blur for sun, bounce, lamps and reflections. Blur is two passes, radius up to 30 pixels.
- Blur size follows variance and, for sun, the distance to the blocker. History length: bounce 5 frames (the cache is already calm), sun 12, lamps 20, reflections 24.
- Motion vectors include moved objects. Old samples must lie on the same plane and face the same way.
- Near movers history drops to about 2.5 frames. Changed boxes clamp lamp history to the neighbours.
- Reflections are moved by where the mirrored image sits, not by the surface.
- New pixels borrow from 12 neighbours and trim the brightest. The upscaler drops history where shadow or lamp light changed.

## 5. Materials, windows, plants
- Almost no image textures. Walls, ground, wood and marks are generated by large shaders.
- Generated 128-pixel tiles live in an atlas (up to 8192×7168) used as a virtual texture.
- Shading reports missing tiles into a buffer. Compute passes make them under a budget and evict old ones.
- Ray hits read the same atlas and small texture arrays. The mip level comes from the ray's width.
- Block compression is done by compute shaders.
- Windows have no interior geometry. Each pane gets a computed room, with light and "residents" by the hour. Shop fronts and reflections on glass fronts have their own passes.
- Trees are real triangles with alpha cut-outs or computed leaf shapes, also in the BVH.
- Levels: single leaves, sprays, cores, far shapes. They hand over by dithering (around 10 to 15 m and 360 to 430 m).
- Close shoots unfold into separate leaves on the card. Grass is blades near by and a shader pattern farther off.

## 6. Weather, water, night
- Sky: precomputed atmosphere tables, including haze toward distant things.
- Clouds: marched into a dome map, blended with earlier frames, updated in slices. A cloud map shades the sun.
- Fog: a 3D volume. Each cell gets sun visibility and one traced lamp.
- Rain: a top-down height map tells what is covered. Wet ground gets sharper reflections; drops are a post effect.
- Snow has its own pass. Water is computed waves (12 bands), with boat wakes and traced reflections. Night: the same lamp system, lit rooms behind windows, far lamp points, exposure and bloom.

## 7. Budgets and failures
- Card tiers: low, medium, high (default), ultra. A separate CPU tier. From a short benchmark, the menu or the URL.
- Low: 720p cap, 2^17 cache, 1024 shadows, and many effects off. Ultra: up to 4K, mirrors, 4096 shadows.
- Memory classes from RAM, cores and adapter limits: large, usual, middle, small, least (540p, 1.2 GB).
- Phones can get a drawn mode with no BVH at all. The menu has "Simple, for slow machines".
- While playing, a controller watches frame times over about 1 s. It takes several steps down at once.
- It goes up only after 45 s of calm, checks that a step helped, and waits longer after a failure.
- Its steps also cover CPU work: worker count, far distances, upload bytes per frame. No WebGPU: a message per browser and system. There is also a small WebGL2 stand-in.
- Lost device or out of memory: it notes it, reloads with a simpler class and says so. After two losses within 5 minutes it stops reloading by itself.

## 8. Compiling
- About 340 shader files, 29 000 lines, with their own include and #if preprocessor. Many variants per file.
- About 175 files have entry points. Live pipeline count was not measured; with variants it is surely hundreds.
- All pipelines are created asynchronously, from a priority queue: first picture, soon, later, rare.
- Only a few at once (2 to about 6 while playing, 1 on touchy drivers). Huge shaders compile alone.
- The first picture uses simpler shaders; the full ones replace them as they arrive. Rare ones compile when idle. Failures are remembered per device. On WebKit a worker pre-warms the driver cache.

## 9. What is most worth taking
1. The link cache: store where rays went, relight without tracing, retrace only what something crossed.
2. Lamps as exact unshadowed sum times a traced, denoised shadow fraction. Plus a per-patch visibility memory.
3. Sun from cached shadow maps, with rays only where the map is unsure. Cheap and sharp.
4. Raster first hit, visibility buffer, material shaded once per pixel, pixels grouped by material.
5. Staged startup and failure handling: simple shaders first, a queue, and a step down after a lost device.
- Also good: BVH boxes turned to the street grid (we have several grids), and generated texture tiles on demand.

## Mistakes and limits seen
- No splitting of pools: cards with a 128 MB binding limit get less city and a smaller cache.
- Very large and intricate: hundreds of switches and per-card special cases. Too much for us to copy.
- Place-specific patches (hand-written coordinate boxes) sit inside shared material shaders.
- A cache with this much reuse lags behind change, and can blotch or leak between cells.
- City data sits as base64 text inside JavaScript files, a third larger than binary. All files we found: about 43 MB.
- The moving-object tree is built on the main thread every frame.
- It needs a strong card. Phones fall back to no ray tracing.
