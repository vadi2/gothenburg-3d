# Shaders: GLSL to WGSL (first version)

## What there is
`src/webgpu/glsl/to-wgsl.js` (`toWGSL({ vertex, fragment })`), with `preprocess.js`, `parse.js`, `builtins.js`, `types.js`. Plain JavaScript, no DOM.
Returns `code` (entry points `vs`, `fs`), `attributes`, `uniforms`, `uniformSize`, `textures`, `usesFrame`, `usesObject`, `outputs`, `discards`, `fragDepth`, `pointSize`. Throws on what it does not know.

## Measured (26 December)
All 202 programs of the city translate (`node scripts/webgpu/translate-all.mjs corpus.json`), and all 202 modules link into render pipelines with the five SURFACE targets and depth32float on the workbench (SwiftShader).
In Node: median 1.3 ms, 90 % 3 ms, most 13 ms per program. Whether the pictures are right is not yet checked.

## What the renderer must do
- Ask for `requiredLimits.maxColorAttachmentBytesPerSample` >= 40 (the five pictures; the default is 32).
- Bind groups: 0.0 `Frame` (all of FRAME), 1.0 `ObjectData` (all of OBJECT), 1.1.. OBJECT_TEXTURES in that order (their samplers, if ever, after them), 2.0 the material's struct (only if `uniformSize` > 0), then textures and samplers from 2.1.
- `samplerBinding: null` means the texture is only fetched: its layout may be `unfilterable-float` (gHeights, gFine, gDepth, bones).
- `uniforms`: `offset + i * stride` for element i; bool is a u32; columns of mat3 are 16 bytes apart (mat2: 8). `name` may be a path, `a.b` or `list[1].x`.
- Vertex buffers: one `float32xN` (int: `sint32xN`) per attribute location; `mat4` takes `columns` locations. Draw with `firstInstance` 0, or `gl_InstanceID` differs from WebGL's.
- `frontFace: 'ccw'`, depth `greater`, clear 0. Fragment targets not in `outputs` need `writeMask: 0`.
