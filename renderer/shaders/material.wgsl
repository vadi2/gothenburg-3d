// What a surface looks like where a ray meets it.
struct Surf {
  p: vec3f, ng: vec3f, n: vec3f,
  albedo: vec3f, rough: f32, metal: f32, f0: f32, trans: f32,
  emit: vec3f, kind: u32, mat: u32, inst: u32, open: f32,
  coat: f32,                // a smooth film on top (water, clear lacquer), 0..1
  coatN: vec3f,
};
var<private> stones: f32 = 0.5;      // height in the surface's texture: snow keeps to the joints
var<private> coneWidth: f32 = 0.0;   // m, how wide the ray is by now: chooses the mip level

struct Tex { albedo: vec3f, height: f32, n: vec2f, rough: f32, ao: f32 };
fn sampleSet(layer: i32, uv: vec2f, metres: f32) -> Tex {
  let size = f32(textureDimensions(texColor).x);
  let lod = max(0.0, log2(max(coneWidth, 1e-5) / metres * size) - 0.35);
  let a = textureSampleLevel(texColor, smooth_, uv, layer, lod);
  let b = textureSampleLevel(texDetail, smooth_, uv, layer, lod);
  return Tex(a.rgb, a.a, b.xy * 2.0 - 1.0, b.z, b.w);
}
/// The same photo without its repeat: two offset copies blended by a slow noise.
fn sampleLoose(layer: i32, uv: vec2f, metres: f32, seed: u32) -> Tex {
  let k = noise(uv * 0.37, 17u) * 8.0; let i = floor(k); let f = k - i;
  let a = sampleSet(layer, uv + vec2f(h01(u32(i) * 71u + seed), h01(u32(i) * 193u + seed)), metres);
  let b = sampleSet(layer, uv + vec2f(h01(u32(i + 1.0) * 71u + seed), h01(u32(i + 1.0) * 193u + seed)), metres);
  let w = smoothstep(0.2, 0.8, f - 0.12 * (luma(a.albedo) - luma(b.albedo)) * 3.0);
  return Tex(mix(a.albedo, b.albedo, w), mix(a.height, b.height, w), mix(a.n, b.n, w), mix(a.rough, b.rough, w), mix(a.ao, b.ao, w));
}

/// Waves on the river: slopes of a sum of travelling sines, the ones too small for the pixel turned into roughness.
fn waves(p: vec2f, t: f32, calm: f32) -> vec3f {
  // Wind from the south-west drives most of them; the shorter a wave, the further it strays from the wind.
  var s = vec2f(0.0); var lost = 0.0; var len = 11.0;
  let q = p + vec2f(noise(p * 0.045, 201u), noise(p * 0.045, 202u)) * 2.5;               // no crest runs straight for long
  let gust = smoothstep(0.25, 0.8, fbm(p * vec2f(0.011, 0.02) + t * 0.01, 203u));      // cat's paws: rough patches and calm ones
  for (var i = 0u; i < 24u; i++) {
    let spread = 0.65 + 0.07 * f32(i); let a = 0.65 + (h01(i * 37u + 5u) * 2.0 - 1.0) * spread;
    let dir = vec2f(cos(a), sin(a)); let k = 6.2831853 / len; let keep = 1.0 - smoothstep(0.25, 0.9, coneWidth / len);
    let short_ = smoothstep(2.5, 0.8, len); let own = noise(q / (len * 3.0) + f32(i) * 7.3, 91u + i);    // each comes in groups
    let slope = calm * mix(0.017, 0.030, short_) * (0.15 + 1.7 * own) * mix(1.0, 0.25 + 1.5 * gust, short_);
    let at = dot(q, dir) * k + t * sqrt(9.81 * k + 0.0000728 * k * k * k) + (noise(q / (len * 1.9), 131u + i) + f32(i)) * 3.4;
    // Crests are sharper than troughs.
    s += dir * slope * (cos(at) + 0.35 * cos(at * 2.0)) * keep; lost += slope * slope * 0.56 * (1.0 - keep * keep); len *= 0.8;
  }
  return vec3f(s, lost);
}

