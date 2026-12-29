// Rays through the city around the rider: a tree over all instances (two: what stands still and what moves), a tree of its own for every mesh, eight children per node
// (after Ylitie, Karras & Laine 2017; the walk of renderer/shaders/trace.wgsl). What the words mean: bvh.js. pick.js does the same in JavaScript.
struct Hit { t: f32, instance: u32, triangle: u32, bary: vec2f, normal: vec3f, colour: vec3f, glow: vec3f, moved: bool } // t < 0: nothing

struct RaysInstance { r0: vec4f, r1: vec4f, r2: vec4f, mesh: u32, tint: u32, flags: u32, number: u32 } // rows of city -> mesh; w: the mesh's centre in the city
struct RaysTri { ax: f32, ay: f32, az: f32, bx: f32, by: f32, bz: f32, cx: f32, cy: f32, cz: f32, colour: u32, id: u32 } // corner and the two edges from it
struct RaysNode { w: array<vec4u, 5> }
struct RaysFound { t: f32, record: u32, tri: u32, bary: vec2f }

// [0]: root of the still tree, of the moving one. Then two per mesh: (first node, first triangle, generation, -) and its glow.
@group(RAYS_GROUP) @binding(0) var<storage, read> rays_table: array<vec4u>;
@group(RAYS_GROUP) @binding(1) var<storage, read> rays_instances: array<RaysInstance>;
@group(RAYS_GROUP) @binding(2) var<storage, read> rays_top: array<RaysNode>;
@group(RAYS_GROUP) @binding(3) var<storage, read> rays_nodes: array<RaysNode>;
@group(RAYS_GROUP) @binding(4) var<storage, read> rays_tris: array<RaysTri>;

var<private> rays_stack: array<vec2u, 40>;

fn rays_chance(seed: f32, instance: u32, triangle: u32) -> f32 {
  var h = bitcast<u32>(seed) ^ (instance * 0x9e3779b1u) ^ (triangle * 0x85ebca6bu);
  h = (h ^ (h >> 16u)) * 0x7feb352du; h = (h ^ (h >> 15u)) * 0x846ca68bu; h ^= h >> 16u;
  return f32(h >> 8u) / 16777216.0;
}
fn rays_safe(d: vec3f) -> vec3f { return select(d, vec3f(1e-9), abs(d) < vec3f(1e-9)); }
fn rays_octant(d: vec3f) -> u32 { return select(0u, 1u, d.x >= 0.0) | select(0u, 2u, d.y >= 0.0) | select(0u, 4u, d.z >= 0.0); }

/// For a triangle with this normal (in the mesh), hit after `way`: how level it lies in the city (1 level, 0 upright, -1 facing down), and how deep under it the ray began, in metres; both squared, the first with its sign.
fn rays_behind(record: u32, n: vec3f, way: vec3f) -> vec2f {
  let w = rays_instances[record].r0.xyz * n.x + rays_instances[record].r1.xyz * n.y + rays_instances[record].r2.xyz * n.z; let deep = dot(w, way);
  return vec2f(w.y * abs(w.y), deep * deep) / dot(w, w);
}

