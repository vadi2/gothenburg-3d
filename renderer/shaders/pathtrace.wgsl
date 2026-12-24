// The path tracer: one light path (or G.spp of them) per pixel and frame, added to `film`.
#include scene.wgsl
#include trace.wgsl
#include material.wgsl

struct Pixel { sum: vec4f, albedo: vec4f, normal: vec4f, direct: vec4f };    // sums over samples; w: count, metres to the first surface, rays
@group(1) @binding(0) var<storage, read_write> film: array<Pixel>;

// ---- random numbers: Sobol points, shuffled and scrambled per pixel and dimension (after Burley, 2020)
var<private> pixelSeed: u32; var<private> sampleIndex: u32; var<private> dim: u32;
fn lk(x0: u32, seed: u32) -> u32 { var x = x0; x += seed; x ^= x * 0x6c50b47cu; x ^= x * 0xb82f1e52u; x ^= x * 0xc7afe638u; x ^= x * 0x8d22f6e6u; return x; }
fn scramble(x: u32, seed: u32) -> u32 { return reverseBits(lk(reverseBits(x), seed)); }
fn sobol1(i0: u32) -> u32 { // second dimension; the first is reverseBits
  var i = i0; var r = 0u; var v = 0x80000000u;
  while (i != 0u) { if ((i & 1u) != 0u) { r ^= v; } i >>= 1u; v ^= v >> 1u; }
  return r;
}
fn rand2() -> vec2f {
  let seed = hash2(pixelSeed, dim); dim++;
  let i = scramble(sampleIndex, seed);
  let x = scramble(reverseBits(i), hash(seed ^ 0x1u)); let y = scramble(sobol1(i), hash(seed ^ 0x2u));
  return vec2f(f32(x >> 8u), f32(y >> 8u)) / 16777216.0;
}

// ---- sky
fn envUV(d: vec3f) -> vec2f {
  let r = vec2f(d.x * G.envRot.x - d.z * G.envRot.y, d.x * G.envRot.y + d.z * G.envRot.x);
  return vec2f(atan2(r.y, r.x) / (2.0 * PI) + 0.5, acos(clamp(d.y, -1.0, 1.0)) / PI);
}
fn sky(d: vec3f, lod: f32) -> vec3f { return textureSampleLevel(envMap, smooth_, envUV(d), lod).rgb * G.envScale; }
fn envPdf(d: vec3f) -> f32 {
  let uv = envUV(d); let w = u32(envAlias[0].w); let h = arrayLength(&envAlias) / w;
  let x = min(u32(uv.x * f32(w)), w - 1u); let y = min(u32(uv.y * f32(h)), h - 1u);
  return envAlias[y * w + x].z;
}
struct EnvSample { d: vec3f, pdf: f32 };
fn sampleEnv() -> EnvSample {
  let n = arrayLength(&envAlias); let w = u32(envAlias[0].w);
  let r = rand2(); let j = rand2();
  let f = r.x * f32(n); var i = min(u32(f), n - 1u);
  if (r.y >= envAlias[i].x) { i = u32(envAlias[i].y); }
  let uv = (vec2f(f32(i % w), f32(i / w)) + j) / vec2f(f32(w), f32(n / w));
  let phi = (uv.x - 0.5) * 2.0 * PI; let th = uv.y * PI;
  let q = vec3f(cos(phi) * sin(th), cos(th), sin(phi) * sin(th));
  return EnvSample(vec3f(q.x * G.envRot.x + q.z * G.envRot.y, q.y, -q.x * G.envRot.y + q.z * G.envRot.x), envAlias[i].z);
}
fn sampleSun() -> vec3f {
  let r = rand2(); let c = mix(G.sunCos, 1.0, r.x); let s = sqrt(max(0.0, 1.0 - c * c)); let a = 2.0 * PI * r.y;
  return basis(G.sun) * vec3f(cos(a) * s, sin(a) * s, c);
}
/// 1 - cos of the angle whose sine squared is s2. Written so that it does not become 0 for a small lamp far away: 1 / 0 would light up half the city.
fn capOf(s2: f32) -> f32 { return s2 / (1.0 + sqrt(1.0 - s2)); }
fn sunPdf() -> f32 { return 1.0 / (2.0 * PI * (1.0 - G.sunCos)); }

// ---- haze: thinner with height, lit by the sun and the sky around the line of sight
fn hazeDepth(o: vec3f, d: vec3f, t: f32) -> f32 {
  let k = G.fog.y; let h = max(o.y - G.fog.w, 0.0); let dy = d.y;
  let base = G.fog.x * exp(-k * h);
  if (abs(dy * k * t) < 1e-3) { return base * t; }
  return base * (1.0 - exp(-clamp(dy * k * t, -30.0, 60.0))) / (dy * k);
}
fn phase(c: f32) -> f32 {
  let g = G.fog.z; let a = (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * c, 1.5) / (4.0 * PI);
  return 0.65 * a + 0.35 / (4.0 * PI) * (1.0 + 0.5 * c);
}

