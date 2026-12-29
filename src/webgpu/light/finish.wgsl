// Light times surface: what the eye gets from each pixel, with the air in between. Where there is no surface: the sky.
@group(1) @binding(0) var colour: texture_2d<f32>;
@group(1) @binding(1) var shape: texture_2d<f32>;
@group(1) @binding(2) var kind: texture_2d<f32>;
@group(1) @binding(3) var glow: texture_2d<f32>;
@group(1) @binding(4) var depth: texture_depth_2d;
@group(1) @binding(5) var smoothed: texture_2d<f32>;  // rgb: light from all round, a: sun
@group(1) @binding(6) var mirrored: texture_2d<f32>;
@group(1) @binding(7) var lit: texture_storage_2d<rgba16float, write>;      // to the eye; a: 0 where the sky is, else 1, for the meter: what draws over it keeps that
@group(1) @binding(8) var litNow: texture_storage_2d<rgba16float, write>;   // as it leaves the surface, without the air; a: metres ahead: for the rays of the next picture
<<<<<<< HEAD
// The light that falls on the surfaces in view, added up (red, green, blue), and what it would be if the sun reached them all: for the exposure and the white balance (`settle` in film/meter.wgsl).
=======
// The light that falls on the surfaces in view, added up (red, green, blue), and what it would be if the sun reached them all: for the camera's white balance (`settle` in film/meter.wgsl).
>>>>>>> origin/main
@group(1) @binding(11) var<storage, read_write> fallen: array<atomic<u32>, 6>;
override GLOW: f32 = 0.004;

/** How much a surface mirrors, all directions taken together (Karis 2014, after Lazarov). */
fn mirrors(f0: vec3f, rough: f32, c: f32) -> vec3f {
  let r = rough * vec4f(-1.0, -0.0275, -0.572, 0.022) + vec4f(1.0, 0.0425, 1.04, -0.04);
  let a = min(r.x * r.x, exp2(-9.28 * c)) * r.x + r.y; let ab = vec2f(-1.04, 1.04) * a + r.zw;
  return f0 * ab.x + ab.y;
}
/** What a surface throws towards the eye of a light from `from`, for each unit of light that falls on it (GGX). wide: how large the light looks, radius by distance. */
fn shine(n: vec3f, to: vec3f, from_: vec3f, rough: f32, f0: vec3f, wide: f32) -> vec3f {
  let h = normalize(from_ - to); let nh = max(0.0, dot(n, h)); let sharp = max(rough * rough, 0.0141); let a = min(1.0, sharp + wide * 0.5); let a2 = a * a;
  let spread = a2 / (PI * pow(nh * nh * (a2 - 1.0) + 1.0, 2.0)) * (sharp * sharp / a2); // a large light is a larger spot, not more light
  let f = f0 + (1.0 - f0) * pow(1.0 - max(0.0, dot(h, from_)), 5.0); let b = (rough + 1.0) * (rough + 1.0) / 8.0;
  return f * spread * 0.25 / ((max(0.0, dot(n, from_)) * (1.0 - b) + b) * (clamp(-dot(n, to), 0.02, 1.0) * (1.0 - b) + b));
}
const LEAF = vec3f(1.05, 1.0, 0.4);
/** The game paints the glass of a street lamp hardly brighter than a lit window. In truth it dazzles. */
fn lampHead(at: vec3f, to: vec3f) -> f32 {
  let list = lampsNear(at); var more = 0.0;
  for (var i = 0u; i < list.y; i++) {
    let l = lamps_list[lampOf(list, i)]; let near = smoothstep(0.9, 0.6, distance(l.at, at));
    if (near <= 0.0) { continue; }
    if (l.narrow > 3.0) { more = max(more, near * (40.0 + 2000.0 * dipped(l.narrow, -to))); } // from ahead a headlamp dazzles, dipped or not
    else { more = max(more, near * select(60.0, 6.0, i < lamps_u.moving)); }
  }
  return 1.0 + lamps_u.on / sky_u.lit * more; // dazzling it is as it is, by any light
}
fn lampsShine(at: vec3f, n: vec3f, to: vec3f, rough: f32, f0: vec3f) -> vec3f {
  var out = vec3f(0.0); let list = lampsNear(at);
  for (var i = 0u; i < list.y; i++) {
    let l = lamps_list[lampOf(list, i)]; let way = l.at - at; let metres = max(length(way), 0.2);
    out += lampLight(l, at, n) * PI * shine(n, to, way / metres, rough, f0, 0.15 / metres);
  }
  return out * lamps_u.on * sky_u.lamp;
}
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let p = vec2i(id.xy);
  if (any(p >= vec2i(frame.gSize.xy))) { return; }
  let d = textureLoad(depth, p, 0); let uv = middle(p);
<<<<<<< HEAD
  if (d <= 0.0) { let c = skySeen(wayThrough(uv)); textureStore(lit, p, vec4f(c, 0.0)); textureStore(litNow, p, vec4f(c, 0.0)); return; }