/// A furnished room behind a pane, seen along `into` from `p` on the glass. Radiance towards the viewer.
fn room(p: vec2f, into: vec3f, half_: vec2f, seed: u32, lit: f32, day: vec3f) -> vec3f {
  let depth = 3.2 + 2.0 * h01(seed + 5u);
  let box = vec2f(half_.x + 0.5 + h01(seed + 6u), half_.y + 0.45);
  let safe = select(into, vec3f(1e-4), abs(into) < vec3f(1e-4));
  let tx = (sign(safe.x) * box.x - p.x) / safe.x;
  let ty = (sign(safe.y) * box.y - p.y) / safe.y;
  let tz = depth / max(safe.z, 1e-4);
  let t = min(min(tx, ty), tz);
  let h = vec3f(p, 0.0) + safe * t;
  let tone = h01(seed + 1u);
  var paint = mix(vec3f(0.62, 0.55, 0.44), vec3f(0.45, 0.47, 0.45), tone);
  if (tone > 0.8) { paint = vec3f(0.4, 0.23, 0.17); }
  var c = paint;
  if (t == ty) { c = select(vec3f(0.66, 0.65, 0.62), vec3f(0.19, 0.11, 0.06), safe.y < 0.0); }
  else {
    // Bookcases and pictures along the walls.
    let along = select(h.z, h.x, t == tz); let y = h.y + box.y; let kind = h01(seed + 2u);
    if (kind < 0.4 && abs(along - 0.3) < 0.9 && y < 2.0) {
      let b = vec2f(floor(along * 17.0), floor(y / 0.33));
      c = mix(vec3f(0.23, 0.08, 0.05), vec3f(0.07, 0.11, 0.15), cell01(b, seed)) * (0.5 + cell01(b, seed + 9u));
      if (fract(y / 0.33) > 0.88) { c = vec3f(0.12, 0.07, 0.04); }
    } else if (abs(along + 0.2) < 0.42 && abs(y - 1.65) < 0.3) { c = mix(vec3f(0.5, 0.45, 0.35), vec3f(0.1, 0.17, 0.25), h01(seed + 3u)); }
    else if (y < 0.8 && abs(along) < 1.1) { c = paint * 0.3 + 0.04; }
  }
  // A pendant lamp in the middle, and daylight that falls off into the room.
  let lamp = vec3f((h01(seed + 4u) - 0.5) * 1.2, box.y - 0.75, depth * 0.5);
  let toL = lamp - h;
  let warm = vec3f(1.0, 0.56, 0.24);
  let rel = lamp - vec3f(p, 0.0); let dn = normalize(safe);
  let along2 = dot(rel, dn); let miss = length(rel - dn * along2);
  var e = c * (day * 0.05 / (0.35 + 0.5 * h.z) + warm * lit * 0.55 / (0.7 + dot(toL, toL)));
  if (along2 > 0.0 && along2 < t * length(safe)) { e += warm * lit * (7.0 * smoothstep(0.17, 0.15, miss) + 0.02 / (0.02 + miss * miss)); }
  return e;
}

// ---- shops: the drawings of the game, hung up in a room 3.2 m deep
// Below the 7 rows of drawings may lie rows of photographs, 4 beside each other and 1024 x 640 each: half panoramas, 180 degrees wide, from 72 degrees down to 45 up (src/features/shops/rooms.js).
fn drawnShare() -> f32 { let n = vec2f(textureDimensions(rooms)); return select(1.0, 0.875 * n.x / n.y, n.y > n.x); }
const PHOTO_OF = array<i32, 28>(-1, 0, 2, 6, -1, -1, -1, -1, -1, -1, 7, -1, -1, 8, 9, 11, 3, 4, 1, -1, 5, -1, 12, 10, -1, -1, -1, -1);
const SPACE_OF = array<vec4f, 13>(vec4f(3.2, 2.7, 1.5, 1.6), vec4f(3.4, 3.6, 1.5, 1.6), vec4f(5.0, 5.0, 1.5, 2.6), vec4f(4.5, 4.5, 1.5, 1.9), vec4f(3.0, 4.2, 1.5, 1.7), vec4f(4.5, 2.6, 1.5, 2.4),
  vec4f(4.0, 4.0, 1.5, 1.9), vec4f(4.0, 3.6, 1.5, 1.7), vec4f(5.0, 5.0, 1.5, 1.9), vec4f(3.2, 3.0, 1.5, 1.4), vec4f(2.6, 2.3, 1.5, 1.3), vec4f(4.0, 4.5, 1.5, 1.5), vec4f(5.0, 5.0, 1.5, 1.9)); // half the width, depth, height of the lens, from there to the ceiling