// ---- reflection model: a smooth coat over GGX over Lambert (which leaves also let through)
fn schlick(f0: vec3f, c: f32) -> vec3f { let k = 1.0 - clamp(c, 0.0, 1.0); let k2 = k * k; return f0 + (1.0 - f0) * k2 * k2 * k; }
fn ggxD(nh: f32, a: f32) -> f32 { let a2 = a * a; let k = nh * nh * (a2 - 1.0) + 1.0; return a2 / (PI * k * k); }
fn lambda(c: f32, a: f32) -> f32 { let c2 = c * c; return 0.5 * (sqrt(1.0 + a * a * (1.0 - c2) / max(c2, 1e-7)) - 1.0); }
struct Lobes { wCoat: f32, wSpec: f32, wDiff: f32, F: vec3f, aCoat: f32, a: f32 };
fn lobes(s: Surf, v: vec3f) -> Lobes {
  var l: Lobes;
  let f0 = mix(vec3f(s.f0), s.albedo, s.metal);
  l.F = schlick(f0, dot(s.n, v)); l.a = max(s.rough * s.rough, 0.0012);
  l.aCoat = select(mix(0.11, 0.0025, smoothstep(0.15, 0.85, s.open)), 0.0025, s.kind == M_PAINT); // a film of water over grain, or a puddle
  let c = s.coat * schlick(vec3f(0.03), dot(s.coatN, v)).x;
  let sp = luma(l.F); let di = luma(s.albedo) * (1.0 - s.metal);
  let rest = 1.0 - c; let sum = c + rest * (sp + (1.0 - sp) * di) + 1e-5;
  l.wCoat = select(0.0, clamp(c / sum, 0.1, 0.9), s.coat > 0.0);
  let r = 1.0 - l.wCoat; let q = clamp(sp / (sp + (1.0 - sp) * di + 1e-5), 0.08, 1.0);
  l.wSpec = r * select(q, min(q, 0.92), di > 0.0); l.wDiff = r - l.wSpec;
  return l;
}
struct Eval { f: vec3f, pdf: f32 };       // f includes the cosine
fn evalBsdf(s: Surf, l: Lobes, v: vec3f, i: vec3f) -> Eval {
  var e = Eval(vec3f(0.0), 0.0);
  let ni = dot(s.n, i); let nv = max(dot(s.n, v), 1e-4);
  if (dot(s.ng, i) <= 0.0) {
    if (s.trans > 0.0) { e.f = s.albedo * vec3f(1.0, 1.05, 0.6) * s.trans * max(-ni, 0.0) / PI; e.pdf = l.wDiff * s.trans * max(-ni, 0.0) / PI; }
    return e;
  }
  let h = normalize(v + i);
  var through = 1.0;
  if (s.coat > 0.0) {
    let ci = dot(s.coatN, i); let cv = max(dot(s.coatN, v), 1e-4);
    let F = schlick(vec3f(0.03), dot(h, v)).x * s.coat;
    through = 1.0 - schlick(vec3f(0.03), cv).x * s.coat;
    if (ci > 0.0) {
      let D = ggxD(dot(s.coatN, h), l.aCoat); let lv = lambda(cv, l.aCoat);
      e.f += vec3f(F * D / (4.0 * cv * (1.0 + lv + lambda(ci, l.aCoat)))); e.pdf += l.wCoat * D / (4.0 * cv * (1.0 + lv));
    }
  }
  if (ni > 0.0) {
    let D = ggxD(dot(s.n, h), l.a); let lv = lambda(nv, l.a);
    let F = schlick(mix(vec3f(s.f0), s.albedo, s.metal), dot(h, v));
    e.f += through * F * D / (4.0 * nv * (1.0 + lv + lambda(ni, l.a))); e.pdf += l.wSpec * D / (4.0 * nv * (1.0 + lv));
    let k = (1.0 - s.metal) * (1.0 - s.trans);
    e.f += through * (1.0 - l.F) * s.albedo * k * ni / PI; e.pdf += l.wDiff * (1.0 - s.trans) * ni / PI;
  }
  return e;
}
fn ggxSample(n: vec3f, v: vec3f, a: f32) -> vec3f {  // visible normals, spherical caps (Dupuy & Benyoub, 2023)
  let r = rand2(); let b = basis(n); let vl = v * b;
  let vs = normalize(vec3f(vl.xy * a, max(vl.z, 1e-4)));
  let ph = 2.0 * PI * r.x; let z = (1.0 - r.y) * (1.0 + vs.z) - vs.z; let q = sqrt(clamp(1.0 - z * z, 0.0, 1.0));
  let c = vec3f(q * cos(ph), q * sin(ph), z) + vs;
  return reflect(-v, b * normalize(vec3f(c.xy * a, max(c.z, 1e-6))));
}
fn sampleBsdf(s: Surf, l: Lobes, v: vec3f) -> vec3f {
  let u = rand2().x;
  if (u < l.wCoat) { return ggxSample(s.coatN, v, l.aCoat); }
  if (u < l.wCoat + l.wSpec) { return ggxSample(s.n, v, l.a); }
  let r = rand2(); let q = sqrt(r.x); let a = 2.0 * PI * r.y;
  var d = basis(s.n) * vec3f(q * cos(a), q * sin(a), sqrt(1.0 - r.x));
  if (s.trans > 0.0 && rand2().x < s.trans) { d = -d; }
  return d;
}

fn offset(s: Surf, d: vec3f) -> vec3f {
  let k = 1e-3 + 2e-4 * length(s.p - G.eye) * 0.25;
  return s.p + s.ng * select(-k, k, dot(s.ng, d) > 0.0);
}

fn direct(s: Surf, l: Lobes, v: vec3f) -> vec3f {
  var c = vec3f(0.0);
  if (G.sunRad.x > 0.0) {
    let i = sampleSun(); let e = evalBsdf(s, l, v, i);
    if (luma(e.f) > 1e-7 && visible(offset(s, i), i, 1e5)) {
      let p = sunPdf(); c += e.f * G.sunRad * (p / (p * p + e.pdf * e.pdf)) * exp(-hazeDepth(s.p, i, 4000.0));
    }
  }
  let q = sampleEnv(); let e = evalBsdf(s, l, v, q.d);
  if (q.pdf > 0.0 && luma(e.f) > 1e-7 && visible(offset(s, q.d), q.d, 1e5)) {
    c += e.f * sky(q.d, 1.0) * (q.pdf / (q.pdf * q.pdf + e.pdf * e.pdf));
  }
  if (G.lights > 0u && G.lightScale > 0.0) {
    // One of the strongest lamps around here, picked by what each would give this surface.
    var pick = 0u; var sum = 0.0; var best = 0.0; var u = rand2().x;
    let gloss = s.coat > 0.05 || s.rough < 0.55;                          // a wet street is lit by the lamps it mirrors
    let H = &lights[0]; let c0 = floor((s.p.xz - (*H).p.xy) / (*H).p.z); let size = (*H).color.xy;
    if (all(c0 >= vec2f(0.0)) && all(c0 < size)) {
      let C = lights[1u + u32((*H).color.z) + u32(c0.y * size.x + c0.x)];
      let q = array<f32, 12>(C.p.x, C.p.y, C.p.z, C.r, C.color.x, C.color.y, C.color.z, C.cosCut, C.dir.x, C.dir.y, C.dir.z, C.pad);
      for (var k = 0u; k < 24u; k++) {
        let two = q[k / 2u]; let hi = floor(two / 4096.0); let j = u32(select(two - hi * 4096.0, hi, (k & 1u) == 1u)); if (j == 0u) { break; }
        let L = lights[j]; let to = L.p - s.p; let d2 = max(dot(to, to), L.r * L.r); let dir = to / sqrt(d2);
        let spot = smoothstep(L.cosCut, mix(L.cosCut, 1.0, 0.5), dot(-dir, L.dir));
        var w = luma(L.color) * L.r * L.r / d2 * select(1.0, spot, L.cosCut > -0.99); if (w <= 0.0) { continue; }
        if (gloss) { var wide = l; let more = L.r / sqrt(d2) * 0.5; wide.a += more; wide.aCoat += more; w *= luma(evalBsdf(s, wide, v, dir).f) + 0.01 * (max(dot(s.n, dir), 0.0) + 0.05); }
        else { w *= max(dot(s.n, dir), 0.0) + 0.05 + s.trans; }
        sum += w; let p = w / sum; if (u < p) { pick = j; best = w; u /= p; } else { u = (u - p) / (1.0 - p); }
      }
    }
    if (best > 0.0) {
      let L = lights[pick]; let to = L.p - s.p; let dist = length(to); let dir = to / dist;
      let cap = capOf(clamp(L.r * L.r / (dist * dist), 0.0, 0.98));
      let r = rand2(); let down = cap * r.x; let sz = sqrt(down * (2.0 - down)); let a = 2.0 * PI * r.y;
      let i = basis(dir) * vec3f(cos(a) * sz, sin(a) * sz, 1.0 - down); let e2 = evalBsdf(s, l, v, i);
      let spot = select(1.0, smoothstep(L.cosCut, mix(L.cosCut, 1.0, 0.5), dot(-dir, L.dir)), L.cosCut > -0.99);
      if (luma(e2.f) * spot > 1e-7 && visible(offset(s, i), i, max(dist - L.r - 0.15, 0.01))) {
        // Smooth surfaces see the lamp itself (see M_EMIT in path()): the two share the light by how well each finds it.
        let p = 1.0 / (2.0 * PI * cap);
        c += e2.f * L.color * G.lightScale * spot * (p / (p * p + e2.pdf * e2.pdf)) * (sum / best);
      }
    }
  }
  return c;
}

