# What each material is: roughness, metal, mirror (`src/webgpu/glsl/kinds.js`)

No file of the lead's or of a feature is changed. Hooks: `glsl/chunks.js` (globals, READ_OFF) and `glsl/assemble.js` (`patched()` on the fragment
text, `surfaceOf()` into the uniform `gSurface`).

## What there is
- `gMirror`, `gRough`, `gMetal`, `gOwn` (own light): declared in every shader, set by a shader text, read in READ_OFF. Below 0 means "not set".
- `NAMED` and `PHOTOS`: tables for Lambert and Phong materials (bare steel, painted iron, lamp posts, sheet metal, polished granite).
- `PATCHES`: by mark in the text, so it does not matter which file a shader comes from. Painted reflections come out; panes, paint, chrome,
  water, wet ground and polished stone say what they are. A change on `main` that moves a line is warned about in the console: `not found: ...`.
  Covered: house windows, doors, glass and metal roofs; landmarks; shop windows and fronts; river landmarks; bridges; cars, parked cars, trams;
  far houses; water; dry and wet streets.
- READ_OFF also drops three's own specular (painted environment in Cinematic) and makes a clear coat a mirror.

## Measured (software, Standard)
- All 156 programs of the city assemble and translate; no patch missing. Facade with `CINEMATIC` defined and a clear-coat material compile.
  The Cinematic game itself was not run.
- `patched()`: 0.2 ms a program, once. `surfaceOf`: once a material. Nothing per frame.
- Looked at: Avenyn (noon, 23:00, rain), a tram, a van, a shop front (noon, 19:15), the river from Stenpiren (19:15, 23:00) and from the air.
  Panes show sky and houses over a dark room, the river mirrors sky, cranes and lit houses, puddles mirror.

## For the light (lead)
1. Head on, panes are nearly black: `finish.wgsl` gives 0.04, a real window has two faces, about 0.08. Water should be 0.02. If `kind.b` were the
   reflectance head on (`share = b + (1 - b)(1 - facing)^5`), each could say its own; I would then change my numbers.
2. Mirrors ignore roughness. Water far off is a flat glass from the air. Tried in `trace.wgsl`: GGX whenever `rough > 0.035` instead of only when
   `k.b <= 0.02`. Better from the quay and the air, but grainy after 8 pictures: the mirrored picture then wants smoothing.
3. Metal at roughness 0.45 or more gets no reflection and turns black. Add in `finish` when there is no traced image:
   `mirrors(f0, rough, facing) * around * open`. Until then I keep metal under 0.45.
4. A mirror over metal (metallic paint, cinematic cars): the base gets no reflection.

## Open or weak
- Programs in the running game's `ours.assembler` have no lights (`hemisphereLights[ 0 ]`, `sunLights[ 0 ]`): probably the ground pass
  (`drawInto`) asks for them before the first `draw()`, which is what calls `setLights`. `index.js`, not mine. My changes work either way.
- Glass that is drawn over (car windscreens, balcony panes, canopies, terraces) is not drawn yet, so cars have no windscreen.
- Water: no fading to the bed at its edges (no depth in the surface pass). Poseidon's and other fountains barely looked at.
- Puddles are bright, sharp-edged patches at a low angle (their shape is `sky-wet.js`'s noise).
- Night in rain looks right (lit windows run down the wet street). Merged with the lead's lamps; in that job the posts threw no light on the
  ground, probably because it runs the old game with a new renderer. Not looked into.
- A workbench job sees this only with `NEW = ['raster']` and `createAssembler(THREE)`, until the workbench is reloaded after the merge.
