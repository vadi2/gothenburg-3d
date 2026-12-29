// What all shader programs of the WebGPU renderer share: the numbers of one picture (group 0) and of one object (group 1), and the pictures that a surface is
// written into. to-wgsl.js puts uniforms with these names here and all others into the material's own (group 2). Group 3 is free for traced light.
// Types are GLSL's. The order is the order in memory; `offsets()` gives where each lies (WGSL's rules for uniform buffers).
export const FRAME = [
  ['projectionMatrix', 'mat4'],       // three's own: depth -w..w. The end of each vertex shader turns it into WebGPU's, near = 1, far = 0
  ['viewMatrix', 'mat4'],
  ['gClipNow', 'mat4'],               // city -> clip, without the shake (jitter) that smooths edges; the same for the picture before
  ['gClipWas', 'mat4'],
  ['gInverse', 'mat4'],               // clip -> city, with three's depth (-1..1), without the shake
  ['cameraPosition', 'vec3'],
  ['isOrthographic', 'bool'],
  ['gSize', 'vec4'],                  // width, height, 1 / width, 1 / height, pixels
  ['gShake', 'vec4'],                 // xy: the shake of this picture, in pixels; z: number of the picture; w: seconds
  ['sunLights', 'SunLight[1]'],       // struct SunLight { vec3 direction; vec3 color; }, direction in view space as three has it
  ['hemisphereLights', 'HemisphereLight[1]'], // struct HemisphereLight { vec3 direction; vec3 skyColor; vec3 groundColor; }
  ['ambientLightColor', 'vec3'],
  ['toneMappingExposure', 'float'],
];
export const OBJECT = [
  ['modelMatrix', 'mat4'], ['modelViewMatrix', 'mat4'], ['normalMatrix', 'mat3'], ['gModelWas', 'mat4'],
  ['bindMatrix', 'mat4'], ['bindMatrixInverse', 'mat4'],
  ['gUnlit', 'float'], ['gMoves', 'float'], ['receiveShadow', 'bool'],
];
/** Textures that belong to an object, not to its material: group 1, bindings 1, 2, ... */
export const OBJECT_TEXTURES = ['boneTexture', 'morphTargetsTexture'];

const SIZE = { float: [4, 4], int: [4, 4], uint: [4, 4], bool: [4, 4], vec2: [8, 8], ivec2: [8, 8], vec3: [12, 16], ivec3: [12, 16], vec4: [16, 16], ivec4: [16, 16], mat3: [48, 16], mat4: [64, 16], 'SunLight[1]': [32, 16], 'HemisphereLight[1]': [48, 16] };
export const align = (n, to) => Math.ceil(n / to) * to;
/** list -> { name: byte offset, ..., size } */
export function offsets(list) {
  let at = 0; const out = {};
  for (const [name, type] of list) { const [size, to] = SIZE[type]; at = align(at, to); out[name] = at; at += size; }
  out.size = align(at, 16);
  return out;
}

/** The pictures of a surface, by their location in the shaders: see glsl/chunks.js. */
export const SURFACE = [
  { name: 'colour', format: 'rgba8unorm-srgb' },
  { name: 'shape', format: 'rgba16float' },
  { name: 'kind', format: 'rgba8unorm' },
  { name: 'glow', format: 'rgba16float' },
  { name: 'way', format: 'rgba16float' },
];
export const DEPTH = 'depth32float'; // near = 1, far away = 0, nothing there = 0

const WGSL = { float: 'f32', int: 'i32', uint: 'u32', bool: 'u32', vec2: 'vec2f', vec3: 'vec3f', vec4: 'vec4f', mat3: 'mat3x3f', mat4: 'mat4x4f', 'SunLight[1]': 'array<SunLight, 1>', 'HemisphereLight[1]': 'array<HemisphereLight, 1>' };
/** FRAME for shaders written by hand: `frame.gSize` and so on, at @group(group) @binding(0). */
export const frameWGSL = (group) => /* wgsl */`
struct SunLight { direction: vec3f, color: vec3f }
struct HemisphereLight { direction: vec3f, skyColor: vec3f, groundColor: vec3f }
struct Frame {
${FRAME.map(([name, type]) => `  ${name}: ${WGSL[type]},`).join('\n')}
}
@group(${group}) @binding(0) var<uniform> frame: Frame;
`;