/// What Swedish windows show in December: an electric candle arch on the sill, or a paper star. `p`: metres from the pane's middle,
/// just behind it; `px`: how wide a pixel is there. Returns light and how much of the room it hides.
fn advent(p: vec2f, half_: vec2f, seed: u32, px: f32) -> vec4f {
  let kind = h01(seed + 21u); if (half_.x < 0.3 || half_.x > 1.7 || half_.y < 0.4 || kind > 0.62) { return vec4f(0.0); }
  if (kind < 0.42) { // seven lamps on a stepped wooden arch
    let q = vec2f(p.x - (h01(seed + 22u) - 0.5) * half_.x * 0.5, p.y + half_.y - 0.09); if (abs(q.x) > 0.3 || q.y > 0.5 || q.y < -0.02) { return vec4f(0.0); }
    let k = clamp(round(q.x / 0.062), -3.0, 3.0); let top = 0.27 - 0.047 * abs(k); let x = q.x - k * 0.062;
    let r = max(vec2f(0.0075, 0.017), vec2f(px * 0.7)); let e = vec2f(x, q.y - top - 0.075) / r;
    let flame = exp(-dot(e, e)) * (0.0075 * 0.017) / (r.x * r.y); let halo = 0.02 * exp(-length(vec2f(x, q.y - top - 0.075)) * 28.0);
    let candle = abs(x) < 0.006 && q.y > top && q.y < top + 0.06; let arm = abs(q.y - (0.27 - 0.76 * abs(q.x))) < 0.013 && abs(q.x) < 0.205; let foot = q.y < 0.022 && abs(q.x) < 0.2; let post = abs(q.x) < 0.012 && q.y < 0.27;
    var c = vec3f(1.0, 0.56, 0.22) * (flame * 42.0 + halo * 5.0); if (candle) { c += vec3f(0.9, 0.7, 0.45) * 0.55; } else if (arm || foot || post) { c += vec3f(0.5, 0.2, 0.09) * 0.35; }
    return vec4f(c, select(0.0, 1.0, candle || arm || foot || post));
  }
  let q = p - vec2f(0.0, min(half_.y * 0.25, half_.y - 0.4)); let l = length(q); // a star of folded paper with a lamp inside
  if (abs(q.x) < max(0.003, px * 0.5) && q.y > 0.0 && l > 0.1) { return vec4f(0.0, 0.0, 0.0, 0.7); } if (l > 0.27) { return vec4f(0.0); }
  let points = select(7.0, 9.0, h01(seed + 23u) < 0.5); let wedge = 2.0 * PI / points; var t = atan2(q.x, q.y) / wedge; t = t - floor(t + 0.5); let edge = mix(0.26, 0.095, pow(abs(t) * 2.0, 0.62));
  if (l > edge) { return vec4f(0.0); }
  let paper = select(vec3f(1.0, 0.5, 0.17), vec3f(1.0, 0.13, 0.045), h01(seed + 24u) < 0.35);
  let holes = smoothstep(0.35, 0.8, sin(l * 190.0) * sin(t * 26.0));
  return vec4f((paper * (0.5 + 0.5 * exp(-l * 9.0)) * select(0.5, 1.0, t > 0.0) + vec3f(1.0, 0.7, 0.36) * holes * 0.9 * exp(-l * 5.0)) * 2.6, 1.0);
}