var<private> photoTurn = 1.0; // -1: the shop's drawing runs from right to left, but a photo must not be mirrored
fn shopPhoto(k: i32, o: vec3f, d: vec3f, w: f32, cone: f32, night: f32) -> vec3f {
  let s = SPACE_OF[k]; let p = vec3f((o.x - 0.5 * w) * 0.45, max((o.y - 0.44 - s.z) * 0.45, 0.02 - s.z), 0.0); // the walls are a plain box: from far beside the lens the furniture would smear, so go only part of the way
  let t = (vec3f(select(-s.x, s.x, d.x > 0.0), select(-s.z, s.w, d.y > 0.0), s.y) - p) / d; let h = p + d * min(t.x, min(t.y, t.z));
  let at = clamp(vec2f(0.5 + photoTurn * atan2(h.x, max(h.z, 1e-3)) / PI, 1.0 - (atan2(h.y, length(h.xz)) + 1.25664) / 2.04204), vec2f(0.008, 0.012), vec2f(0.992, 0.988));
  let size = vec2f(textureDimensions(rooms)); let share = drawnShare(); let cell = size.x / 4.0;
  let rows = round((1.0 - share) * size.y / (0.625 * cell)); // the game's sheet grows: 4 in scenes exported before 24 December 2026, 7 and more since
  let lod = clamp(log2(max(cone / max(length(h), 0.5) * cell / PI, 1e-4)), 0.0, 4.0);
  var c = textureSampleLevel(rooms, smooth_, vec2f((f32(k % 4) + at.x) / 4.0, share + (1.0 - share) * (f32(k / 4) + at.y) / rows), lod).rgb;
  if (k == 6 && rows < 6.5 && at.x > 0.413 && at.x < 0.48 && at.y > 0.309 && at.y < 0.334) { c = vec3f(0.02, 0.022, 0.02); } // a real name on a fridge, in the photo of older sheets
  if (k == 9 && rows < 6.5) { // the office has windows of its own, photographed by day; its screens stay on. Sheets of 7 rows show it from another side, with its windows already dark
    let lo = vec4f(0.275, 0.222, 0.672, 0.212); let hi = vec4f(0.536, 0.53, 1.1, 0.462); let e = vec4f(0.006);
    let q = smoothstep(lo - e, lo + e, at.xyxy) * (1.0 - smoothstep(hi - e, hi + e, at.xyxy)); let screen = select(1.0, 0.0, at.x < 0.713 && at.x > 0.625 && at.y > 0.355);
    return mix(c, c * vec3f(0.02, 0.03, 0.05), night * screen * max(q.x * q.y, q.z * q.w)) * (0.8 + 0.6 * luma(c)); }
  return c * (0.8 + 2.5 * pow(luma(c), 3.0)); // a photo cannot show how bright its lamps are
}
fn shopLayer(cell: vec2f, at: vec2f, w: f32, layer: f32, lod: f32) -> vec4f { // drawn from 0.4375 to 2.5375 m up
  let q = vec2f(clamp(at.x / w, 0.004, 0.996), clamp((at.y - 0.4375) / 2.1, 0.012, 0.988) * 0.5 + layer);
  let uv = (cell + q) / vec2f(4.0, 7.0); return textureSampleLevel(rooms, smooth_, vec2f(uv.x, (1.0 - uv.y) * drawnShare()), lod);
}
fn shopRoom(uv: vec2f, ray: vec3f, w: f32, cone: f32, light: vec3f, day: vec3f) -> vec3f {
  let deep = 3.2; let floor_ = 0.44; let top = 2.8; let show = 0.55;
  let grid = uv * vec2f(4.0, 7.0); let cell = floor(grid); let o = vec3f((grid - cell) * vec2f(w, 2.8), 0.0);
  let d = vec3f(select(ray.xy, vec2f(1e-4), abs(ray.xy) < vec2f(1e-4)), max(ray.z, 0.02));
  let px = f32(textureDimensions(rooms).x) / 4.0 / w;                                       // texels per metre
  let tz = deep / d.z; let tx = (select(0.0, w, d.x > 0.0) - o.x) / d.x; var ty = (select(floor_, top, d.y > 0.0) - o.y) / d.y;
  if (ty < 0.0) { ty = 1e4; }
  let t = min(tz, min(tx, ty)); let h = o + d * t; let lod = max(0.0, log2(max(cone, 1e-5) * px));
  let photo = PHOTO_OF[i32(cell.x + 0.5) + 4 * (6 - i32(cell.y + 0.5))];
  if (photo >= 0 && drawnShare() < 1.0) { return shopPhoto(photo, o, d, w, cone, 1.0 - smoothstep(1.0, 5.0, luma(day) / max(luma(light), 1e-4))) * (mix(light, vec3f(luma(light)), 0.75) + day * 0.05); }
  var c: vec3f;
  if (t == tz) { c = shopLayer(cell, h.xy, w, 0.5, lod).rgb; }
  else if (t == tx) { c = shopLayer(cell, vec2f(0.05 * w + h.z * 0.6, h.y), w, 0.5, lod).rgb * 0.8; }
  else {
    c = shopLayer(cell, vec2f(w * 0.97, 2.3), w, 0.5, 3.0).rgb;
    if (d.y < 0.0) {
      let room = u32(cell.x + 0.5) + 4u * (6u - u32(cell.y + 0.5)); var f = vec3f(0.27, 0.28, 0.28);
      if (((0x022200ebu >> room) & 1u) != 0u) { f = mix(vec3f(0.40, 0.36, 0.29), vec3f(0.17, 0.15, 0.13), abs(floor(h.x * 3.0) + floor(h.z * 3.0)) % 2.0); }
      else if (((0x04c07a00u >> room) & 1u) == 0u) { let n = floor(h.x * 7.0); f = vec3f(0.33, 0.185, 0.09) * (0.72 + 0.5 * cell01(vec2f(n, floor(h.z * 0.7 + fract(n * 0.37))), 9u)); }
      c = f * (0.4 + 1.1 * dot(c, vec3f(0.333)));
    } else { // ceiling with rows of lamps
      let l = (fract(h.xz / vec2f(1.3, 1.6)) - 0.5) * vec2f(1.3, 1.6); c = mix(c * 0.7 + 0.12, vec3f(14.0), 1.0 - smoothstep(0.09, 0.11, length(l)));
    }
  }
  // Corners are darker, and pools of light lie on the wall under each lamp.
  let corner = min(min(h.x, w - h.x), min(h.y - floor_, top - h.y));
  c *= 0.5 + 0.5 * smoothstep(0.0, 0.6, select(min(deep - h.z, 1.0), min(corner, 1.0), t == tz));
  c *= (1.05 - 0.13 * h.z) * (0.85 + 0.3 * cos(h.x * 4.83 + PI) * smoothstep(1.0, 2.6, h.y));
  let s = o + d * (show / d.z);
  if (s.x > 0.0 && s.x < w && s.y > 0.4375 && s.y < 2.53) { let m = shopLayer(cell, s.xy, w, 0.0, lod); c = c * (1.0 - m.a) + m.rgb * 0.9; } // premultiplied
  return c * (light + day * 0.12 / (0.6 + h.z));
}

