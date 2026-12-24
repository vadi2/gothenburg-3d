// Rays through the two-level, eight-wide hierarchy built by src/bvh.cpp.
struct Hit { t: f32, u: f32, v: f32, tri: u32, inst: u32 };
var<private> stack: array<vec2u, 40>;
var<private> raysCast: u32 = 0u;
var<private> through: bool = false; // does the nearest hit look through clear glass, as `any` always does?
var<private> smoky: bool = false; // does the ray stop at smoke? Only what is seen directly or in a mirror does

fn cutoutOpen(tri: u32, u: f32, v: f32) -> bool {
  let a = &attrs[tri];
  let uv = unpack2x16float((*a).uv[0]) * (1.0 - u - v) + unpack2x16float((*a).uv[1]) * u + unpack2x16float((*a).uv[2]) * v;
  let m = &materials[(*a).mat & 0xffffu];
  if ((*m).kind == M_WINDOW) { let bay = bitcast<f32>((*a).n[0]); return abs(uv.x - floor(uv.x / bay + 0.5) * bay) > f32((*a).color & 0xffu) * 0.05; } // a far row of windows: open where the wall shows
  return textureSampleLevel(texColor, smooth_, uv * (*m).scale, (*m).layer, 0.0).a < 0.5;
}

/// The nearest hit, or with `any` just some hit that blocks light.
fn trace(o0: vec3f, d0: vec3f, tmax: f32, any_: bool) -> Hit {
  var hit = Hit(tmax, 0.0, 0.0, 0xffffffffu, 0u);
  raysCast++;
  let safe = select(d0, vec3f(1e-9), abs(d0) < vec3f(1e-9));
  var o = o0; var d = safe; var inv = 1.0 / d;
  var oct = select(0u, 1u, d.x >= 0.0) | select(0u, 2u, d.y >= 0.0) | select(0u, 4u, d.z >= 0.0);
  var sp = 0u; var low = 0xffffffffu; var inst = 0u;     // low: stack height at which the ray leaves an instance
  var ng = vec2u(0u, 0x80000000u);                       // node group: first child, hits in the top byte, mask in the lowest
  var tg = vec2u(0u);
  for (var guard = 0u; guard < 4096u; guard++) {
    if (ng.y > 0x00ffffffu) {
      let bit = firstLeadingBit(ng.y);
      let base = ng.x; ng.y &= ~(1u << bit);
      if (ng.y > 0x00ffffffu) { stack[sp] = ng; sp++; }
      let slot = (bit - 24u) ^ oct;
      let rel = countOneBits((ng.y & 0xffu) & ((1u << slot) - 1u));
      let n = nodes[base + rel];
      let ex = vec3i(vec3u(n[0].w & 0xffu, (n[0].w >> 8u) & 0xffu, (n[0].w >> 16u) & 0xffu) << vec3u(24u)) >> vec3u(24u);
      let scale = vec3f(bitcast<f32>(u32(ex.x + 127) << 23u), bitcast<f32>(u32(ex.y + 127) << 23u), bitcast<f32>(u32(ex.z + 127) << 23u)) * inv;
      let org = (bitcast<vec3f>(n[0].xyz) - o) * inv;
      let neg = d < vec3f(0.0);
      var hits = 0u;
      let metas = vec2u(n[1].z, n[1].w);
      // words 8..19: lo x (2), lo y (2), lo z (2), hi x (2), hi y (2), hi z (2)
      let lox = n[2].xy; let loy = n[2].zw; let loz = n[3].xy; let hix = n[3].zw; let hiy = n[4].xy; let hiz = n[4].zw;
      let nx = select(lox, hix, neg.x); let fx = select(hix, lox, neg.x);
      let ny = select(loy, hiy, neg.y); let fy = select(hiy, loy, neg.y);
      let nz = select(loz, hiz, neg.z); let fz = select(hiz, loz, neg.z);
      for (var h = 0u; h < 2u; h++) {
        let t0 = max(max(unpack4x8unorm(nx[h]) * (255.0 * scale.x) + org.x, unpack4x8unorm(ny[h]) * (255.0 * scale.y) + org.y), max(unpack4x8unorm(nz[h]) * (255.0 * scale.z) + org.z, vec4f(0.0)));
        let t1 = min(min(unpack4x8unorm(fx[h]) * (255.0 * scale.x) + org.x, unpack4x8unorm(fy[h]) * (255.0 * scale.y) + org.y), min(unpack4x8unorm(fz[h]) * (255.0 * scale.z) + org.z, vec4f(hit.t)));
        let ok = t0 <= t1 * 1.0000004;
        let meta4 = (vec4u(metas[h]) >> vec4u(0u, 8u, 16u, 24u)) & vec4u(0xffu);
        let inner = (meta4 & vec4u(0x18u)) == vec4u(0x18u);
        let idx = select(meta4 & vec4u(0x1fu), 24u + (((meta4 & vec4u(0x1fu)) - 24u) ^ vec4u(oct)), inner);
        let bits = select(vec4u(0u), (meta4 >> vec4u(5u)) << idx, ok);
        hits |= bits.x | bits.y | bits.z | bits.w;
      }
      ng = vec2u(n[1].x, (hits & 0xff000000u) | (n[0].w >> 24u));
      tg = vec2u(n[1].y, hits & 0x00ffffffu);
    } else { tg = ng; ng = vec2u(0u); }
    while (tg.y != 0u) {
      let bit = firstTrailingBit(tg.y); tg.y &= tg.y - 1u;
      let at = tg.x + bit;
      if (low == 0xffffffffu) {
        // A leaf of the top level: go into the instance.
        if (tg.y != 0u) { stack[sp] = tg; sp++; }
        if (ng.y > 0x00ffffffu) { stack[sp] = ng; sp++; }
        low = sp; inst = at;
        let m = instances[at].inv;
        o = vec4f(o0, 1.0) * m; d = vec4f(safe, 0.0) * m;
        d = select(d, vec3f(1e-9), abs(d) < vec3f(1e-9)); inv = 1.0 / d;
        oct = select(0u, 1u, d.x >= 0.0) | select(0u, 2u, d.y >= 0.0) | select(0u, 4u, d.z >= 0.0);
        ng = vec2u(instances[at].root, 0x80000000u); tg = vec2u(0u);
        break;
      }
      let t = &tris[at];
      let e1 = v3((*t).e1); let e2 = v3((*t).e2);
      let p = cross(d, e2); let det = dot(e1, p);
      let s = o - v3((*t).v0); let id = 1.0 / det;
      let u = dot(s, p) * id;
      let q = cross(s, e1);
      let v = dot(d, q) * id; let tt = dot(e2, q) * id;
      if (det != 0.0 && u >= 0.0 && v >= 0.0 && u + v <= 1.0 && tt > 0.0 && tt < hit.t) {
        let m = attrs[at].mat;
        if ((m & T_CUTOUT) != 0u && cutoutOpen(at, u, v)) { continue; }
        if ((any_ || through) && (m & T_CLEAR) != 0u) { continue; }
        if ((m & T_SMOKE) != 0u && (any_ || !smoky)) { continue; }
        hit = Hit(tt, u, v, at, inst);
        if (any_) { return hit; }
      }
    }
    if (ng.y <= 0x00ffffffu) {
      if (sp == low) {
        low = 0xffffffffu; o = o0; d = safe; inv = 1.0 / d;
        oct = select(0u, 1u, d.x >= 0.0) | select(0u, 2u, d.y >= 0.0) | select(0u, 4u, d.z >= 0.0);
      }
      if (sp == 0u) { break; }
      sp--; ng = stack[sp];
    }
  }
  return hit;
}
fn visible(o: vec3f, d: vec3f, tmax: f32) -> bool { return trace(o, d, tmax, true).tri == 0xffffffffu; }
