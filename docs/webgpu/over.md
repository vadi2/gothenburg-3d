# Seen through or against the light (`src/webgpu/over/`)

## Changes in files of others (for the lead)
- `glsl/to-wgsl.js`: a program that writes `gl_PointSize` draws squares (4 corners, one point an instance), with `gl_PointCoord`.
- `sky/index.js`, `rays/index.js`: `resources`, what their bindings hold, for a bind group of one's own. `rays.resources` is read anew when `rays.bindGroup` changes.
- `scene/raster.js`: a target may give `variant(o, m)` and `describe(descriptor, program, o, m)`; points as squares; `warm(o, m, to, through)`.
- `film/taa.wgsl`: where `way.w >= 2` the pixel follows its own motion, not that of the nearest depth.
- `index.js`: `over.draw` between `light.draw` and `film.draw`; `warm` passes `over.target`.
- `scene/roles.js`: ShaderMaterials by their blending; "what is there" times twice the colour (street dirt) is `laid`, plus light (painted light) is dropped; `bike-lamp` is drawn.

## What there is
Each thing is drawn with its own translated program. A second entry, `over`, is added to the WGSL: the old `fs` becomes a function and its result is lit.
One pass, after the light: blends over `lit` (premultiplied), reads depth, writes `way`. Sky and rays share group 3.
- Translated materials: sun by one ray (`traceAny`), `skyAround` by the normal, their own glow, `airBetween`.
- Glass (name has `glass` or `pane`, or `kind.b`): one traced ray for what it mirrors, by Fresnel. Painted panes (MeshBasic) glow at night with the lamps inside.
- Additive (`shine`): colour times `sky.glowUnit` and `sky_u.lamp`; points and halos of lamps times 3, unlit point lamps times 6, bulbs times 4.
- ShaderMaterials have no surface: their colour as if it lay open to the sky with half the sun, and a glimmer at night.
- Lines stay one pixel, as in WebGL. The catenary already widens to 1.1 px and fades instead of thinning.

## ShaderMaterials of the features
- Dropped, the traced light or our sky does it: sky dome, sky for reflections, contact shade, lamp pools, shop light, tram and traffic beams, lit facades, light under copings, passage floors.
- Added light: lamp halos, traffic glow, bike lamp, the wall washes of eaves and doors (painted light, kept because nothing else lights those walls).
- Painted, seen through: falling water and fountains, rain drops and splashes, eaves bulbs.
- Laid on the ground (translated as surfaces): street dirt and wear.

## Looked at (workbench, 480x270)
Avenyn noon, night and rain (wires, halos, headlights, shop windows, terrace glass), Palmhuset noon and night, Järntorgsbrunnen noon and night,
Heden. Wires stay whole while the camera moves (8 steps of 0.2 m), without trails; slightly broken up while moving.
`over.draw` takes 0.13 ms of JavaScript for 35 listed things (30 draws). The card's time was not measured: the workbench draws on the processor.

## Open or weak
- Not looked at closely: tram and car windows, nets, railings, boats' lights, the Liseberg bridge and culture museum glass.
- Nets, railings and wires get no light from street lamps (`light/lamps.wgsl` is for the surface pass): black at night.
- Glass casts no shadow and no ray hits it; one pane does not mirror another. Far to near is by object, so two panes of one mesh may blend in the wrong order.
- The sun and mirror rays run in the fragment shader: a large glass front filling the screen costs a ray or two a pixel. A cheap level could leave them out.
- Halos of lamps come on top of the lamp heads that `finish.wgsl` now makes dazzle: judge the sum in motion at night.
- The gains (3, 4, 6) and the 1.2 of the pane glow are by eye, against one exposure.
- A ShaderMaterial's colour is taken as display colour (power 2.2); one that converts by itself would come out darker.

## For who writes workbench jobs
`scene.onBeforeRender` leaves short lists of children in place (`core/skip-hidden.js`). Call `scene.onAfterRender(renderer, scene, camera)` after drawing:
whatever is added to the scene in between is lost, and `look.js` does not call it yet.
The exposure follows slowly: one job, one hour, or the night after a noon comes out black.
