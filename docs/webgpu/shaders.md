# Shaders: GLSL to WGSL

## What there is
`src/webgpu/glsl/to-wgsl.js` (`toWGSL({ vertex, fragment })`), with `preprocess.js`, `parse.js`, `builtins.js`, `types.js`. Plain JavaScript, no DOM, no dependencies.
Returns `code` (entry points `vs`, `fs`), `attributes`, `uniforms`, `uniformSize`, `textures`, `usesFrame`, `usesObject`, `outputs`, `discards`, `fragDepth`, `pointSize`.
It throws, with the line and the reason, on what it does not know.

## How to check it
- `node scripts/webgpu/translate-all.mjs corpus.json [folder]`: translates a corpus of the city's programs, prints failures and times.
- `node scripts/webgpu/glsl-test.mjs`: 120 small programs (`glsl-cases.js`), one for each feature, drawn with WebGL2 and WebGPU, pixels compared.
- `node scripts/webgpu/glsl-test.mjs --city [--only words]`: the city's own programs, each on a real mesh of the scene with its own uniforms, all five pictures compared
  (`glsl-city.js`). `--patch 'old=>new'` changes the fragment shader of both, to find where they part.

## Measured (26 December, SwiftShader on the workbench)
- All 202 programs of the corpus translate and link into pipelines with the five SURFACE targets and depth32float. The 160 of `webgpu-renderer` at 14fd814d5 compile too.
- In Node: median 1.2 ms, 90 % 3 ms, most 13 ms per program.
- All 120 small programs give the same pixels in WebGL2 and WebGPU.
- The city's programs: the pictures agree but for what comes from derivatives (below). Where no mesh is drawn, nothing was compared: grass and flowers are hidden
  where the player stands, people and the near trees came out empty in this test, points are not compared.

## Where the pictures differ, and why
- WebGL counts the 2x2 blocks of the derivatives from below, WebGPU from above: with an odd height they are other pairs of rows (the shop windows differed in 12 %
  of their pixels at 135 rows, 0.3 % at 136). Nothing to mend.
- Lines and very thin triangles: the normal from `dFdx(vViewPosition_)` in `gShape` is chance on both sides. The lighting should not trust it on lines.
- Roughness from the derivative of the normal (`geometryRoughness`, MeshStandard) differs at the triangles' edges; without that line the helmet is the same.

## What the renderer must do
- Ask for `requiredLimits.maxColorAttachmentBytesPerSample` >= 40 (the five pictures; the default is 32).
- Bind groups: 0.0 `Frame` (all of FRAME), 1.0 `ObjectData` (all of OBJECT), 1.1.. OBJECT_TEXTURES in that order, 2.0 the material's struct (only if `uniformSize` > 0),
  then textures and samplers from 2.1.
- `samplerBinding: null` means the texture is only fetched: its layout may be `unfilterable-float` (gHeights, gFine, gDepth, bones).
- `uniforms`: `offset + i * stride` for element i; bool is a u32; columns of mat3 are 16 bytes apart (mat2: 8). `name` may be a path, `a.b` or `list[1].x`.
- Vertex buffers: one `float32xN` (int: `sint32xN`) per attribute location; `mat4` takes `columns` locations. Draw with `firstInstance` 0, or `gl_InstanceID` differs.
- `frontFace: 'ccw'`, depth `greater`, clear 0. Fragment targets not in `outputs` need `writeMask: 0`.

## Where WebGPU is not WebGL
- `flat` varyings come from the first corner (WebGL: the last).
- Points are one pixel: `gl_PointSize` is dropped (`pointSize: true` says so), `gl_PointCoord` is (0.5, 0.5).
- `discard` does not stop the shader; nothing is written all the same.

## Not there (throws)
`texture()` on integer samplers, `textureGrad` on shadow samplers, an array of samplers indexed by anything but a constant.