/// The nearest hit, or with `any` just some hit; record = 0xffffffff: nothing.
fn rays_walk(origin: vec3f, direction: vec3f, most: f32, seed: f32, any_: bool) -> RaysFound {
  var found = RaysFound(most, 0xffffffffu, 0u, vec2f(0.0));
  // From nowhere or to nowhere (not a number, or without end): no box would be sorted out, and the ray would hold up the card for all of its RAYS_STEPS, 17 ms.
  let ends = bitcast<vec3u>(abs(origin) + abs(direction)); if (any(ends >= vec3u(0x7f800000u))) { return found; }
  let d0 = rays_safe(direction);
  var o = origin; var d = d0; var inv = 1.0 / d; var oct = rays_octant(d);
  var low = 0xffffffffu;                     // stack height at which the ray leaves the mesh it is in
  var nodeBase = 0u; var triBase = 0u; var record = 0u; var number = 0u; var ground = false; var closed = false;
  rays_stack[0] = vec2u(rays_table[0].y, 0x80000000u); var sp = 1u;
  var ng = vec2u(rays_table[0].x, 0x80000000u); // node group: first child, hits in the top byte, which are nodes in the lowest
  var tg = vec2u(0u);                        // leaf group: first primitive, hits
  for (var guard = 0u; guard < RAYS_STEPS; guard++) { // RAYS_STEPS: index.js
    if (ng.y > 0x00ffffffu) {
      let bit = firstLeadingBit(ng.y);
      let base = ng.x; ng.y &= ~(1u << bit);
      if (ng.y > 0x00ffffffu && sp < 40u) { rays_stack[sp] = ng; sp++; }
      let slot = (bit - 24u) ^ oct;
      let rel = countOneBits((ng.y & 0xffu) & ((1u << slot) - 1u));
      var n: RaysNode;
      if (low == 0xffffffffu) { n = rays_top[base + rel]; } else { n = rays_nodes[nodeBase + base + rel]; }
      let head = n.w[0];
      let ex = vec3i((vec3u(head.w) >> vec3u(0u, 8u, 16u)) << vec3u(24u)) >> vec3u(24u);
      let step = vec3f(bitcast<f32>(u32(ex.x + 127) << 23u), bitcast<f32>(u32(ex.y + 127) << 23u), bitcast<f32>(u32(ex.z + 127) << 23u)) * inv;
      let org = (bitcast<vec3f>(head.xyz) - o) * inv;
      let neg = d < vec3f(0.0);
      let lox = n.w[2].xy; let loy = n.w[2].zw; let loz = n.w[3].xy; let hix = n.w[3].zw; let hiy = n.w[4].xy; let hiz = n.w[4].zw;
      let nx = select(lox, hix, neg.x); let fx = select(hix, lox, neg.x);
      let ny = select(loy, hiy, neg.y); let fy = select(hiy, loy, neg.y);
      let nz = select(loz, hiz, neg.z); let fz = select(hiz, loz, neg.z);
      let metas = n.w[1].zw;
      var hits = 0u;
      for (var h = 0u; h < 2u; h++) {
        let q = vec4u(0u, 8u, 16u, 24u); let byte = vec4u(0xffu);
        let t0 = max(max(vec4f((vec4u(nx[h]) >> q) & byte) * step.x + org.x, vec4f((vec4u(ny[h]) >> q) & byte) * step.y + org.y), max(vec4f((vec4u(nz[h]) >> q) & byte) * step.z + org.z, vec4f(0.0)));
        let t1 = min(min(vec4f((vec4u(fx[h]) >> q) & byte) * step.x + org.x, vec4f((vec4u(fy[h]) >> q) & byte) * step.y + org.y), min(vec4f((vec4u(fz[h]) >> q) & byte) * step.z + org.z, vec4f(found.t)));
        let ok = t0 <= t1 * 1.000001;
        let meta4 = (vec4u(metas[h]) >> q) & byte;
        let inner = (meta4 & vec4u(0x18u)) == vec4u(0x18u);
        let index = select(meta4 & vec4u(0x1fu), 24u + (((meta4 & vec4u(0x1fu)) - 24u) ^ vec4u(oct)), inner);
        let bits = select(vec4u(0u), (meta4 >> vec4u(5u)) << index, ok);
        hits |= bits.x | bits.y | bits.z | bits.w;
      }
      ng = vec2u(n.w[1].x, (hits & 0xff000000u) | (head.w >> 24u));
      tg = vec2u(n.w[1].y, hits & 0x00ffffffu);
    } else { tg = ng; ng = vec2u(0u); }
    while (tg.y != 0u) {
      let bit = firstTrailingBit(tg.y); tg.y &= tg.y - 1u;
      let at = tg.x + bit;
      if (low == 0xffffffffu) {
        // A leaf of the top: into the instance's mesh, unless it casts no shadow or has gone.
        let inst = rays_instances[at];
        if (any_ && (inst.flags & 1u) != 0u) { continue; }
        let entry = rays_table[1u + 2u * (inst.mesh & 0xfffffu)];
        if (entry.z != (inst.mesh >> 20u)) { continue; }
        if (tg.y != 0u && sp < 40u) { rays_stack[sp] = tg; sp++; }
        if (ng.y > 0x00ffffffu && sp < 40u) { rays_stack[sp] = ng; sp++; }
        low = sp; nodeBase = entry.x; triBase = entry.y; record = at; number = inst.number; ground = (inst.flags & 4u) != 0u; closed = (inst.flags & 8u) != 0u;
        let off = origin - vec3f(inst.r0.w, inst.r1.w, inst.r2.w);
        o = vec3f(dot(inst.r0.xyz, off), dot(inst.r1.xyz, off), dot(inst.r2.xyz, off));
        d = rays_safe(vec3f(dot(inst.r0.xyz, d0), dot(inst.r1.xyz, d0), dot(inst.r2.xyz, d0))); inv = 1.0 / d; oct = rays_octant(d);
        ng = vec2u(0u, 0x80000000u); tg = vec2u(0u);
        break;
      }
      let k = triBase + at;
      let e1 = vec3f(rays_tris[k].bx, rays_tris[k].by, rays_tris[k].bz); let e2 = vec3f(rays_tris[k].cx, rays_tris[k].cy, rays_tris[k].cz);
      let p = cross(d, e2); let det = dot(e1, p);
      if (det == 0.0 || (closed && det < 0.0)) { continue; } // closed: only the way in counts. A figure is coarser than the person drawn, whose skin may lie inside it
      let s = o - vec3f(rays_tris[k].ax, rays_tris[k].ay, rays_tris[k].az); let id = 1.0 / det;
      let u = dot(s, p) * id;
      let q = cross(s, e1);
      let v = dot(d, q) * id; let t = dot(e2, q) * id;
      // A hair wider than the triangle, so that no ray slips between two that share an edge.
      if (u >= -1e-5 && v >= -1e-5 && u + v <= 1.00001 && t > 0.0 && t < found.t) {
        let clear = rays_tris[k].colour >> 24u;
        if (clear == 1u) { if (det < 0.0) { continue; } } // a shell: solid from outside, and a ray from inside comes out
        else if (clear != 0u && rays_chance(seed, number, rays_tris[k].id) < f32(clear) / 255.0) { continue; }
<<<<<<< HEAD
        // From behind: the ray began inside. What is drawn may lie a little deeper than the rays have it (a hedge, a wall behind its plaster): out it comes, if it began less than 0.1 m under the face.
        // The ground is drawn in layers, and one that is not seen may lie above the one that is (grass over rock, a road over its hollow): 0.8 m there, but for what is as steep as a quay.
        if (det < 0.0) { let b = rays_behind(record, cross(e1, e2), t * d0); if (b.y < 0.01 || (ground && b.x > 0.1 && b.y < 0.64)) { continue; } }
=======
        // The ground is drawn in layers, and one that is not seen may lie a little above the one that is: a ray out of the ground goes through it.
        if (ground && det < 0.0 && t * d0.y > 0.0 && t * d0.y < 0.5 && rays_level(record, cross(e1, e2))) { continue; }
>>>>>>> origin/main
        found = RaysFound(t, record, k, vec2f(u, v));
        if (any_) { return found; }
      }
    }
    if (ng.y <= 0x00ffffffu) {
      if (sp == low) { low = 0xffffffffu; o = origin; d = d0; inv = 1.0 / d; oct = rays_octant(d); }
      if (sp == 0u) { break; }
      sp--; ng = rays_stack[sp];
    }
  }
  return found;
}