/// Window glass: mirrors the street, and shows a room behind it. Returns the room's light; `d` becomes the mirrored ray.
fn window(s: ptr<function, Surf>, h: Hit, d: vec3f, F: ptr<function, f32>, seen: bool) -> vec3f {
  let a = &attrs[h.tri]; let w = 1.0 - h.u - h.v;
  var uv = unpack2x16float((*a).uv[0]) * w + unpack2x16float((*a).uv[1]) * h.u + unpack2x16float((*a).uv[2]) * h.v; // m from the pane's middle
  let id = (*a).color;                                                 // half size (dm) and seed, packed by the scene compiler
  let half_ = vec2f(f32(id & 0xffu), f32((id >> 8u) & 0xffu)) * 0.05; var seed = hash((id >> 16u) * 7919u + 13u);
  if ((materials[(*s).mat].flags & F_CUTOUT) != 0u) { let bay = bitcast<f32>((*a).n[0]); let k = floor(uv.x / bay + 0.5); uv.x -= k * bay; seed = hash(seed + bitcast<u32>(i32(k))); }
  // Old panes are neither flat nor quite in line with each other.
  let T = normalize(cross(vec3f(0.0, 1.0, 0.0), (*s).ng)); let B = cross((*s).ng, T);
  let own = hash2(seed, u32(floor((uv.x + 50.0) / 0.55)) * 31u + u32(floor((uv.y + 50.0) / 0.7)));
  let bend = vec2f(h01(own) - 0.5, h01(own + 1u) - 0.5) * 0.02 + (vec2f(noise(uv * 2.3, seed), noise(uv * 2.3, seed + 3u)) - 0.5) * 0.016;
  (*s).n = normalize((*s).ng + T * bend.x + B * bend.y);
  let c = clamp(-dot((*s).n, d), 0.0, 1.0); let f1 = schlick(vec3f(0.043), c).x; *F = 2.0 * f1 / (1.0 + f1);
  let into = vec3f(dot(d, T), dot(d, B), -dot(d, (*s).ng));
  let lit = select(0.0, 1.0, h01(seed + 11u) < 0.12 + 0.5 * G.night) * (0.35 + h01(seed + 12u)) * mix(0.8, 4.0, G.night);
  let day = sky(vec3f((*s).ng.x, 0.35, (*s).ng.z), 6.0) * PI;
  let blind = h01(seed + 13u);
  var c2 = room(uv, into, half_, seed, lit * G.lightScale, day);
  // Curtains at the sides, or a blind drawn part of the way.
  let fold = 0.75 + 0.25 * sin(uv.x * 60.0 + 3.0 * noise(uv * 3.0, seed));
  if (blind < 0.45 && abs(uv.x) > half_.x * (0.62 + 0.25 * h01(seed + 14u))) { c2 = vec3f(0.5, 0.48, 0.44) * fold * (day * 0.10 + vec3f(1.0, 0.62, 0.32) * lit * G.lightScale * 0.10); }
  else if (blind > 0.85 && uv.y > half_.y * (h01(seed + 15u) * 1.6 - 0.8)) { c2 = vec3f(0.55, 0.53, 0.48) * (day * 0.12 + vec3f(1.0, 0.62, 0.32) * lit * G.lightScale * 0.12); }
  if (seen && G.night > 0.3) { let v = advent(uv + into.xy / max(into.z, 0.08) * 0.11, half_, seed, h.t * 0.0006); c2 = c2 * (1.0 - v.w) + v.xyz * G.lightScale * G.night; }
  return c2 * 0.85;
}

/// The room behind a shop window. `size`: width of the room, which way the drawing runs, brightness; packed by the scene compiler.
/// In shops close by stand real people and tables: far below the street, where a ray through the pane goes on (`shopFolk` in tools/compile.cpp).
/// They get their light from the ceiling of the room, without rays of their own but one that feels for corners.
fn shop(s: ptr<function, Surf>, h: Hit, d: vec3f, F: ptr<function, f32>) -> vec3f {
  let a = &attrs[h.tri]; let w = 1.0 - h.u - h.v; let id = (*a).color;
  let uv = unpack2x16unorm((*a).uv[0]) * w + unpack2x16unorm((*a).uv[1]) * h.u + unpack2x16unorm((*a).uv[2]) * h.v;
  let n = (*s).ng; let T = normalize(vec3f(n.z, 0.0, -n.x)); let B = cross(n, T);
  let at = vec2f(dot((*s).p, T), (*s).p.y); let bend = (vec2f(noise(at * 0.9, 51u), noise(at * 0.9, 52u)) - 0.5) * 0.008;
  (*s).n = normalize(n + T * bend.x + B * bend.y);
  let c = clamp(-dot((*s).n, d), 0.0, 1.0); let f1 = schlick(vec3f(0.043), c).x; *F = 2.0 * f1 / (1.0 + f1);
  let turn = select(1.0, -1.0, ((id >> 8u) & 1u) == 1u);
  let light = vec3f(1.0, 0.76, 0.50) * f32((id >> 16u) & 0xffu) / 255.0 * 6.0 * G.lightScale;
  let day = sky(vec3f(n.x, 0.35, n.z), 6.0) * PI;
  photoTurn = turn;
  var seen = shopRoom(uv, vec3f(dot(d, T) * turn, d.y, -dot(d, n)), f32(id & 0xffu) * 0.05, coneWidth, light, day);
  let level = (id >> 9u) & 127u; if (level == 0u) { return seen * 0.88; }
  let p = (*s).p - vec3f(0.0, 30.0 + 3.2 * f32(level), 0.0); let hit = trace(p, d, 9.0, false); let two = rand2();
  if (hit.tri != 0xffffffffu) {
    let wide = coneWidth; coneWidth += 0.0006 * hit.t; let q = surface(hit, p, d); coneWidth = wide;
    if (q.kind == M_EMIT) { return q.emit * G.lightScale; }
    // The ceiling is one large lamp: a point of it above, seen or not.
    let above = vec3f(q.p.x + 3.2 * (two.x - 0.5), p.y - fract(uv.y * 7.0) * 2.8 + 3.02, q.p.z + 3.2 * (two.y - 0.5)) - q.p; let far = length(above); let to = above / max(far, 0.05); let falls = dot(q.n, to) * to.y;
    var lit = 0.0; if (falls > 0.0 && far > 0.1 && dot(q.ng, to) > 0.0) { lit = select(0.0, falls, visible(offset(q, q.ng), to, far - 0.06)); }
    seen = q.albedo * (mix(light, vec3f(luma(light)), 0.35) * (0.13 + 0.05 * q.n.y + 0.75 * lit) + day * 0.1 * max(dot(q.n, n), 0.0));
  } else if (d.y < -0.02) { // what stands on the floor darkens it
    let up = fract(uv.y * 7.0) * 2.8 - 0.44; let t = up / -d.y;
    if (t > 0.0 && t < 6.0 && !visible(p + d * t + vec3f(0.0, 0.02, 0.0), normalize(vec3f(two.x - 0.5, 0.45, two.y - 0.5)), 0.8)) { seen *= 0.4; }
  }
  return seen * 0.88;
}