/// Height of the folds in cloth: soft bellies with narrow creases between them, longer down than across.
fn creases(uv: vec2f) -> f32 {
  let q = uv + (vec2f(noise(uv * 3.0, 31u), noise(uv * 3.0, 57u)) - 0.5) * 0.16;
  let a = 2.0 * noise(q * vec2f(9.0, 2.2), 5u) - 1.0; let b = 2.0 * noise(q * vec2f(15.0, 7.0), 8u) - 1.0; // rounded at the bottom, or they look drawn
  return (sqrt(sqrt(a * a + 0.011)) - 0.32) * 0.95 + sqrt(b * b + 0.03) * 0.25;
}

/// Height (m) of a quilted jacket: `y` above the ground in its own frame. The thread draws small puckers into the cloth.
fn quilt(uv: vec2f, y: f32) -> f32 {
  let row = y / 0.08 + 0.12 * noise(uv * 4.0, 71u); let f = abs(fract(row) - 0.5) * 2.0;            // 1 at the seam
  return 0.013 * sqrt(max(1.0 - f * f, 0.0) + 0.004) + 0.0035 * f * (noise(vec2f(uv.x * 38.0, floor(row + 0.5) * 7.3), 73u) - 0.5) + 0.004 * noise(uv * vec2f(11.0, 8.0), 74u);
}