=======
  if (d <= 0.0) { let c = skySeen(wayThrough(uv)); textureStore(lit, p, vec4f(c, 1.0)); textureStore(litNow, p, vec4f(c, 0.0)); return; }
>>>>>>> origin/main
  let c = textureLoad(colour, p, 0).rgb; var k = textureLoad(kind, p, 0); let leaf = isLeaf(k); let tree = isTreePicture(k); let back = 2.0 * k.r; if (leaf) { k.b = 0.0; } if (tree) { k.r = 1.0; } let s = textureLoad(shape, p, 0); let l = textureLoad(smoothed, p, 0);
  let at = placeOf(uv, d); let n = unfold(s.xy); let view = at - frame.cameraPosition; let metres = length(view); let to = view / metres;
  let toSun = sky_u.sunDir; let up = max(0.0, dot(n, toSun)); let sun = select(vec3f(0.0), sunLight(at) * l.a * select(vec3f(up), back * mix(vec3f(1.0), vec3f(1.12, 1.05, 0.55), max(0.0, dot(to, toSun))), tree), toSun.y >= 0.0); let lamps = lampsAt(at, n, false).sum * select(l.a, 0.6, toSun.y >= 0.0);
  // A coat that mirrors (a pane, paint, water: kind.b is four times what it throws back straight on) lies over the surface itself, which shines by its colour if it is metal.
  let facing = clamp(-dot(n, to), 0.02, 1.0); let coated = smoothstep(0.02, 0.078, k.b); let coat = coated * (k.b * 0.25 + (1.0 - k.b * 0.25) * pow(1.0 - facing, 5.0)); // 0.08 is water: less is the shore of a puddle, which must not begin with an edge
  var own = textureLoad(glow, p, 0).rgb * GLOW; if (lamps_u.on > 0.0 && bright(own) > 0.1 * GLOW) { own *= lampHead(at, to); } own *= sky_u.lamp;
  let f0 = mix(vec3f(0.04 * (1.0 - coated)), c, k.g); let image = textureLoad(mirrored, p, 0);
  let around = mix(l.rgb * k.r, image.rgb, select(0.0, max(coated, 1.0 - smoothstep(0.33, 0.45, k.a)), image.a > 0.0)); // rough things (from 0.45: trace.wgsl) have no image of their own: what comes from all round will do
  let below = c * (1.0 - k.g) * (l.rgb * k.r + sun / PI + lamps) + own + (mirrors(f0, k.a, facing) - coated * (1.0 - k.g) * mirrors(vec3f(0.0), k.a, facing)) * around; // under a coat only the coat mirrors, and metal by its colour
  var out = below * (1.0 - coat) + around * coat;
<<<<<<< HEAD
  if (leaf && !tree) { // as much as it throws back comes through, yellower: sun from behind, and some of what is all round. Hardly any if it faces up, like grass: below is the ground. Less in snow, and without the yellow: rime
=======
  if (leaf && !tree) { // as much as it throws back comes through, yellower: sun from behind, and some of what is all round. Hardly any if it faces up, like grass: below is the ground
>>>>>>> origin/main
    let through = select(0.0, max(0.0, -dot(n, toSun)), toSun.y >= 0.0);
    out += c * mix(LEAF, vec3f(0.3), sky_u.snow) * (sunLight(at) * l.a * through / PI + (0.5 - 0.4 * max(0.0, n.y)) * l.rgb * k.r);
  }
  // The sun and the lamps in what shines a little
  let shiny = mix(f0, vec3f(k.b * 0.25), coated);
  if (k.a < 0.7 && up > 0.0) { out += min(sun * shine(n, to, toSun, k.a, shiny, 0.0), vec3f(60.0)); }
  if (k.a < 0.7 && toSun.y < 0.0) { out += lampsShine(at, n, to, k.a, shiny) * l.a; }
  textureStore(litNow, p, vec4f(out, ahead(d)));
  let air = airBetween(frame.cameraPosition, to, metres);
  textureStore(lit, p, vec4f(out * air.a + air.rgb, 1.0));
}

@compute @workgroup_size(8, 8) fn weigh(@builtin(global_invocation_id) id: vec3u) {
  let p = vec2i((vec2f(id.xy) + 0.5) / vec2f(160.0, 96.0) * frame.gSize.xy); let d = textureLoad(depth, p, 0);
  if (d <= 0.0 || sky_u.sunDir.y <= 0.0) { return; }
  let l = textureLoad(smoothed, p, 0); let n = unfold(textureLoad(shape, p, 0).xy);
  let is = l.rgb + sunLight(placeOf(middle(p), d)) * l.a * max(0.0, dot(n, sky_u.sunDir)) / PI; let would = l.rgb + sky_u.sunColour * 0.5 / PI;
  for (var i = 0; i < 3; i++) { atomicAdd(&fallen[i], u32(clamp(is[i], 0.0, 8.0) * 4096.0)); atomicAdd(&fallen[i + 3], u32(clamp(would[i], 0.0, 8.0) * 4096.0)); }
}
