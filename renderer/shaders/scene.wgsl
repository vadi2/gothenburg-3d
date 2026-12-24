// Data shared by every pass. Keep in step with src/scene.h, src/bvh.h and src/renderer.h.
const PI = 3.14159265359;
const M_OPAQUE = 0u; const M_WINDOW = 1u; const M_WATER = 2u; const M_LEAF = 3u; const M_GLASS = 4u; const M_EMIT = 5u; const M_PAINT = 6u; const M_SHOP = 7u; const M_SMOKE = 8u;
const F_WET = 1u; const F_UV = 2u; const F_CUTOUT = 4u; const F_GROUND = 8u; const F_MIRRORLIKE = 16u; const F_TURN = 32u; const F_ATLAS = 64u; const F_TANGENT = 128u; const F_ROAD = 256u; const F_DYE = 512u;
const T_CUTOUT = 0x10000u; const T_CLEAR = 0x20000u; const T_SMOKE = 0x40000u; // in TriAttr.mat, above the material number

struct Globals {
  eye: vec3f, frame: u32,
  right: vec3f, tanX: f32,          // half width and height of the picture at 1 m
  up: vec3f, tanY: f32,
  fwd: vec3f, focus: f32,
  sun: vec3f, sunCos: f32,
  sunRad: vec3f, wet: f32,
  res: vec2u, spp: u32, bounces: u32,
  lens: vec4f,                      // pupil half width, half height (m), barrel distortion, cat's eye
  fog: vec4f,                       // density per m, height falloff per m, g of the phase function, base height
  envRot: vec2f, envScale: f32, night: f32,
  tile: vec4u,                      // first pixel, size
  time: f32, clampAt: f32, lights: u32, lightScale: f32,
  jitter: vec2f, live: u32, first: u32, // live: every pixel of a frame is shifted alike; first: number of this frame's first sample
  snow: vec4f,                      // how much lies, flakes per cubic metre, half width (m) of the trodden path, -
  trod: vec4f,                      // the path: a point on it (x, z), its direction (x, z)
};
struct Tri { v0: array<f32, 3>, e1: array<f32, 3>, e2: array<f32, 3> };  // 36 bytes: the largest buffer, so nothing else is in it
fn v3(a: array<f32, 3>) -> vec3f { return vec3f(a[0], a[1], a[2]); }
struct TriAttr { n: array<u32, 3>, uv: array<u32, 3>, color: u32, mat: u32 };
struct Instance { inv: mat3x4f, fwd: mat3x4f, root: u32, tint: u32, seed: u32, actor: u32 };
struct Material {
  color: vec3f, rough: f32, emit: vec3f, metal: f32,
  layer: i32, scale: f32, bump: f32, texMix: f32,
  kind: u32, flags: u32, spec: f32, extra: f32,
};
struct Light { p: vec3f, r: f32, color: vec3f, cosCut: f32, dir: vec3f, pad: f32 };

@group(0) @binding(0) var<uniform> G: Globals;
@group(0) @binding(1) var<storage, read> nodes: array<array<vec4u, 5>>;
@group(0) @binding(2) var<storage, read> tris: array<Tri>;
@group(0) @binding(3) var<storage, read> attrs: array<TriAttr>;
@group(0) @binding(4) var<storage, read> instances: array<Instance>;
@group(0) @binding(5) var<storage, read> materials: array<Material>;
@group(0) @binding(6) var<storage, read> lights: array<Light>;            // header, lamps, cells: see lightList() in src/renderer.cpp
@group(0) @binding(7) var<storage, read> envAlias: array<vec4f>; // probability, alias, pdf, spare
@group(0) @binding(8) var envMap: texture_2d<f32>;
@group(0) @binding(9) var texColor: texture_2d_array<f32>;        // albedo, height or opacity
@group(0) @binding(10) var texDetail: texture_2d_array<f32>;      // normal xy, roughness, occlusion
@group(0) @binding(11) var smooth_: sampler;
@group(0) @binding(12) var signs: texture_2d<f32>;                 // shop signs, awning stripes, chalk boards
@group(0) @binding(13) var rooms: texture_2d<f32>;                 // 4 x 7 shop interiors: upper half what stands in the window, lower half the back wall

fn octDecode(n: u32) -> vec3f {
  let e = unpack2x16snorm(n);
  let y = 1.0 - abs(e.x) - abs(e.y);
  var v = vec3f(e.x, y, e.y);
  if (y < 0.0) { v = vec3f((1.0 - abs(e.y)) * select(1.0, -1.0, e.x < 0.0), y, (1.0 - abs(e.x)) * select(1.0, -1.0, e.y < 0.0)); }
  return normalize(v);
}
fn toLinear(c: vec3f) -> vec3f { return select(c / 12.92, pow((c + 0.055) / 1.055, vec3f(2.4)), c > vec3f(0.04045)); }
fn luma(c: vec3f) -> f32 { return dot(c, vec3f(0.2126, 0.7152, 0.0722)); }
fn hash(x0: u32) -> u32 { var x = x0; x ^= x >> 16u; x *= 0x7feb352du; x ^= x >> 15u; x *= 0x846ca68bu; x ^= x >> 16u; return x; }
fn hash2(a: u32, b: u32) -> u32 { return hash(a ^ (hash(b) + 0x9e3779b9u + (a << 6u) + (a >> 2u))); }
fn h01(x: u32) -> f32 { return f32(hash(x) >> 8u) / 16777216.0; }
fn cell01(p: vec2f, seed: u32) -> f32 { let i = vec2i(floor(p)); return h01((bitcast<u32>(i.x) * 0x8da6b343u) ^ (bitcast<u32>(i.y) * 0xd8163841u) ^ seed); }
fn noise(p: vec2f, seed: u32) -> f32 {
  let i = floor(p); var f = p - i; f = f * f * (3.0 - 2.0 * f);
  return mix(mix(cell01(i, seed), cell01(i + vec2f(1, 0), seed), f.x), mix(cell01(i + vec2f(0, 1), seed), cell01(i + vec2f(1, 1), seed), f.x), f.y);
}
fn fbm(p: vec2f, seed: u32) -> f32 { return 0.55 * noise(p, seed) + 0.28 * noise(p * 2.17 + 3.1, seed + 1u) + 0.17 * noise(p * 4.63 + 7.7, seed + 2u); }
fn basis(n: vec3f) -> mat3x3f {
  let s = select(-1.0, 1.0, n.z >= 0.0); let a = -1.0 / (s + n.z); let b = n.x * n.y * a;
  return mat3x3f(vec3f(1.0 + s * n.x * n.x * a, s * b, -s * n.x), vec3f(b, s + n.y * n.y * a, -n.y), n);
}