fn surface(h: Hit, o: vec3f, d: vec3f) -> Surf {
  var s: Surf;
  let t = &tris[h.tri]; let a = &attrs[h.tri]; let inst = &instances[h.inst];
  let w = 1.0 - h.u - h.v;
  s.p = o + d * h.t;
  let m3 = mat3x3f((*inst).inv[0].xyz, (*inst).inv[1].xyz, (*inst).inv[2].xyz);
  // Normals go with the transposed inverse; inv holds rows as columns, so this is m3 * n.
  s.ng = normalize(m3 * cross(v3((*t).e1), v3((*t).e2)));
  s.n = normalize(m3 * (octDecode((*a).n[0]) * w + octDecode((*a).n[1]) * h.u + octDecode((*a).n[2]) * h.v));
  if (dot(s.ng, d) > 0.0) { s.ng = -s.ng; }
  if (dot(s.n, s.ng) < 0.0) { s.n = -s.n; }
  s.mat = (*a).mat & 0xffffu; s.inst = h.inst;
  let m = materials[s.mat];
  var uv = unpack2x16float((*a).uv[0]) * w + unpack2x16float((*a).uv[1]) * h.u + unpack2x16float((*a).uv[2]) * h.v;
  let vc = unpack4x8unorm((*a).color);
  // Of a person (no alpha), the colour is that of the coat alone.
  let tint = toLinear(unpack4x8unorm((*inst).tint).rgb); let person = ((*inst).tint >> 24u) == 0u; let dyed = person && (m.flags & F_DYE) != 0u;
  s.albedo = toLinear(vc.rgb) * select(m.color, vec3f(1.0), dyed) * select(tint, vec3f(1.0), person && !dyed);
  s.rough = m.rough; s.metal = m.metal; s.f0 = 0.08 * m.spec; s.kind = m.kind; s.emit = m.emit; s.coatN = s.n;
  if ((m.flags & F_ATLAS) != 0u) { // a drawing: sign, chalk board, striped cloth
    uv = unpack2x16unorm((*a).uv[0]) * w + unpack2x16unorm((*a).uv[1]) * h.u + unpack2x16unorm((*a).uv[2]) * h.v;
    let e1 = unpack2x16unorm((*a).uv[1]) - unpack2x16unorm((*a).uv[0]); let e2 = unpack2x16unorm((*a).uv[2]) - unpack2x16unorm((*a).uv[0]);
    let dim = vec2f(textureDimensions(signs)); let area = abs(e1.x * e2.y - e1.y * e2.x) * dim.x * dim.y / max(length(cross(v3((*t).e1), v3((*t).e2))), 1e-8);
    s.albedo *= textureSampleLevel(signs, smooth_, vec2f(uv.x, 1.0 - uv.y), max(0.0, 0.5 * log2(max(area * coneWidth * coneWidth, 1e-8)))).rgb;
    // The letters shine, the board they stand on is painted wood or sheet: a little duller and dirtier than drawn.
    let ink = s.albedo; let pale = smoothstep(0.30, 0.65, min(ink.r, min(ink.g, ink.b)));
    s.albedo = mix(mix(vec3f(luma(ink)), ink, 0.72) * 0.62, ink, pale); s.emit = ink * m.extra * mix(0.05, 1.0, pale);
  }
  let seed = (*inst).seed ^ hash(s.mat); stones = 0.5;
  // Where the ray comes from decides how much of the texture it covers.
  let grazing = max(abs(dot(s.ng, d)), 0.12);
  let baseCone = coneWidth;
  coneWidth = baseCone / sqrt(grazing);
  let up = vec3f(0.0, 1.0, 0.0);
  let flat_ = abs(s.ng.y) > 0.985;
  if (m.layer >= 0) {
    // Without texture coordinates: along the wall and up it, or east and south on the ground.
    var T = vec3f(1.0, 0.0, 0.0); var B = vec3f(0.0, 0.0, 1.0); var st = uv; var metres = m.scale;
    if ((m.flags & F_UV) == 0u) {
      if (!flat_) { T = normalize(cross(up, s.ng)); B = cross(s.ng, T); }
      if ((m.flags & F_TURN) != 0u) { let q = T; T = B; B = -q; }
      st = vec2f(dot(s.p, T), dot(s.p, B)) / m.scale;
    } else {
      if (!flat_) { T = normalize(cross(up, s.ng)); B = cross(s.ng, T); }
      st = uv * m.scale; metres = 1.0;
      if ((m.flags & F_TANGENT) != 0u) { // a wrapped model: its texture runs any way, and is measured in repeats
        let a0 = unpack2x16float((*a).uv[0]); let d1 = unpack2x16float((*a).uv[1]) - a0; let d2 = unpack2x16float((*a).uv[2]) - a0; let q1 = m3 * v3((*t).e1); let q2 = m3 * v3((*t).e2);
        let det = d1.x * d2.y - d1.y * d2.x; if (abs(det) > 1e-9) { T = normalize((q1 * d2.y - q2 * d1.y) / det); B = -normalize((q2 * d1.x - q1 * d2.x) / det); metres = sqrt(length(cross(q1, q2)) / abs(det)); }
      }
    }
    var x: Tex;
    if ((m.flags & F_UV) == 0u) { x = sampleLoose(m.layer, st, metres, 0u); } else { x = sampleSet(m.layer, st, metres); }
    // Layers are stored with their mean brought to mid grey (0.5 linear), so that they can tint any colour.
    let detail = x.albedo * 2.0;
    s.albedo = mix(s.albedo * detail, x.albedo * m.color, m.texMix);
    s.rough = clamp(s.rough * x.rough * 2.0, 0.03, 1.0);
    let k = m.bump;
    s.n = normalize(s.n + (T * x.n.x - B * x.n.y) * k);
    s.open = x.height; stones = x.height;
    s.albedo *= mix(1.0, x.ao, 0.5);
    if ((m.flags & F_DYE) != 0u && coneWidth < 0.02) { // a coat falls in folds; they are part of its own surface, so that they walk along
      let e = 0.012; let h0 = creases(uv); let slope = vec2f(creases(uv + vec2f(e, 0.0)) - h0, creases(uv + vec2f(0.0, e)) - h0) / e * 0.032;
      s.n = normalize(s.n - T * slope.x + B * slope.y); s.albedo *= mix(0.62, 1.08, smoothstep(0.0, 0.45, h0));
    }
  } else if ((m.flags & F_DYE) != 0u && coneWidth < 0.03) { // a padded jacket: sewn across every 8 cm, puffed up in between
    let y = dot((*inst).inv[1], vec4f(s.p, 1.0)); let e = 0.004; let h0 = quilt(uv, y); let round = normalize(cross(up, s.n) + vec3f(1e-5, 0.0, 0.0));
    let slope = vec2f(quilt(uv + vec2f(e, 0.0), y) - h0, quilt(uv, y + e) - h0) / e;
    s.n = normalize(s.n - round * slope.x * 0.6 - up * slope.y * (1.0 - s.n.y * s.n.y)); s.albedo *= mix(0.5, 1.05, smoothstep(0.0, 0.011, h0));
  }
  if (s.kind == M_OPAQUE) {
    // Grime: large soft stains, so that nothing is one even colour.
    let g = fbm(vec2f(dot(s.p.xz, vec2f(0.8, 0.6)), s.p.y * 0.6 + dot(s.p.xz, vec2f(-0.6, 0.8))) * 0.7, 5u);
    if (abs(s.ng.y) < 0.3 && (m.flags & F_UV) == 0u) { // a wall: the rain has washed dust down it in faint runs
      let along = dot(s.p.xz, normalize(vec2f(-s.ng.z, s.ng.x) + vec2f(1e-5))); let run = 0.6 * noise(vec2f(along * 2.3, s.p.y * 0.16), 11u) + 0.4 * noise(vec2f(along * 7.1, s.p.y * 0.4), 12u);
      s.albedo *= (0.9 + 0.2 * g) * mix(1.0, 0.72, smoothstep(0.52, 0.85, run)) * vec3f(1.0, 0.995, 0.98);
    } else { s.albedo *= 0.78 + 0.44 * g; }
    // Old chewing gum, trodden flat: every pavement of a city has it.
    if (flat_ && (m.flags & F_GROUND) != 0u && baseCone < 0.03) {
      let q = s.p.xz * 3.1; let c = floor(q); let k = hash2(u32(i32(c.x) + 40000), u32(i32(c.y) + 40000));
      if (h01(k) < 0.42) { let r = 0.03 + 0.035 * h01(k + 1u); let e = q - c - vec2f(0.2) - 0.6 * vec2f(h01(k + 2u), h01(k + 3u)); let w = smoothstep(r * 1.25, r * 0.8, length(e * vec2f(1.0, 0.8 + 0.5 * h01(k + 4u))) + 0.03 * (noise(q * 9.0, 7u) - 0.5)) * smoothstep(0.03, 0.01, baseCone);
        s.albedo = mix(s.albedo, vec3f(mix(0.045, 0.22, h01(k + 5u) * h01(k + 6u))), 0.7 * w); s.rough = mix(s.rough, 0.6, w); }
    }
  }
  if (s.kind == M_WATER) {
    let wv = waves(s.p.xz, G.time, m.extra);
    s.n = normalize(vec3f(-wv.x, 1.0, -wv.y)); s.rough = clamp(sqrt(0.02 * 0.02 + 1.6 * sqrt(wv.z) * sqrt(wv.z)), 0.03, 0.5);
    s.f0 = 0.02;
  }
  if (s.kind == M_LEAF) { s.trans = 0.42; s.f0 = 0.03; }
  if (s.kind == M_PAINT) {
    s.coat = 1.0;
    if ((m.flags & F_WET) != 0u && abs(s.ng.y) < 0.75) { // a ship's side: plates that are not quite flat, and rust that runs down from every fitting
      let turn = round(atan2(s.ng.x, -s.ng.z) * 1.2732395) * 0.7853982; // one of eight directions, or the stains would jump from plate to plate
      let along = dot(s.p.xz, vec2f(cos(turn), sin(turn))); let q = vec2f(along, s.p.y); let e = 0.12;
      let h0 = noise(q * vec2f(0.75, 1.3), 91u); let dent = vec2f(noise((q + vec2f(e, 0.0)) * vec2f(0.75, 1.3), 91u) - h0, noise((q + vec2f(0.0, e)) * vec2f(0.75, 1.3), 91u) - h0) / e;
      s.n = normalize(s.n - (normalize(vec3f(-s.ng.z, 0.0, s.ng.x) + vec3f(1e-5)) * dent.x + vec3f(0.0, 1.0, 0.0) * dent.y) * 0.022);
      var rust = 0.0;
      for (var k = 0u; k < 2u; k++) {
        let wide = 0.55 + 0.75 * f32(k); let c = floor(along / wide); let id = hash2(bitcast<u32>(i32(c)) * 0x9e3779b1u, 92u + k); if (h01(id) > 0.55) { continue; }
        let top = 1.0 + 7.0 * h01(id + 1u); let len = 0.5 + 2.2 * h01(id + 2u) * h01(id + 3u); let down = (top - s.p.y) / len; if (down < 0.0 || down > 1.0) { continue; }
        let x = along - (c + 0.25 + 0.5 * h01(id + 4u)) * wide + 0.02 * (noise(vec2f(s.p.y * 2.1, 3.0), id) - 0.5); let w = (0.018 + 0.05 * h01(id + 5u)) * (1.0 + 0.6 * down);
        rust = max(rust, smoothstep(w, w * 0.2, abs(x)) * (1.0 - down) * (0.35 + 0.65 * noise(q * vec2f(31.0, 4.0), 95u)));
      }
      let grime = fbm(q * vec2f(0.9, 0.35), 96u); s.albedo *= mix(vec3f(1.0), vec3f(0.66, 0.65, 0.60), smoothstep(0.42, 0.8, grime) * 0.7);
      s.albedo = mix(s.albedo, vec3f(0.17, 0.065, 0.022), 0.75 * rust); s.rough = mix(s.rough + 0.12 * grime, 0.8, rust); s.coat = 1.0 - rust;
    }
    if ((m.flags & F_GROUND) != 0u) { // a tram in winter: salt and slush from the street, thickest low down, and thin runs from above
      let at = vec4f(s.p, 1.0) * instances[h.inst].inv; let q = vec2f(at.z + at.x * 0.31, at.y);
      let cloud = noise(q * vec2f(0.45, 0.2), 97u); let run = noise(q * vec2f(31.0, 0.6), 98u); let fall = 1.0 - smoothstep(0.25, 1.75 + 0.35 * cloud, at.y);
      let dirt = clamp(fall * fall * (0.86 + 0.28 * (noise(q * vec2f(46.0, 38.0), 99u) - 0.5)) + 0.22 * smoothstep(0.5, 0.9, run) * (0.4 + 0.6 * cloud) + 0.07, 0.0, 1.0);
      s.albedo = mix(s.albedo, vec3f(0.105, 0.095, 0.082), 0.72 * dirt); s.rough = mix(s.rough, 0.85, dirt); s.coat = 1.0 - 0.85 * dirt;
    }
    s.coatN = s.n;
  }
  // Rain: what faces the sky is dark and smooth, and stands in puddles where the ground is low.
  if (G.wet > 0.0 && (m.flags & F_WET) != 0u && s.ng.y > 0.2) {
    let level = smoothstep(0.2, 0.9, s.ng.y) * G.wet;
    let big = fbm(s.p.xz * 0.27, 41u) * 0.62 + 0.26 * fbm(s.p.xz * 1.1, 43u) + 0.12 * fbm(s.p.xz * 4.3, 47u);
    var grain = 0.0; // stones that stand up out of the film of water; each size only as long as a pixel is smaller
    if (flat_ && baseCone < 0.08) {
      grain = (noise(mat2x2f(21.0, 13.0, -13.0, 21.0) * s.p.xz, 51u) - 0.5) * 0.12 * smoothstep(0.08, 0.03, baseCone);
      if (baseCone < 0.035) { grain += (noise(mat2x2f(29.0, -51.0, 51.0, 29.0) * s.p.xz, 52u) - 0.5) * 0.34 * smoothstep(0.035, 0.014, baseCone); }
      if (baseCone < 0.016) { grain += (noise(mat2x2f(118.0, 47.0, -47.0, 118.0) * s.p.xz, 53u) - 0.5) * 0.44 * smoothstep(0.016, 0.006, baseCone); }
    }
    let low = big + (0.5 - s.open) * 0.10 + grain * 0.045;
    let pool = select(0.0, smoothstep(0.525, 0.595, low), flat_ && (m.flags & F_GROUND) != 0u) * smoothstep(0.35, 0.8, G.wet);
    let damp = level * clamp(0.72 + 0.28 * smoothstep(0.38, 0.56, low) - grain * 0.9, 0.0, 1.0);  // the higher places dry first
    s.albedo = mix(s.albedo, pow(s.albedo, vec3f(1.25)) * 0.5, damp);
    s.rough = mix(s.rough, s.rough * 0.5, damp * 0.8);
    s.coat = max(damp * clamp(0.6 - grain * 1.25, 0.05, 1.0), pool);
    let ripple = vec3f(noise(s.p.xz * 9.0, 3u) - 0.5, 0.0, noise(s.p.xz * 9.0, 4u) - 0.5) * 0.004;
    s.coatN = normalize(mix(normalize(mix(s.n, s.ng, 0.2)), s.ng + ripple, pool));
    s.rough = max(s.rough, 0.05);
    s.open = pool;
  } else { s.open = 0.0; }
  if (dot(s.n, d) > -0.02) { s.n = normalize(s.n - d * (dot(s.n, d) + 0.03)); }
  if (dot(s.coatN, d) > -0.02) { s.coatN = normalize(s.coatN - d * (dot(s.coatN, d) + 0.03)); }
  s.albedo = clamp(s.albedo, vec3f(0.0), vec3f(0.92));
  coneWidth = baseCone;
  return s;
}