/// What the lamps give to the haze between the eye and `far`: one cell of the lamp list on the way, one lamp of it, one point on the line of
/// sight (seen from the lamp in even angles, so that only its shadow and its direction vary).
fn lampHaze(o: vec3f, d: vec3f, far: f32) -> vec3f {
  let H = &lights[0]; let reach = min(far, 160.0); let root = rand2(); let t0 = reach * root.x * root.x;
  let size = (*H).color.xy; let cell = (*H).p.z; let c0 = floor(((o + d * t0).xz - (*H).p.xy) / cell);
  if (any(c0 < vec2f(0.0)) || any(c0 >= size)) { return vec3f(0.0); }
  let lo = ((*H).p.xy + c0 * cell - o.xz) / select(d.xz, vec2f(1e-5), abs(d.xz) < vec2f(1e-5)); let hi = lo + cell / select(d.xz, vec2f(1e-5), abs(d.xz) < vec2f(1e-5));
  let near2 = min(lo, hi); let far2 = max(lo, hi); let ta = clamp(max(near2.x, near2.y), 0.0, reach); let tb = clamp(min(far2.x, far2.y), 0.0, reach);
  if (tb - ta < 1e-3) { return vec3f(0.0); }
  let chance = sqrt(tb / reach) - sqrt(ta / reach);
  let C = lights[1u + u32((*H).color.z) + u32(c0.y * size.x + c0.x)];
  let q = array<f32, 12>(C.p.x, C.p.y, C.p.z, C.r, C.color.x, C.color.y, C.color.z, C.cosCut, C.dir.x, C.dir.y, C.dir.z, C.pad);
  var pick = 0u; var sum = 0.0; var best = 0.0; var u = root.y;
  for (var k = 0u; k < 24u; k++) {
    let two = q[k / 2u]; let up = floor(two / 4096.0); let j = u32(select(two - up * 4096.0, up, (k & 1u) == 1u)); if (j == 0u) { break; }
    let L = lights[j]; let m = dot(L.p - o, d); let D = max(length(L.p - o - d * m), L.r); let w = luma(L.color) * L.r * L.r * (atan((tb - m) / D) - atan((ta - m) / D)) / D;
    if (w <= 0.0) { continue; } sum += w; let p = w / sum; if (u < p) { pick = j; best = w; u /= p; } else { u = (u - p) / (1.0 - p); }
  }
  if (best <= 0.0) { return vec3f(0.0); }
  let L = lights[pick]; let m = dot(L.p - o, d); let D = max(length(L.p - o - d * m), L.r); let a = atan((ta - m) / D); let b = atan((tb - m) / D);
  let t = clamp(m + D * tan(mix(a, b, rand2().x)), ta, tb); let at = o + d * t; let to = L.p - at; let dist = length(to); let dir = to / max(dist, 1e-4);
  let spot = select(1.0, smoothstep(L.cosCut, mix(L.cosCut, 1.0, 0.5), dot(-dir, L.dir)), L.cosCut > -0.99);
  if (spot <= 0.001 || !visible(at, dir, max(dist - L.r - 0.15, 0.01))) { return vec3f(0.0); }
  let thick = G.fog.x * exp(-G.fog.y * max(at.y - G.fog.w, 0.0));
  return L.color * (PI * L.r * L.r * (b - a) / D * (sum / best) / chance * spot * thick * phase(dot(d, dir)) * exp(-thick * (t + dist)) * G.lightScale);
}

/// Snow on what lies open to the sky: thick on roofs, sills and branches, trodden down to slush along a path, where it keeps to the joints.
fn settle(s: ptr<function, Surf>) {
  let kind = (*s).kind; if ((*s).ng.y < 0.2 || (kind != M_OPAQUE && kind != M_PAINT && kind != M_LEAF)) { return; }
  let p = (*s).p; let flags = materials[(*s).mat].flags; let soft = fbm(p.xz * 1.9, 71u);
  var cover = smoothstep(0.38, 0.68, (*s).ng.y * (0.55 + 0.45 * G.snow.x) + 0.4 * (soft - 0.5)) * min(G.snow.x * 1.5, 1.0); if (cover <= 0.0) { return; }
  let r = select(rand2(), vec2f(0.5), G.live != 0u); if (!visible(p + (*s).ng * 0.015, normalize(vec3f((r.x - 0.5) * 0.8, 1.0, (r.y - 0.5) * 0.8)), 60.0)) { return; } // under a roof; soft at its edge, but live, where one ray must do, always the same ray
  var white = vec3f(0.84, 0.865, 0.90); var deep = 1.0;
  if ((flags & F_TANGENT) != 0u) { cover *= smoothstep(0.55, 0.9, (*s).ng.y) * smoothstep(0.35, 0.8, 0.6 * noise(p.xz * 190.0, 72u) + 0.4 * noise(p.xz * 21.0, 70u)) * 0.6; } // people: flakes that have not melted yet
  else if ((flags & F_GROUND) != 0u) {
    let side = abs(dot(p.xz - G.trod.xy, vec2f(-G.trod.w, G.trod.z))); let trod = select(0.0, 1.0 - smoothstep(G.snow.z * 0.55, G.snow.z * 1.25 + 1e-3, side + (fbm(p.xz * 0.55, 73u) - 0.5) * 2.2), G.snow.z > 0.0);
    let driven = select(0.0, smoothstep(0.22, 0.5, fbm(p.xz * 0.35, 80u)), (flags & F_ROAD) != 0u && G.snow.z <= 0.0); // ploughed and driven on; where a path is trodden, nobody drives
    let worn = max(trod * (0.35 + 0.65 * smoothstep(0.32, 0.62, fbm(p.xz * 1.3, 74u))), driven); let fine = 0.55 * stones + 0.45 * noise(p.xz * 17.0, 75u);
    cover *= 1.0 - smoothstep(0.62 - 0.5 * worn, 0.78 - 0.5 * worn, fine) * worn; deep = 1.0 - 0.75 * worn;
    white = mix(white, vec3f(0.40, 0.385, 0.37), 0.8 * worn * smoothstep(0.3, 0.7, fbm(p.xz * 3.1, 76u)));
  }
  var n = (*s).ng; let walked = (flags & F_GROUND) != 0u && deep > 0.5 && coneWidth < 0.05; if (walked) { white *= 1.0 - 0.3 * tracks(p.xz); }
  if (coneWidth < 0.06) { // steps, clumps and wind have left it uneven
    let e = max(0.01, coneWidth); let at = vec4f(p.xz, p.xz); let up = vec3f(0.0, 1.0, 0.0);
    var h = vec3f(lump(p.xz), lump(p.xz + vec2f(e, 0.0)), lump(p.xz + vec2f(0.0, e))); if (walked) { h -= 0.035 * vec3f(tracks(p.xz), tracks(p.xz + vec2f(e, 0.0)), tracks(p.xz + vec2f(0.0, e))); }
    n = normalize(n - vec3f(h.y - h.x, 0.0, h.z - h.x) / e * deep);
  }
  (*s).albedo = mix((*s).albedo, white, cover); (*s).n = normalize(mix((*s).n, n, cover)); (*s).rough = mix((*s).rough, 0.9, cover); (*s).metal *= 1.0 - cover; (*s).f0 = mix((*s).f0, 0.02, cover);
  (*s).coat *= 1.0 - smoothstep(0.1, 0.6, cover); (*s).open *= 1.0 - cover; if (cover > 0.5) { (*s).kind = M_OPAQUE; (*s).trans = 0.0; (*s).emit = vec3f(0.0); }
}
/// Where people have crossed a square in the snow: winding lines of footprints in five directions, left and right by turns. 1 = the bottom of a print.
fn tracks(p: vec2f) -> f32 {
  var deep = 0.0;
  for (var k = 0u; k < 5u; k++) {
    let a = 0.37 + f32(k) * 0.71; let dir = vec2f(cos(a), sin(a)); let u = dot(p, dir) + f32(k) * 31.7; let v = dot(p, vec2f(-dir.y, dir.x)) + 0.9 * sin(u * 0.11 + f32(k) * 2.0) + 0.35 * sin(u * 0.31);
    let lane = floor(v / 4.5); let id = hash2(bitcast<u32>(i32(lane)) * 0x8da6b343u, 90u + k); if (h01(id) > 0.7) { continue; }
    let step = floor(u / 0.68); let foot = hash2(id, bitcast<u32>(i32(step))); let side = select(-0.1, 0.1, (i32(step) & 1) == 0);
    let at = vec2f(u - (step + 0.5) * 0.68 + (h01(foot) - 0.5) * 0.12, v - (lane + 0.2 + 0.6 * h01(id + 1u)) * 4.5 + side + (h01(foot + 1u) - 0.5) * 0.06);
    deep = max(deep, 1.0 - smoothstep(0.5, 1.25, length(at / vec2f(0.155, 0.06 - 0.12 * at.x * 0.25))));
  }
  return deep;
}
fn lump(p: vec2f) -> f32 { return 0.05 * noise(p * 1.3, 80u) + 0.013 * noise(p * 3.7, 77u) + 0.006 * noise(p * 11.0, 78u) + 0.0035 * noise(p * 41.0, 79u); }