fn rays_linear(word: u32) -> vec3f {
  let c = unpack4x8unorm(word).rgb;
  return select(pow((c + 0.055) / 1.055, vec3f(2.4)), c / 12.92, c <= vec3f(0.04045));
}

fn traceNearest(origin: vec3f, direction: vec3f, most: f32, seed: f32) -> Hit {
  let found = rays_walk(origin, direction, most, seed, false);
  if (found.record == 0xffffffffu) { return Hit(-1.0, 0u, 0u, vec2f(0.0), vec3f(0.0), vec3f(0.0), vec3f(0.0), false); }
  let inst = rays_instances[found.record];
  let tri = rays_tris[found.tri];
  let local = cross(vec3f(tri.bx, tri.by, tri.bz), vec3f(tri.cx, tri.cy, tri.cz));
  var normal = normalize(inst.r0.xyz * local.x + inst.r1.xyz * local.y + inst.r2.xyz * local.z);
  if (dot(normal, direction) > 0.0) { normal = -normal; }
  let glow = bitcast<vec3f>(rays_table[2u + 2u * (inst.mesh & 0xfffffu)].xyz);
  return Hit(found.t, inst.number, tri.id, found.bary, normal, rays_linear(tri.colour) * rays_linear(inst.tint), glow, (inst.flags & 2u) != 0u);
}

/// Whether anything is in the way: for shadows. Instances with flag bit 0 are left out.
fn traceAny(origin: vec3f, direction: vec3f, most: f32, seed: f32) -> bool {
  return rays_walk(origin, direction, most, seed, true).record != 0xffffffffu;
}
