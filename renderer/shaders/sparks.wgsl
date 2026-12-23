// Fairy lights in the live picture. Rays would find them only now and then, so each is drawn as the oval its light makes behind the lens.
// "splat" adds them up in whole numbers, because several may fall on one pixel at the same time; "join" lays them over the finished picture.
struct View { eye: vec3f, tanX: f32, right: vec3f, tanY: f32, up: vec3f, lens: f32, fwd: vec3f, focus: f32 };
struct Points { view: View, res: vec2u, count: u32, scale: f32, pupil: vec2f, fog: f32, pad: f32 };
struct Spark { at: vec3f, r: f32, color: vec3f, pad: f32 };
@group(0) @binding(0) var<uniform> P: Points;
@group(0) @binding(1) var<storage, read> sparks: array<Spark>;
@group(0) @binding(2) var<storage, read> guide: array<vec4f>;            // w: metres to what the pixel shows
@group(0) @binding(3) var<storage, read_write> heap: array<atomic<u32>>;
@group(0) @binding(4) var<storage, read> picture: array<vec4f>;
@group(0) @binding(5) var<storage, read_write> lit: array<vec4f>;
const UNIT: f32 = 256.0;

fn bent(q: vec2f, k: f32) -> vec2f { let r2 = q.x * q.x + 0.18 * q.y * q.y; return q * vec2f(1.0 + k * r2, 1.0 + k * 0.45 * r2); }

@compute @workgroup_size(64) fn splat(@builtin(global_invocation_id) id: vec3u, @builtin(num_workgroups) groups: vec3u) {
  let i = id.x + id.y * groups.x * 64u; if (i >= P.count) { return; }
  let s = sparks[i]; let v = s.at - P.view.eye; let z = dot(v, P.view.fwd); if (z < 0.3) { return; }
  let t = vec2f(dot(v, P.view.right) / (z * P.view.tanX), dot(v, P.view.up) / (z * P.view.tanY)); if (any(abs(t) > vec2f(1.2))) { return; }
  var q = t; for (var k = 0; k < 3; k++) { q = t / (bent(q, P.view.lens) / select(q, vec2f(1e-4), abs(q) < vec2f(1e-4))); }
  let size = vec2f(P.res); let c = (vec2f(q.x, -q.y) * 0.5 + 0.5) * size - 0.5; let d = length(v);
  // How much of it shows: the pixels around it tell what stands before it.
  var seen = 0.0; let m = vec2i(round(c)); for (var y = -1; y <= 1; y++) { for (var x = -1; x <= 1; x++) { let e = m + vec2i(x, y); if (any(e < vec2i(0)) || any(e >= vec2i(P.res))) { continue; } if (guide[u32(e.y) * P.res.x + u32(e.x)].w > d - 0.12) { seen += 1.0 / 9.0; } } }
  if (seen <= 0.0) { return; }
  let px = 2.0 * vec2f(P.view.tanX, P.view.tanY) / size; let blur = min(P.pupil * abs(1.0 / z - 1.0 / P.view.focus) / px, vec2f(14.0, 20.0));
  let flux = 3.14159 * s.r * s.r / (d * d) / (px.x * px.y) * P.scale * exp(-P.fog * d) * seen;
  let a = max(blur, vec2f(0.01)); let lo = max(vec2i(floor(c - blur - 1.8)), vec2i(0)); let hi = min(vec2i(ceil(c + blur + 1.8)), vec2i(P.res) - 1);
  let area = 3.14159 * (blur.x + 0.75) * (blur.y + 0.75);
  for (var y = lo.y; y <= hi.y; y++) { for (var x = lo.x; x <= hi.x; x++) {
    let o = vec2f(f32(x), f32(y)) - c; let k = length(o / a); var w = 1.0; if (k > 1.0) { let out = length(o) * (1.0 - 1.0 / k); w = exp(-out * out * 1.65); }
    if (w < 0.01) { continue; } let n = (u32(y) * P.res.x + u32(x)) * 3u; let light = vec3u(min(s.color * (flux * w / area * UNIT), vec3f(4.0e6)));
    atomicAdd(&heap[n], light.r); atomicAdd(&heap[n + 1u], light.g); atomicAdd(&heap[n + 2u], light.b);
  } }
}

@compute @workgroup_size(8, 8) fn join(@builtin(global_invocation_id) id: vec3u) {
  if (any(id.xy >= P.res)) { return; }
  let i = id.y * P.res.x + id.x; let n = i * 3u;
  lit[i] = vec4f(picture[i].rgb + vec3f(f32(atomicExchange(&heap[n], 0u)), f32(atomicExchange(&heap[n + 1u], 0u)), f32(atomicExchange(&heap[n + 2u], 0u))) / UNIT, 1.0);
}