/// Falling snow: one flake in every cell of a grid that sinks through the city. Every ray sees it at its own moment, which draws the flakes out
/// as a shutter does, and each flake is a real thing in the scene: lamps light it, the lens blurs it. It is loose: half the light goes through. Returns the distance, or -1.
fn flake(o: vec3f, d: vec3f, far: f32) -> f32 {
  let size = pow(1.0 / G.snow.y, 1.0 / 3.0); let at = G.time + rand2().x * 0.0104; let drift = vec3f(0.55, -1.25, 0.2) * at;
  var t = 0.8; let end = min(far, 22.0); let q = (o - drift) / size; let step = sign(d); let per = size / max(abs(d), vec3f(1e-6));
  var c = floor(q + d * t / size); var next = (c + max(step, vec3f(0.0)) - q) * size / select(d, vec3f(1e-6), abs(d) < vec3f(1e-6));
  for (var k = 0u; k < 220u && t < end; k++) {
    let i = vec3i(c); let id = hash2((bitcast<u32>(i.x) * 0x8da6b343u) ^ (bitcast<u32>(i.y) * 0xd8163841u), bitcast<u32>(i.z)); let r = mix(0.0018, 0.0066, h01(id + 4u) * h01(id + 5u));
    let m = (c + 0.1 + 0.8 * vec3f(h01(id + 1u), h01(id + 2u), h01(id + 3u)) - q) * size; let near = dot(m, d);
    if (near > 0.8 && near < end) { let off = m - d * near; if (dot(off, off) < r * r) { return near; } }
    if (next.x < next.y && next.x < next.z) { t = next.x; next.x += per.x; c.x += step.x; } else if (next.y < next.z) { t = next.y; next.y += per.y; c.y += step.y; } else { t = next.z; next.z += per.z; c.z += step.z; }
  }
  return -1.0;
}

fn noise3(p: vec3f, seed: u32) -> f32 { let i = floor(p.z); let f = p.z - i; let k = u32(i32(i) & 0xffff) * 0x9e3779b1u; return mix(noise(p.xy, seed ^ k), noise(p.xy, seed ^ (k + 0x9e3779b1u)), f * f * (3.0 - 2.0 * f)); }
/// Smoke from a chimney: it rises in the front lower corner of a box, bends over with the wind (the box's x) and thins out. Goes through the box
/// in even steps; returns how much of the light behind is lost, and in w how far along the ray a likely part of the smoke is.
fn smoke(inst: u32, o: vec3f, d: vec3f) -> vec2f {
  let I = &instances[inst]; let a = vec4f(o, 1.0) * (*I).inv; let b0 = vec4f(d, 0.0) * (*I).inv; let b = select(b0, vec3f(1e-7), abs(b0) < vec3f(1e-7));
  let size = vec3f(length(vec3f((*I).fwd[0].x, (*I).fwd[1].x, (*I).fwd[2].x)), length(vec3f((*I).fwd[0].y, (*I).fwd[1].y, (*I).fwd[2].y)), length(vec3f((*I).fwd[0].z, (*I).fwd[1].z, (*I).fwd[2].z)));
  let ta = (vec3f(0.0, 0.0, -0.5) - a) / b; let tb = (vec3f(1.0, 1.0, 0.5) - a) / b; let t0 = max(max(min(ta.x, tb.x), min(ta.y, tb.y)), max(min(ta.z, tb.z), 0.0)); let t1 = min(max(ta.x, tb.x), min(max(ta.y, tb.y), max(ta.z, tb.z)));
  if (t1 <= t0) { return vec2f(0.0); }
  let seed = (*I).seed; let dt = (t1 - t0) / 16.0; let r0 = size.y * 0.035; let u = rand2(); var light = 1.0; var pick = t0; var sum = 0.0; var die = u.y;
  for (var k = 0u; k < 16u; k++) {
    let t = t0 + (f32(k) + u.x) * dt; let q = (a + b * t) * size; let x = q.x / size.x; if (x <= 0.0 || x >= 1.0) { continue; }
    let e = exp(-3.2 * x); let slope = 0.8 * size.y * 3.2 / size.x * e; let r = r0 + size.y * 0.17 * pow(x, 0.8); let run = q.x - G.time * 1.1; // carried along by the wind
    let sway = vec2f(noise(vec2f(run * 0.9 / size.y * 5.0, 3.0), seed), noise(vec2f(run * 0.9 / size.y * 5.0, 9.0), seed + 5u)) - 0.5;
    let off = vec2f((q.y - r0 - 0.8 * size.y * (1.0 - e)) / sqrt(1.0 + slope * slope), q.z) - sway * r * 1.5; let away = length(off) / r; if (away >= 1.0) { continue; }
    let grain = 1.3 / r; let n = 0.62 * noise3(vec3f(run, q.y - G.time * 0.25, q.z) * grain, seed) + 0.38 * noise3(vec3f(run, q.y - G.time * 0.4, q.z) * grain * 2.6 + 4.0, seed + 9u);
    let alpha = 1.0 - exp(-2.4 * dt / (r + 0.15) * smoothstep(0.3, 0.75, n + 0.45 * (1.0 - away) - 0.12) * smoothstep(1.0, 0.45, away) * pow(1.0 - x, 1.4));
    let w = light * alpha; if (w <= 0.0) { continue; } sum += w; let p = w / sum; if (die < p) { pick = t; die /= p; } else { die = (die - p) / (1.0 - p); } light *= 1.0 - alpha;
  }
  return vec2f(1.0 - light, pick);
}

