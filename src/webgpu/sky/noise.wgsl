// A block of noise that repeats, for the clouds: r billowy shapes (Perlin turned into cells, after A. Schneider, "The Real-time Volumetric
// Cloudscapes of Horizon: Zero Dawn", SIGGRAPH 2015), g, b, a cells ever finer.
@group(0) @binding(0) var outNoise: texture_storage_3d<rgba8unorm, write>;
const N = 64.0;

fn hash3(p: vec3u) -> vec3f {
  var v = p * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> vec3u(16u);
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  return vec3f(v >> vec3u(8u)) / 16777216.0;
}
fn wrap(c: vec3f, n: f32) -> vec3u { return vec3u(c - n * floor(c / n)); }

fn cells(p: vec3f, n: f32) -> f32 {
  let q = p * n; let i = floor(q); let f = q - i;
  var best = 1.0;
  for (var z = -1.0; z <= 1.0; z += 1.0) { for (var y = -1.0; y <= 1.0; y += 1.0) { for (var x = -1.0; x <= 1.0; x += 1.0) {
    let o = vec3f(x, y, z);
    let d = o + hash3(wrap(i + o, n)) - f;
    best = min(best, dot(d, d));
  } } }
  return 1.0 - sqrt(best);
}
fn grad(i: vec3f, f: vec3f, n: f32) -> f32 { return dot(hash3(wrap(i, n) + 101u) * 2.0 - 1.0, f); }
fn perlin(p: vec3f, n: f32) -> f32 {
  let q = p * n; let i = floor(q); let f = q - i; let u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(mix(grad(i, f, n), grad(i + vec3f(1, 0, 0), f - vec3f(1, 0, 0), n), u.x), mix(grad(i + vec3f(0, 1, 0), f - vec3f(0, 1, 0), n), grad(i + vec3f(1, 1, 0), f - vec3f(1, 1, 0), n), u.x), u.y),
             mix(mix(grad(i + vec3f(0, 0, 1), f - vec3f(0, 0, 1), n), grad(i + vec3f(1, 0, 1), f - vec3f(1, 0, 1), n), u.x), mix(grad(i + vec3f(0, 1, 1), f - vec3f(0, 1, 1), n), grad(i + vec3f(1, 1, 1), f - vec3f(1, 1, 1), n), u.x), u.y), u.z);
}

@compute @workgroup_size(4, 4, 4) fn main(@builtin(global_invocation_id) id: vec3u) {
  let p = (vec3f(id) + 0.5) / N;
  var soft = 0.0; var a = 0.55;
  for (var o = 0; o < 4; o++) { let n = 4.0 * f32(1u << u32(o)); soft += a * perlin(p, n); a *= 0.55; }
  soft = clamp(soft * 0.8 + 0.5, 0.0, 1.0);
  let w1 = cells(p, 4.0); let w2 = cells(p, 8.0); let w3 = cells(p, 16.0); let w4 = cells(p, 32.0);
  let billow = w1 * 0.625 + w2 * 0.25 + w3 * 0.125;
  let shape = clamp((soft - (billow - 1.0)) / (2.0 - billow), 0.0, 1.0);
  textureStore(outNoise, id, vec4f(shape, w2 * 0.625 + w3 * 0.25 + w4 * 0.125, w3 * 0.75 + w4 * 0.25, soft));
}
