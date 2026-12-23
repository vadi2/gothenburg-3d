// Walking people, bent on the graphics card: `bend` puts the triangles of everybody between two moments of their step cycle,
// `refit` then fits the boxes of their trees around them, from the leaves up. The trees themselves (src/bvh.cpp) stay as they were built.
struct Walker { a: u32, b: u32, u: f32, corner: u32, tri: u32, node: u32, box: u32, pad: u32 }; // moments a and b, mixed by u; where their corners, triangles, nodes and boxes begin
struct Part { first: u32, count: u32, wide: u32, pad: u32 };
@group(0) @binding(0) var<uniform> U: Part;
@group(0) @binding(1) var<storage, read> walkers: array<Walker>;
@group(0) @binding(2) var<storage, read> moments: array<vec4u>;             // x, y, z, normal
@group(0) @binding(3) var<storage, read> corners: array<vec4u>;             // three corners, walker
@group(0) @binding(4) var<storage, read_write> tris: array<f32>;            // 10 numbers each: corner, two edges, material
@group(0) @binding(5) var<storage, read_write> attrs: array<u32>;           // 7 numbers each, normals first
@group(0) @binding(6) var<storage, read_write> nodes: array<u32>;           // 20 numbers each
@group(0) @binding(7) var<storage, read_write> boxes: array<vec4f>;         // 2 per node
@group(0) @binding(8) var<storage, read> list: array<vec2u>;                // node, walker; the deepest first

fn decode(n: u32) -> vec3f {
  let e = unpack2x16snorm(n); let y = 1.0 - abs(e.x) - abs(e.y);
  if (y < 0.0) { return vec3f((1.0 - abs(e.y)) * select(1.0, -1.0, e.x < 0.0), y, (1.0 - abs(e.x)) * select(1.0, -1.0, e.y < 0.0)); }
  return vec3f(e.x, y, e.y);
}
fn encode(v: vec3f) -> u32 {
  let n = v / max(abs(v.x) + abs(v.y) + abs(v.z), 1e-9); var e = n.xz;
  if (n.y < 0.0) { e = vec2f((1.0 - abs(n.z)) * select(1.0, -1.0, n.x < 0.0), (1.0 - abs(n.x)) * select(1.0, -1.0, n.z < 0.0)); }
  return pack2x16snorm(e);
}
struct Corner { p: vec3f, n: u32 };
fn corner(w: Walker, v: u32) -> Corner { let a = moments[w.a + v]; let b = moments[w.b + v]; return Corner(mix(bitcast<vec3f>(a.xyz), bitcast<vec3f>(b.xyz), w.u), encode(mix(normalize(decode(a.w)), normalize(decode(b.w)), w.u))); }

@compute @workgroup_size(64) fn bend(@builtin(global_invocation_id) id: vec3u) {
  let i = U.first + id.y * U.wide + id.x; if (i >= U.first + U.count) { return; }
  let c = corners[i]; let w = walkers[c.w]; let a = corner(w, c.x); let b = corner(w, c.y); let d = corner(w, c.z); let e1 = b.p - a.p; let e2 = d.p - a.p;
  let t = (w.tri + i - w.corner) * 10u; tris[t] = a.p.x; tris[t + 1u] = a.p.y; tris[t + 2u] = a.p.z; tris[t + 3u] = e1.x; tris[t + 4u] = e1.y; tris[t + 5u] = e1.z; tris[t + 6u] = e2.x; tris[t + 7u] = e2.y; tris[t + 8u] = e2.z;
  let q = (w.tri + i - w.corner) * 7u; attrs[q] = a.n; attrs[q + 1u] = b.n; attrs[q + 2u] = d.n;
}

fn point(at: u32) -> vec3f { return vec3f(tris[at], tris[at + 1u], tris[at + 2u]); }
@compute @workgroup_size(64) fn refit(@builtin(global_invocation_id) id: vec3u) {
  let i = U.first + id.y * U.wide + id.x; if (i >= U.first + U.count) { return; }
  let me = list[i]; let w = walkers[me.y]; let at = me.x * 20u; let head = nodes[at + 3u]; let inner = head >> 24u; let kids = nodes[at + 4u]; let first = nodes[at + 5u];
  var lo: array<vec3f, 8>; var hi: array<vec3f, 8>; var all0 = vec3f(1e30); var all1 = vec3f(-1e30); var used = 0u;
  for (var s = 0u; s < 8u; s++) {
    let what = (nodes[at + 6u + s / 4u] >> (s % 4u * 8u)) & 255u; if (what == 0u) { continue; } used |= 1u << s;
    if (((inner >> s) & 1u) != 0u) { let k = (kids + countOneBits(inner & ((1u << s) - 1u)) - w.node + w.box) * 2u; lo[s] = boxes[k].xyz; hi[s] = boxes[k + 1u].xyz; }
    else { var a = vec3f(1e30); var b = vec3f(-1e30); let n = countOneBits(what >> 5u);
      for (var k = 0u; k < n; k++) { let t = (first + (what & 31u) + k) * 10u; let p = point(t); let q = p + point(t + 3u); let r = p + point(t + 6u); a = min(a, min(p, min(q, r))); b = max(b, max(p, max(q, r))); }
      lo[s] = a - 1e-5; hi[s] = b + 1e-5; }
    all0 = min(all0, lo[s]); all1 = max(all1, hi[s]);
  }
  boxes[(me.x - w.node + w.box) * 2u] = vec4f(all0, 0.0); boxes[(me.x - w.node + w.box) * 2u + 1u] = vec4f(all1, 0.0);
  // Eight bits per side, rounded outwards.
  let size = max(all1 - all0, vec3f(1e-6)) * 1.0001; var ex = vec3i(ceil(log2(size / 255.0))); 
  for (var k = 0; k < 3; k++) { if (255.0 * bitcast<f32>(u32(ex[k] + 127) << 23u) < size[k]) { ex[k]++; } }
  let step = vec3f(bitcast<f32>(u32(ex.x + 127) << 23u), bitcast<f32>(u32(ex.y + 127) << 23u), bitcast<f32>(u32(ex.z + 127) << 23u));
  var q: array<u32, 12>;
  for (var s = 0u; s < 8u; s++) { if (((used >> s) & 1u) == 0u) { continue; }
    let a = vec3u(clamp(floor((lo[s] - all0) / step - 0.01), vec3f(0.0), vec3f(255.0))); let b = vec3u(clamp(ceil((hi[s] - all0) / step + 0.01), vec3f(0.0), vec3f(255.0)));
    for (var k = 0u; k < 3u; k++) { q[k * 2u + s / 4u] |= a[k] << (s % 4u * 8u); q[6u + k * 2u + s / 4u] |= b[k] << (s % 4u * 8u); } }
  nodes[at] = bitcast<u32>(all0.x); nodes[at + 1u] = bitcast<u32>(all0.y); nodes[at + 2u] = bitcast<u32>(all0.z);
  nodes[at + 3u] = (u32(ex.x) & 255u) | ((u32(ex.y) & 255u) << 8u) | ((u32(ex.z) & 255u) << 16u) | (inner << 24u);
  for (var k = 0u; k < 12u; k++) { nodes[at + 8u + k] = q[k]; }
}