struct Path { L: vec3f, albedo: vec3f, normal: vec3f, dist: f32, direct: vec3f, actor: f32 }; // direct: haze, sky and lamps seen without any bounce
fn path(o0: vec3f, d0: vec3f, spread: f32) -> Path {
  var out = Path(vec3f(0.0), vec3f(1.0), vec3f(0.0), 0.0, vec3f(0.0), 0.0);
  var o = o0; var d = d0; var T = vec3f(1.0); var lastPdf = -1.0;  // -1: seen directly or in a mirror
  var cone = 0.0; var gap = spread; var mirror = true;             // mirror: nothing rough on the way yet
  var glow = vec3f(0.0);                                           // from the lamps in the haze: noisy, so not part of `direct`
  var bounce = 0u; var first = 0u; var before = 0.0;
  for (var step = 0u; step < G.bounces + 6u; step++) {
    smoky = mirror && bounce == 0u; let h = trace(o, d, 1e5, false);
    var miss = h.tri == 0xffffffffu;
    var far = select(h.t, 9000.0, miss); var snows = false;
    if (step == 0u && G.snow.y > 0.0 && G.live == 0u && rand2().x < 0.5) { let t = flake(o, d, far); if (t > 0.0) { let r = rand2(); if (visible(o + d * t, normalize(vec3f(r.x * 0.5, 1.0, r.y * 0.3)), 60.0)) { snows = true; miss = false; far = t; } } }
    if (step == first && G.fog.x >= 0.002 && G.lights > 0u && G.lightScale > 0.0) { glow += min(T * lampHaze(o, d, far), vec3f(4.0)); }
    // Haze in front of what was hit.
    if (G.fog.x > 0.0) {
      let depth = hazeDepth(o, d, far); let tr = exp(-depth);
      if (bounce == 0u || mirror) {
        var sunIn = 1.0;
        if (G.sunRad.x > 0.0 && depth > 0.002) {
          // One point on the way, chosen like the haze itself, says whether the sun gets there.
          let u = rand2().x * (1.0 - exp(-min(depth, 6.0))); let want = -log(1.0 - u) / depth;
          let at = o + d * min(far, far * want);
          if (!visible(at, G.sun, 1e5)) { sunIn = 0.0; }
        }
        let sunE = G.sunRad * 2.0 * PI * (1.0 - G.sunCos);
        let around = sky(normalize(vec3f(d.x, max(d.y, 0.04), d.z)), 7.0);
        out.L += T * (1.0 - tr) * (sunE * phase(dot(d, G.sun)) * sunIn * 0.8 + around * 0.8);
      }
      T *= tr;
    }
    if (step == first) { out.direct = out.L; }
    if (miss) {
      var e = sky(d, select(1.5, 0.0, mirror));
      if (lastPdf > 0.0) { let p = envPdf(d); e *= lastPdf * lastPdf / (lastPdf * lastPdf + p * p); }
      if (G.sunRad.x > 0.0 && dot(d, G.sun) > G.sunCos) {
        var ww = 1.0; if (lastPdf > 0.0) { let p = sunPdf(); ww = lastPdf * lastPdf / (lastPdf * lastPdf + p * p); }
        e += G.sunRad * ww;
      }
      out.L += min(T * e, vec3f(select(G.clampAt, 1e9, mirror)));
      if (step == first) { out.albedo = vec3f(1.0); out.normal = vec3f(0.0); out.dist = 9000.0; out.direct = out.L; }
      break;
    }
    if (!snows && (attrs[h.tri].mat & T_SMOKE) != 0u) { // into the smoke, and on; out of it there is nothing to do
      let ahead = o + d * h.t; let m = instances[h.inst].inv; let local = vec4f(ahead + d * 0.002, 1.0) * m; let inside = all(local > vec3f(0.0, 0.0, -0.5)) && all(local < vec3f(1.0, 1.0, 0.5));
      if (inside) { let s = smoke(h.inst, ahead, d);
        if (s.x > 0.002 && visible(ahead, d, s.y)) { let sunE = G.sunRad * 2.0 * PI * (1.0 - G.sunCos);
          out.L += T * s.x * (0.55 * sky(vec3f(0.0, 1.0, 0.0), 7.0) + 0.4 * sky(normalize(vec3f(d.x, 0.12, d.z)), 7.0) + sunE * phase(dot(d, G.sun)) * 0.8 + vec3f(0.03, 0.022, 0.014) * G.lightScale * G.night); T *= 1.0 - s.x; } }
      o = ahead + d * 0.003; before += h.t; if (step == first) { first = step + 1u; } continue;
    }
    cone += gap * far; coneWidth = cone;
    var s: Surf;
    if (snows) { let r = rand2() * 2.0 - 1.0; s.p = o + d * far; s.n = normalize(vec3f(r.x, r.y, 0.0) * 0.6 - d); if (dot(s.n, d) > -0.05) { s.n = -d; } s.ng = s.n; s.coatN = s.n; s.albedo = vec3f(0.92); s.rough = 1.0; s.f0 = 0.0; s.trans = 0.5; s.kind = M_LEAF; }
    else { s = surface(h, o, d); if (G.snow.x > 0.0) { settle(&s); } }
    if (step == first) { // mirrors are marked by a short normal: the live filter treats them with more care
      out.albedo = s.albedo; out.normal = s.n; out.dist = before + far; out.actor = select(f32(instances[h.inst].actor), 0.0, snows); if (s.kind == M_WATER) { out.albedo = vec3f(0.3); out.normal = s.ng * 0.5; } else if (s.coat > 0.4 || s.rough < 0.12) { out.normal = s.n * 0.5; } }
    let v = -d;
    if (s.kind == M_EMIT) {
      if (step == first && materials[s.mat].extra < -1.5) { o = offset(s, d); before += h.t; first = step + 1u; continue; } // a spark: drawn afterwards, exactly (src/sparks.cpp, sparks.wgsl)
      let R = materials[s.mat].extra;                                    // also in the list of lamps: share with direct()
      if (R > 0.0 && lastPdf > 0.0) { let p = 1.0 / (2.0 * PI * capOf(min(R * R / (h.t * h.t), 0.98))); T *= lastPdf * lastPdf / (lastPdf * lastPdf + p * p); }
      else if (R < 0.0 && !mirror) { break; }
      out.L += min(T * s.emit * G.lightScale, vec3f(select(G.clampAt, 1e9, mirror))); if (step == first) { out.direct = out.L; } break; }
    if (s.kind == M_SHOP && ((attrs[h.tri].color >> 9u) & 127u) == 10u) { // the fish hall (tools/fishhall.h): the ray goes on inside, 62 m further down
      let f1 = schlick(vec3f(0.043), dot(s.n, v)).x; if (step == first) { out.albedo = vec3f(0.3); out.normal = s.ng * 0.5; }
      if (rand2().x < 2.0 * f1 / (1.0 + f1)) { d = reflect(d, s.n); o = offset(s, d); if (lastPdf > 0.0) { lastPdf = -2.0; } }
      else { if (!mirror || dot(d, s.ng) > 0.0) { break; } T *= vec3f(0.86, 0.88, 0.86); o = s.p + d * 0.02 - vec3f(0.0, 62.0, 0.0); }
      continue;
    }
    if (s.kind == M_WINDOW || s.kind == M_SHOP) {
      var F = 0.0; var inside: vec3f;
      if (s.kind == M_SHOP) { inside = shop(&s, h, d, &F); if (!mirror) { inside *= 0.0; } } // its light on the street is in the list of lamps
      else { inside = window(&s, h, d, &F, mirror); }
      if (step == first) { out.albedo = vec3f(0.3); out.normal = s.ng * 0.5; }
      out.L += T * (1.0 - F) * inside;
      T *= F * vec3f(0.97, 1.0, 0.98); d = reflect(d, s.n); if (dot(d, s.ng) < 0.0) { d = reflect(d, s.ng); }
      o = offset(s, d); if (lastPdf > 0.0) { lastPdf = -2.0; }
      if (luma(T) < 0.004) { break; }
      continue;
    }
    if (s.kind == M_GLASS) {
      let F = schlick(vec3f(0.06), dot(s.n, v)).x;
      if (rand2().x < F) { d = reflect(d, s.n); } else { T *= mix(vec3f(1.0), s.albedo, 0.35); }
      o = offset(s, d); continue;
    }
    out.L += T * s.emit * G.lightScale * select(1.0, 11.0 * luma(s.albedo), s.kind == M_OPAQUE && !snows && materials[s.mat].extra == 0.0); // light on bark, from its own small lamps
    let l = lobes(s, v);
    let c = T * direct(s, l, v);
    out.L += select(min(c, vec3f(G.clampAt)), c, bounce == 0u);
    if (bounce >= G.bounces) { break; }
    let i = sampleBsdf(s, l, v); let e = evalBsdf(s, l, v, i);
    if (e.pdf <= 1e-7 || !(e.pdf < 1e12)) { break; }
    T *= e.f / e.pdf; lastPdf = e.pdf;
    if (e.pdf < 200.0) { mirror = false; }
    gap = max(gap, min(0.5 / sqrt(e.pdf), 0.35));
    bounce++;
    if (bounce > 2u) { let q = clamp(max(T.x, max(T.y, T.z)), 0.05, 0.98); if (rand2().x > q) { break; } T /= q; }
    o = offset(s, i); d = i;
  }
  out.L += glow; return out;
}

