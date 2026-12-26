// GLSL's types as objects (one per type, so that equal types are the same object), their names in WGSL, and the names WGSL keeps for itself.

const scalar = (name, b, wgsl) => ({ k: 's', b, n: 1, name, wgsl });
export const FLOAT = scalar('float', 'f', 'f32'), INT = scalar('int', 'i', 'i32'), UINT = scalar('uint', 'u', 'u32'), BOOL = scalar('bool', 'b', 'bool');
export const VOID = { k: 'void', name: 'void', wgsl: '' };
export const SCALAR = { f: FLOAT, i: INT, u: UINT, b: BOOL };
export const TYPES = { void: VOID, float: FLOAT, int: INT, uint: UINT, bool: BOOL };

const VEC = { f: [], i: [], u: [], b: [] };
for (const [b, prefix, end] of [['f', 'vec', 'f'], ['i', 'ivec', 'i'], ['u', 'uvec', 'u'], ['b', 'bvec', '']]) {
  VEC[b][1] = SCALAR[b];
  for (let n = 2; n <= 4; n++) VEC[b][n] = TYPES[prefix + n] = { k: 'v', b, n, name: prefix + n, wgsl: end ? `vec${n}${end}` : `vec${n}<bool>` };
}
/** vec('f', 3) is vec3; with n = 1 the scalar */
export const vec = (b, n) => VEC[b][n];

const MAT = [];
for (let c = 2; c <= 4; c++) {
  MAT[c] = [];
  for (let r = 2; r <= 4; r++) {
    const t = { k: 'm', b: 'f', c, r, name: c === r ? `mat${c}` : `mat${c}x${r}`, wgsl: `mat${c}x${r}f` };
    MAT[c][r] = TYPES[`mat${c}x${r}`] = t;
    if (c === r) TYPES[`mat${c}`] = t;
  }
}
/** c columns of r rows */
export const mat = (c, r) => MAT[c][r];

for (const [prefix, b, sample] of [['', 'f', 'float'], ['i', 'i', 'sint'], ['u', 'u', 'uint']]) {
  for (const [end, dim, kind] of [['2D', '2d', '2d'], ['3D', '3d', '3d'], ['Cube', 'cube', 'cube'], ['2DArray', '2d-array', '2d_array']]) {
    const name = `${prefix}sampler${end}`;
    TYPES[name] = { k: 'x', name, b, dim, sample, shadow: false, wgsl: `texture_${kind}<${SCALAR[b].wgsl}>` };
  }
}
for (const [name, dim, kind] of [['sampler2DShadow', '2d', '2d'], ['samplerCubeShadow', 'cube', 'cube'], ['sampler2DArrayShadow', '2d-array', '2d_array']]) {
  TYPES[name] = { k: 'x', name, b: 'f', dim, sample: 'depth', shadow: true, wgsl: `texture_depth_${kind}` };
}

const arrays = new Map();
export function array(of, len) {
  let own = arrays.get(of);
  if (!own) arrays.set(of, own = new Map());
  let got = own.get(len);
  if (!got) own.set(len, got = { k: 'a', of, len, name: `${of.name}[${len}]`, wgsl: `array<${of.wgsl}, ${len}>` });
  return got;
}

export const isNumber = (t) => (t.k === 's' || t.k === 'v') && t.b !== 'b';
export const isFloat = (t) => (t.k === 's' || t.k === 'v') && t.b === 'f';
export const isInteger = (t) => (t.k === 's' || t.k === 'v') && (t.b === 'i' || t.b === 'u');

/** Words that no name in the WGSL we write may be: its keywords and reserved words, its types and its own functions, and the few names we take. */
export const RESERVED = new Set((
  // keywords and reserved words
  'alias break case const const_assert continue continuing default diagnostic discard else enable false fn for if let loop override requires return struct switch true var while '
  + 'NULL Self abstract active alignas alignof as asm asm_fragment async attribute auto await become binding_array cast catch class co_await co_return co_yield coherent column_major common '
  + 'compile compile_fragment concept const_cast consteval constexpr constinit crate debugger decltype delete demote demote_to_helper do dynamic_cast enum explicit export extends extern external '
  + 'fallthrough filter final finally friend from fxgroup get goto groupshared highp impl implements import inline instanceof interface layout lowp macro macro_rules match mediump meta mod module '
  + 'move mut mutable namespace new nil noexcept noinline nointerpolation non_coherent noncoherent noperspective null nullptr of operator package packoffset partition pass patch pixelfragment precise '
  + 'precision premerge priv protected pub public readonly ref regardless register reinterpret_cast require resource restrict self set shared sizeof smooth snorm static static_assert static_cast std '
  + 'subroutine super target template this thread_local throw trait try type typedef typeid typename typeof union unless unorm unsafe unsized use using varying virtual volatile wgsl where with writeonly yield '
  // types
  + 'bool i32 u32 f32 f16 vec2 vec3 vec4 vec2f vec3f vec4f vec2i vec3i vec4i vec2u vec3u vec4u vec2h vec3h vec4h mat2x2 mat2x3 mat2x4 mat3x2 mat3x3 mat3x4 mat4x2 mat4x3 mat4x4 '
  + 'mat2x2f mat2x3f mat2x4f mat3x2f mat3x3f mat3x4f mat4x2f mat4x3f mat4x4f array atomic ptr sampler sampler_comparison texture_1d texture_2d texture_2d_array texture_3d texture_cube texture_cube_array '
  + 'texture_multisampled_2d texture_depth_2d texture_depth_2d_array texture_depth_cube texture_depth_cube_array texture_depth_multisampled_2d texture_external texture_storage_2d '
  // built-in functions
  + 'abs acos acosh all any arrayLength asin asinh atan atanh atan2 bitcast ceil clamp cos cosh countLeadingZeros countOneBits countTrailingZeros cross degrees determinant distance dot dot4U8Packed '
  + 'dot4I8Packed exp exp2 extractBits faceForward firstLeadingBit firstTrailingBit floor fma fract frexp insertBits inverseSqrt ldexp length log log2 max min mix modf normalize pow quantizeToF16 radians '
  + 'reflect refract reverseBits round saturate select sign sin sinh smoothstep sqrt step tan tanh transpose trunc dpdx dpdxCoarse dpdxFine dpdy dpdyCoarse dpdyFine fwidth fwidthCoarse fwidthFine '
  + 'textureDimensions textureGather textureGatherCompare textureLoad textureNumLayers textureNumLevels textureNumSamples textureSample textureSampleBias textureSampleCompare textureSampleCompareLevel '
  + 'textureSampleGrad textureSampleLevel textureSampleBaseClampToEdge textureStore storageBarrier textureBarrier workgroupBarrier workgroupUniformLoad pack4x8snorm pack4x8unorm pack4xI8 pack4xU8 '
  + 'pack4xI8Clamp pack4xU8Clamp pack2x16snorm pack2x16unorm pack2x16float unpack4x8snorm unpack4x8unorm unpack4xI8 unpack4xU8 unpack2x16snorm unpack2x16unorm unpack2x16float subgroupAdd '
  // ours
  + 'frame obj mtl Frame ObjectData Material Varyings Pictures vs fs _'
).split(/\s+/));
