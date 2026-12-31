# Weather in the WebGPU renderer (T103, `src/webgpu/weather/`)

Fog, snow and rain, at any hour. The three.js game looks and behaves as before.

## Changes outside `weather/`
- `light/index.js`: returns its `lamps`. `light/trace.wgsl`: what a ray sees is white when snow lies (if it faces up) and its green is dulled, and fog lies between a surface and what its ray hits.
- `sky/`: `update({ snow })` (`shared.wgsl`: `spare` is now `snow`); the city throws more glow into snow and fog; land beyond the map turns white; fog lies low (from above it, the sky is clear) and covers more of the zenith.
- `index.js`: the calls below. `stand-in.js`: `weathers: true`, `?weather=`, `hour.weather`.
- Game: `features/environment.js` (`sky.fog`, `sky.snow`, `sky.snowLies`, `sky.setWeather(kind)`), `features/sky-controls.js/.css` (a choice instead of the Rain box when `ctx.renderer.weathers`), `public/language/sv.js`.

## How to use
`ctx.sky.setWeather('clear' | 'rain' | 'fog' | 'snow')`, the time panel (T), or `?renderer=webgpu&weather=snow`. `snowLies` alone gives a clear winter day.
A new state comes over a few seconds (`TAKES` in `index.js`): rain 4 s, fog 6 s, snow in the air 5 s, snow on the ground 12 s. The first picture has it at once.

## What there is
- **Order in `draw()`**: `ease` -> sky -> `lie` (before the light) -> light -> `mist` -> over pass -> `fall` -> film (`bias`: opened up for bright fog, and for snow by 0.9 stops by day).
- **Snow that lies** (`snow.wgsl`): a compute pass on the surface pictures, into copies of colour, shape and kind that the light then reads. On all that faces up, in patches that join,
  bumpy, with sparkling grains near the eye; on leaves and grass on every side that looks up at all, and rime with clumps of snow all through the crowns of trees (also of the few under a roof). It does not lie on what moves, the ridden bike, or water.
  Not under roofs and bridges: one or two rays upward (within 220 m), which see only what stands still (`rays_stillOnly`).
- **Streets** (`tracks.js`): the road segments round the place looked at, in a grid on the card: wheel ruts with slush, packed grey snow, trodden pavements, banks at the kerb, tram rails kept clear.
- **Falling snow** (`flakes.wgsl`): 21,000 flakes (low 9,000, high 36,000) moved by the vertex shader in two boxes round the camera; streaks by their own and the camera's motion,
  lit by sky, sun and lamps, hidden by depth, followed by `taa.wgsl` like the over pass' thin things.
- **Lamps in thick air** (`mist.wgsl`): at half size, the scattered light of the lamps along the view, in closed form piece by piece, with forward scattering. Headlamps show their beams.
- **Falling rain** is not built here: the over pass draws the game's drops and splashes, and in the workbench they look convincing by day and night.

## Choices that differ from the brief
- Snow is a pass of its own and not the end of `chunks.js` with a `gWeather` frame value: no change to layout, raster or the translated programs, and it costs nothing when no snow lies.
- Shelter is asked of the rays and not of a height picture from above: the rays are there, and they know bridges, canopies and vehicles.

## Measured (software renderer: pictures only, no speed)
- Page: the streets' grid is built anew each time the place looked at has moved 64 m, 2 to 11 ms for about 3,300 pieces. Otherwise a few `writeBuffer`s a picture.
- On the card, not measured: snow takes 3 more pictures of the traced size (20 bytes a pixel) and 1 to 2 rays for each pixel that faces up.
- `tests/types.mjs` passes. Of `tests/language.mjs` only the word checks were run (no second browser here).
- Looked at: Avenyn, a street with trees and trams, the river, 45 m and 150 m up; day, dusk and night.

## Left open or weak
- The time panel's choice and `?weather=` have not been run in a browser: the workbench's game is an older build.
- Rain's wet ground and drops are the game's and appear at once; only the sky and air ease in.
- Nothing leaves tracks in the snow (bike, people, cars). Snow depth is only shading: no drifts that change a shape.
- Fog from 150 m at night shows little of the orange glow a real one has. At fog 0.6 the sky still has its clouds.
- Where the hour jumps (jobs, not the game), the light keeps the old hour's history for many pictures: look away once before the picture.
- Seen at night, clear weather too: tree crowns with a lamp close by are nearly white (the light's part, not the weather's).
- The pictures were judged by eye, not side by side with photographs of Gothenburg.