@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) id: vec3u) {
  let px = G.tile.xy + id.xy;
  if (any(px >= G.res) || any(id.xy >= G.tile.zw)) { return; }
  let at = px.y * G.res.x + px.x;
  pixelSeed = hash2(px.x, px.y);
  var sum = film[at];
  if (G.frame == 0u) { sum = Pixel(vec4f(0.0), vec4f(0.0), vec4f(0.0), vec4f(0.0)); }
  for (var k = 0u; k < G.spp; k++) {
    sampleIndex = G.first * G.spp + k; dim = 0u;
    // A slightly soft pixel, like film rather than like a grid.
    let j = rand2(); var g = 0.47 * sqrt(-2.0 * log(1.0 - j.x * 0.98)) * vec2f(cos(2.0 * PI * j.y), sin(2.0 * PI * j.y));
    if (G.live != 0u) { g = G.jitter; }
    var q = (vec2f(px) + 0.5 + g) / vec2f(G.res) * 2.0 - 1.0; q.y = -q.y;
    // Barrel distortion of an anamorphic lens: mostly along the width.
    let r2 = q.x * q.x + 0.18 * q.y * q.y; let bent = q * vec2f(1.0 + G.lens.z * r2, 1.0 + G.lens.z * 0.45 * r2);
    let dir = G.fwd + G.right * bent.x * G.tanX + G.up * bent.y * G.tanY;
    // The pupil is an upright oval, cut by the lens barrel towards the edge of the picture.
    var lens = vec2f(0.0);
    for (var tries = 0u; tries < 8u; tries++) {
      let r = rand2(); let c = r * 2.0 - 1.0; 
      if (dot(c, c) > 1.0) { continue; }
      let e = c + q * G.lens.w; if (dot(e, e) > 1.15) { continue; }
      lens = c * G.lens.xy; break;
    }
    let target_ = G.eye + dir * G.focus; let from_ = G.eye + G.right * lens.x + G.up * lens.y;
    // Now and then a ray ends in a division by nothing. The live picture has only this one: without another try it would show a black dot.
    for (var again = 0u; again < 3u; again++) {
      let p = path(from_, normalize(target_ - from_), 2.0 * G.tanY / f32(G.res.y));
      if (!(all(p.L >= vec3f(0.0)) && all(p.L < vec3f(1e9)))) { sampleIndex += 7919u; continue; }
      sum.sum += vec4f(p.L, 1.0); sum.albedo += vec4f(p.albedo, 0.0); sum.normal += vec4f(p.normal, 0.0); sum.albedo.w = p.dist; sum.direct += vec4f(p.direct, 0.0); sum.direct.w = p.actor; break;
    }
  }
  sum.normal.w += f32(raysCast);
  film[at] = sum;
}
