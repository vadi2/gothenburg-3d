# What the rays see (scene/casters.js, scene/casters/)

Changed outside my files, each small:
- `features/trees.js`: one line, `near.mesh.userData.tiles = tiles`. Without it the rays see no trees.
- `rays/index.js`: `setGlow(id, glow)`. `rays/rays.wgsl`, `rays/pick.js`: instance flag bit 2 (ground), see below.
- `light/trace.wgsl`, `light/index.js`: `hit.glow * GLOW` with `GLOW: sky.glowUnit` (the raw value was about 2000 times too bright); since then also times `sky_u.lamp`.

## What there is
`createCasters(THREE, rays, { most })`: `update(scene, camera, dt)` once a picture before `rays.update()`, `again()`, `stats`
(`triangles, dropped, meshes, still, moving, busy, walkMs, worstMs`). The interface is the lead's; `most` comes from the level.

- The scene is gone through every 0.5 s or 8 m, a slice each picture (0.8 ms; 4 ms at the start and after a jump of 80 m), nearest
  first until `most` triangles are named. Large standing meshes go in pieces, cut by place (at most 4000 triangles and about 56 m wide, `casters/places.js`), each with a distance of its own; standing ones further than 220 and 420 m are
  coarsened by joining corners. What is no longer named stays only while there is room.
- Trees (`trees.js`): per shape a solid trunk and a crown of loose triangles, 2,400 clumps within 25 m of the rider (for puddles and panes), 800 within 45 m, 120 within 120 m, 30 beyond, to 600 m (every
  second beyond 350). A clump lets 15 % through; the gaps between them dapple the shade. A ray starting at a leaf is not shut in.
  Together they have 2.5 times the area of the crown's outline (1.25 until 30 December: half the sky came through, as a leaning triangle shows half of itself).
- People (`bodies.js`): 144-triangle figures in eight poses (stand, four of a stride, chair, ground, on a bike), the nearest to
  what is drawn, within 250 m. The player's rider and bike: a box per bone, shaped anew each picture.
- Vehicles, trams, outskirts' lifted roofs, shop panes, lamps (`kinds.js`): split into parts as their shaders treat them. Originals
  are used where `perf.js` draws copies. Sky, painted light and everything not `solid` (glass, wires) is left out.
- Ground: the city lays it in layers, some hidden a few cm above the one seen, so rays started underneath (black strips at
  Avenyn). Meshes mostly level by area are flagged, and lawns, which write no depth; a ray that begins less than 0.8 m under a triangle of theirs comes out (`rays.md`).
- Left out: the flat soil plates round trees and plants (`SHEETS`), of which a shader draws only a ragged middle.

## Glow and the hour
`glow` is the material's own emissive; values that follow the hour come from the materials' uniforms (`uNight`, `shopGlow`, read
once by a dummy `onBeforeCompile`) and are set again with `setGlow` after each going-through, so within a second of a change.
House walls glow evenly at night (the windows' average, not their pattern); shops, lamps, tram lamps, head and tail lamps have
their own parts. `light/lamps.js` lights the street from the vehicles itself; the glowing parts add a little to that.

## Colours
A material's own colour is not what its shader draws: windows are in the walls' shader only, hedges get theirs from a photo. `DYES` and `WALL` (`kinds.js`) and `SHADY` (`trees.js`) make up for it.
Without them hedges were 3 times too bright for the rays, paths and walls 1.5 to 2 times, asphalt half as bright as drawn: the shade was milky, and green beside a hedge.
Measured at eleven places on 30 December: camera rays against the picture of the colours, only where both stop at the same distance (2 %). Drawn / rays since: hedges 1.0, streets 0.8 to 1.3, paths 0.7 to 1.1 (pink gravel 1.7),
walls 0.7 to 1.25 (more or fewer windows), trees 0.6 to 1.0. Still off: paved ground in rain (0.4: the rays see it dry; `sky_u.rain` also stands for snowfall, and says nothing about roofs and lawns), brick (too red for the rays).
Ground by triangle (`paving`, `paths`, `parks`): a colour there is a code for the shader, not what is seen. The terrain is lawn green everywhere, also where it is drawn as slabs or asphalt, so the ground threw green light on the foot of
Götaplatsen's terrace; setts were violet, as their blue says which way the stones run. Measured at eleven more places, by code; drawn / rays since: terrain, lawns, streets, setts and paths 0.9 to 1.1 as a mean, 0.8 to 1.2 at one place. Yards, building sites, sand and garden gravel are taken from the shader's formulas, not measured. The colours are written down in `kinds.js`: who gives a path a new kind (`footpathColor` in `core/ribbons.js`) adds its colour there.
People have the colour of their own top, scanned ones too (`aDye`, nearly black lifted as in their shader; those without a dye the mean of their photo); until 30 December all scanned ones were the same dark blue-grey.

## Measured (this machine, no graphics card, shared and loaded)
Camera rays against the drawn depth, 320x180, pixels within 300 m:

| place | rays stop earlier | go further | mostly |
|---|---|---|---|
| Avenyn (640, 950) | 1.5 % | 3.1 % | shop fronts, walls, tree crowns, people |
| Park (450, 380) | 9.6 % | 25.5 % | tree crowns |
| River (-520, -60) | 0.0 % | 0.0 % | |
| Tram street by the canal (-40, 130), no stop in sight | 0.8 % | 0.4 % | people, rails |

Page time of `casters.update`, riding 140 m at 50 km/h: median 3.2 ms, p95 5.0, max 6.9; `rays.update` 0.1 ms. The aim of 2 ms
is missed: going through (p95 1.5), sending one mesh (median 1.0) and `setInstances` of what moves (1.3) each cost about that.
After a jump all is there in 74 pictures, at the start in about 200.

## Left out, weak
- Prams, suitcases, dissolving people (skipped when more than half gone), the rider's morphs, boats' rocking, flags' waving.
- One tint a vehicle; a house's colour is one a triangle. Figures are coarser than the drawn people and step through four poses.
- In the middle of town the room is full: 200 000 to 430 000 triangles of far landmarks and terrain are dropped.
- Never tried on a graphics card. All figures but the tram street's are from before the last merge of `webgpu-renderer`.
