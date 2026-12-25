// Fairy lights in the live picture. Rays would find them only now and then, so each is drawn as the oval its light makes behind the lens.
// "splat" adds them up in whole numbers, because several may fall on one pixel at the same time; "join" lays them over the finished picture.
struct View { eye: vec3f, tanX: f32, right: vec3f, tanY: f32, up: vec3f, lens: f32, fwd: vec3f, focus: f32 };
struct Points { view: View, res: vec2u, count: u32, scale: f32, pupil: vec2f, fog: f32, time: f32, low: vec3f, cell: f32, box: vec3u, fixed: u32, traced: vec2u, keep: f32, pad2: u32 }; // low, box: the cells of falling snow in view; fixed: so many lights stand still, the lamps of cars and trams come after them
struct Pixel { sum: vec4f, albedo: vec4f, normal: vec4f, direct: vec4f };
struct Spark { at: vec3f, r: f32, color: vec3f, pad: f32 };
@group(0) @binding(0) var<uniform> P: Points;
@group(0) @binding(1) var<storage, read> sparks: array<Spark>;
@group(0) @binding(2) var<storage, read> guide: array<vec4f>;            // w: metres to what the pixel shows
@group(0) @binding(3) var<storage, read_write> heap: array<atomic<u32>>;
@group(0) @binding(4) var<storage, read> picture: array<vec4f>;
@group(0) @binding(5) var<storage, read_write> lit: array<vec4f>;
@group(0) @binding(6) var<storage, read_write> shows: array<f32>;       // how much of each light showed until now, plus 1; 0: not known
@group(0) @binding(7) var<storage, read> film: array<Pixel>;            // direct.w: which actor a pixel shows, 0: none
const UNIT: f32 = 256.0;

fn bent(q: vec2f, k: f32) -> vec2f { let r2 = q.x * q.x + 0.18 * q.y * q.y; return q * vec2f(1.0 + k * r2, 1.0 + k * 0.45 * r2); }

/// Where the lens puts a point (seen from the eye), in pixels, and its depth; 0: outside.
fn image(v: vec3f) -> vec3f {
  let z = dot(v, P.view.fwd); if (z < 0.3) { return vec3f(0.0); }
  let t = vec2f(dot(v, P.view.right) / (z * P.view.tanX), dot(v, P.view.up) / (z * P.view.tanY)); if (any(abs(t) > vec2f(1.2))) { return vec3f(0.0); }
  var q = t; for (var k = 0; k < 3; k++) { q = t / (bent(q, P.view.lens) / select(q, vec2f(1e-4), abs(q) < vec2f(1e-4))); }
  return vec3f((vec2f(q.x, -q.y) * 0.5 + 0.5) * vec2f(P.res) - 0.5, z);
}

@compute @workgroup_size(64) fn splat(@builtin(global_invocation_id) id: vec3u, @builtin(num_workgroups) groups: vec3u) {
  let i = id.x + id.y * groups.x * 64u; if (i >= P.count) { return; }
  let s = sparks[i]; let v = s.at - P.view.eye; let e = image(v); if (e.z < 0.3) { shows[i] = 0.0; return; }
  // Lights hang on twigs finer than a pixel, which one frame hits and the next one misses: without a memory they all would twinkle.
  // That memory is for twigs only. Who walks past hides the light at once, and it is remembered as it was: else lights shine through people.
  let d = length(v) - 0.12; var seen = showing(e.xy, d); var hidden = 0.0; let was = shows[i];
  if (i < P.fixed) { hidden = passing(e.xy, d); if (hidden > 0.99) { if (P.keep == 0.0) { shows[i] = 0.0; } return; } seen = min(seen / (1.0 - hidden), 1.0); }
  if (was > 0.0) { seen = mix(seen, was - 1.0, P.keep); } shows[i] = seen + 1.0;
  draw(s.at, s.r, s.color * P.scale, seen * (1.0 - hidden));
}

/// How much shows of something so far away at this pixel: the traced pixels around it tell what stands before it.
fn showing(c: vec2f, d: f32) -> f32 {
  var seen = 0.0; let m = vec2i(floor((c + 0.5) * vec2f(P.traced) / vec2f(P.res)));
  for (var y = -1; y <= 1; y++) { for (var x = -1; x <= 1; x++) { let o = m + vec2i(x, y); if (any(o < vec2i(0)) || any(o >= vec2i(P.traced))) { continue; } if (guide[u32(o.y) * P.traced.x + u32(o.x)].w > d) { seen += 1.0 / 9.0; } } }
  return seen;
}
/// How much of the same pixels shows somebody or something that moves, nearer than that.
fn passing(c: vec2f, d: f32) -> f32 {
  var some = 0.0; var all_ = 0.0; let m = vec2i(floor((c + 0.5) * vec2f(P.traced) / vec2f(P.res)));
  for (var y = -1; y <= 1; y++) { for (var x = -1; x <= 1; x++) { let o = m + vec2i(x, y); if (any(o < vec2i(0)) || any(o >= vec2i(P.traced))) { continue; } let k = u32(o.y) * P.traced.x + u32(o.x); all_ += 1.0; if (film[k].direct.w > 0.5 && guide[k].w <= d) { some += 1.0; } } }
  return some / max(all_, 1.0); // of those in the picture: at its edge there are fewer
}
/// Adds the image of a small shining disc to the heap.
fn draw(at: vec3f, r: f32, color: vec3f, seen: f32) {
  let v = at - P.view.eye; let e = image(v); let z = e.z; if (z < 0.3) { return; } let size = vec2f(P.res); let c = e.xy; let d = length(v);
  if (seen <= 0.0 || all(color <= vec3f(0.0))) { return; }
  let px = 2.0 * vec2f(P.view.tanX, P.view.tanY) / size; let blur = min(P.pupil * abs(1.0 / z - 1.0 / P.view.focus) / px, vec2f(20.0, 28.0));
  let flux = 3.14159 * r * r / (d * d) / (px.x * px.y) * exp(-P.fog * d) * seen;
  let a = max(blur, vec2f(0.01)); let lo = max(vec2i(floor(c - blur - 1.8)), vec2i(0)); let hi = min(vec2i(ceil(c + blur + 1.8)), vec2i(P.res) - 1);
  let area = 3.14159 * (blur.x + 0.75) * (blur.y + 0.75);
  for (var y = lo.y; y <= hi.y; y++) { for (var x = lo.x; x <= hi.x; x++) {
    let o = vec2f(f32(x), f32(y)) - c; let k = length(o / a); var w = 1.0; if (k > 1.0) { let out = length(o) * (1.0 - 1.0 / k); w = exp(-out * out * 1.65); }
    if (w < 0.01) { continue; } let n = (u32(y) * P.res.x + u32(x)) * 3u; let light = vec3u(min(color * (flux * w / area * UNIT), vec3f(4.0e6)));
    atomicAdd(&heap[n], light.r); atomicAdd(&heap[n + 1u], light.g); atomicAdd(&heap[n + 2u], light.b);
  } }
}

/// Falling snow, as in `flake` in pathtrace.wgsl: the same flakes at the same places. Traced, they would be lost in the smoothing over time.
fn hash(x0: u32) -> u32 { var x = x0; x ^= x >> 16u; x *= 0x7feb352du; x ^= x >> 15u; x *= 0x846ca68bu; x ^= x >> 16u; return x; }
fn hash2(a: u32, b: u32) -> u32 { return hash(a ^ (hash(b) + 0x9e3779b9u + (a << 6u) + (a >> 2u))); }
fn h01(x: u32) -> f32 { return f32(hash(x) >> 8u) / 16777216.0; }
@compute @workgroup_size(64) fn flakes(@builtin(global_invocation_id) id: vec3u, @builtin(num_workgroups) groups: vec3u) {
  let i = id.x + id.y * groups.x * 64u; if (i >= P.box.x * P.box.y * P.box.z) { return; }
  let c = P.low + vec3f(f32(i % P.box.x), f32(i / P.box.x % P.box.y), f32(i / (P.box.x * P.box.y))); let n = vec3i(c);
  let id2 = hash2((bitcast<u32>(n.x) * 0x8da6b343u) ^ (bitcast<u32>(n.y) * 0xd8163841u), bitcast<u32>(n.z)); let r = mix(0.0018, 0.0066, h01(id2 + 4u) * h01(id2 + 5u));
  let at = (c + 0.1 + 0.8 * vec3f(h01(id2 + 1u), h01(id2 + 2u), h01(id2 + 3u))) * P.cell; let sink = vec3f(0.55, -1.25, 0.2);
  let e = image(at + sink * P.time - P.view.eye); if (e.z < 0.8) { return; }
  // What lights the street lights the flake: the picture around it says how much.
  var around = vec3f(0.0); let wide = 0.09 * f32(P.res.y); for (var k = 0; k < 8; k++) { let a = 0.7854 * f32(k); let q = clamp(vec2i(e.xy + vec2f(cos(a), sin(a)) * wide * (0.4 + 0.3 * f32(k % 3))), vec2i(0), vec2i(P.res) - 1); around += min(picture[u32(q.y) * P.res.x + u32(q.x)].rgb, vec3f(6.0)) / 8.0; }
  for (var k = 0; k < 3; k++) { let q = at + sink * (P.time + 0.0035 * (f32(k) + 0.5)); draw(q, r, around * 0.8, showing(image(q - P.view.eye).xy, length(q - P.view.eye))); } // the way it falls while the shutter is open
}

@compute @workgroup_size(8, 8) fn join(@builtin(global_invocation_id) id: vec3u) {
  if (any(id.xy >= P.res)) { return; }
  let i = id.y * P.res.x + id.x; let n = i * 3u;
  lit[i] = vec4f(picture[i].rgb + vec3f(f32(atomicExchange(&heap[n], 0u)), f32(atomicExchange(&heap[n + 1u], 0u)), f32(atomicExchange(&heap[n + 2u], 0u))) / UNIT, 1.0);
}
