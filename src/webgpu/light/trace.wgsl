// The rays of one picture: from each pixel one to the sun and, where the surface is one, one into the mirror; from every second pixel one for the light that comes from all round. Each kind
// is a pass of its own: rays that go alike keep the card's lanes busier than a mix, and each has a time of its own in the bench.
@group(1) @binding(0) var colour: texture_2d<f32>;
@group(1) @binding(1) var shape: texture_2d<f32>;
@group(1) @binding(2) var kind: texture_2d<f32>;
@group(1) @binding(3) var depth: texture_depth_2d;
@group(1) @binding(4) var litWas: texture_2d<f32>;                                  // the finished light of the picture before; a: metres ahead
@group(1) @binding(5) var around: texture_storage_2d<rgba16float, write>;           // light from all round, before the surface's colour; a: metres to what it came from
@group(1) @binding(6) var sunny: texture_storage_2d<rgba16float, write>;            // r: does the sun reach it (or, at night, the lamp that was asked)
@group(1) @binding(7) var mirrored: texture_storage_2d<rgba16float, write>;         // rgb: what is seen in it; a: metres to it, 0: no mirror

const FAR = 600.0;
const SUN_WIDE = 0.00465; // half its width, as an angle

override GLOW: f32 = 0.0005; // a glow of 1 in the materials, in this light (sky.glowUnit)
fn hitLight(from_: vec3f, way: vec3f, hit: Hit) -> vec3f {
  let at = from_ + way * hit.t;
  // Seen in the picture before: then its light is known, with every detail and all its bounces.
  let c = frame.gClipWas * vec4f(at, 1.0);
  if (c.w > 0.2 && !hit.moved) {
    let q = c.xy / c.w;
    if (all(abs(q) < vec2f(0.995))) {
      let was = textureLoad(litWas, vec2i((q * vec2f(0.5, -0.5) + 0.5) * frame.gSize.xy), 0);
      if (abs(was.a - c.w) < 0.05 + 0.01 * c.w) { return was.rgb; }
    }
  }
  let up = dot(hit.normal, sunWay());
  var light = skyAround(hit.normal) * 0.55; // it stands among houses, too
  if (up > 0.0 && !traceAny(at + hit.normal * 0.03, sunWay(), FAR, chance())) { light += sunLight(at) * up / PI; }
  if (sunWay().y < 0.05) { // at night the lamps, one of them asked whether it is in sight
    let l = lampsAt(at, hit.normal, true);
    if (l.which > 0u && !lampHidden(at + hit.normal * 0.03, l.which)) { light += l.sum; }
  }
  // snow lies on what the rays see much as on what the eye sees (weather/snow.wgsl), and rime on what is green
  let green = smoothstep(0.012, 0.05, hit.colour.g - max(hit.colour.r, hit.colour.b * 1.15));
  let wet = hit.colour * (1.0 - 0.55 * sky_u.rain * smoothstep(0.8, 0.95, hit.normal.y)); // so much darker is wet ground drawn
  return mix(mix(wet, vec3f(0.3), 0.7 * green * sky_u.snow), vec3f(0.75), sky_u.snow * smoothstep(0.55, 0.85, hit.normal.y)) * light + hit.glow * GLOW * sky_u.lamp;
}
/** Is something between a place and a lamp (its number + 1)? A lamp is no point: soft shadows. Its own housing does not count. */
fn lampHidden(from_: vec3f, which: u32) -> bool {
  let to = lamps_list[which - 1u].at + (vec3f(chance(), chance(), chance()) - 0.5) * 0.3 - from_; let d = length(to);
  return traceAny(from_, to / d, max(0.0, d - 0.45), chance());
}
fn sunWay() -> vec3f { return sky_u.sunDir; }
/** Fog lies between a surface and what it sees, too. */
fn thick(from_: vec3f, way: vec3f, metres: f32, light: vec3f) -> vec3f {
  if (sky_u.fog <= 0.0) { return light; }
  let air = airBetween(from_, way, metres); return light * air.a + air.rgb;
}

struct Spot { at: vec3f, n: vec3f, flat_: vec3f, to: vec3f, start: vec3f, kind: vec4f, leaf: bool }
/** What is seen in a pixel, at this depth. */
fn spotOf(p: vec2i, d: f32) -> Spot {
  var o: Spot; let s = textureLoad(shape, p, 0);
  o.at = placeOf(middle(p), d); o.n = unfold(s.xy); o.flat_ = unfold(s.zw); o.kind = textureLoad(kind, p, 0); o.leaf = isLeaf(o.kind);
  let view = o.at - frame.cameraPosition; let metres = length(view); o.to = view / metres;
  o.start = o.at + o.flat_ * (0.012 + 0.0012 * metres); // off the surface: the further away, the coarser its place is known
  return o;
}

/** Where a ray from the picture of a tree begins: outside its own crown (a very large one's not quite), whose shade the picture has. Downwards from beside the crown, or it would begin below the ground; the few straight down begin inside. */
fn outOfCrown(at: vec3f, way: vec3f) -> vec3f { return at + vec3f(way.x, max(way.y, 0.0), way.z) * min(3.5 / max(length(way.xz), 0.01), 8.0); }
/** The sun. After it has set the same ray asks for the lamps. */
@compute @workgroup_size(8, 8) fn sun(@builtin(global_invocation_id) id: vec3u) {
  let p = vec2i(id.xy);
  if (any(p >= vec2i(frame.gSize.xy))) { return; }
  let d = textureLoad(depth, p, 0);
  if (d <= 0.0) { textureStore(sunny, p, vec4f(0.0)); return; }
  throwDice(p, 1u); let o = spotOf(p, d);
  var reach = 0.0;
  if (((dot(o.n, sunWay()) > 0.0 && dot(o.flat_, sunWay()) > 0.0) || o.leaf) && sunWay().y >= 0.0) {
    let r = sqrt(chance()) * SUN_WIDE; let a = 2.0 * PI * chance();
    let way = normalize(across(sunWay()) * vec3f(r * cos(a), r * sin(a), 1.0));
    var from_ = select(o.start, o.at + way * 0.03, o.leaf); if (isTreePicture(o.kind)) { from_ = outOfCrown(o.at, way); }
    reach = select(1.0, 0.0, traceAny(from_, way, FAR, chance()));
  } else if (sunWay().y < 0.0) {
    let l = lampsAt(o.at, o.n, true);
    reach = 1.0; if (l.which > 0u) { reach = select(1.0, 0.0, lampHidden(o.start, l.which)); }
  }
  textureStore(sunny, p, vec4f(reach, 0.0, 0.0, 0.0));
}

/** All round. Dispatched over half the width: each row takes every second pixel, the next picture the others (common.wgsl, hasRay). */
@compute @workgroup_size(8, 8) fn allRound(@builtin(global_invocation_id) id: vec3u) {
  var p = vec2i(2 * i32(id.x), i32(id.y)); if (!hasRay(p)) { p.x += 1; }
  if (any(p >= vec2i(frame.gSize.xy))) { return; }
  let d = textureLoad(depth, p, 0);
  if (d <= 0.0) { textureStore(around, p, vec4f(0.0)); return; }
  throwDice(p, 2u); let o = spotOf(p, d);
  var way = round(o.n);
  if (dot(way, o.flat_) <= 0.0 && !o.leaf) { way = reflect(way, o.flat_); }
  var start = o.start; if (isTreePicture(o.kind)) { start = outOfCrown(o.at, way); }
  let hit = traceNearest(start, way, FAR, chance());
  var light: vec3f; var far = FAR;
  if (hit.t < 0.0) { light = skyLight(way); } else { light = thick(start, way, hit.t, hitLight(start, way, hit)); far = hit.t; }
  light = min(light, vec3f(40.0 * max(bright(skyAround(vec3f(0.0, 1.0, 0.0))), 1e-6))); // one bright spark would stay for many pictures
  textureStore(around, p, vec4f(light, far));
}

@compute @workgroup_size(8, 8) fn mirrors(@builtin(global_invocation_id) id: vec3u) {
  let p = vec2i(id.xy);
  if (any(p >= vec2i(frame.gSize.xy))) { return; }
  let d = textureLoad(depth, p, 0); let k = textureLoad(kind, p, 0); let rough = k.a;
  if (d <= 0.0 || !((k.b > 0.02 && !isLeaf(k)) || rough < 0.45)) { textureStore(mirrored, p, vec4f(0.0)); return; }
  throwDice(p, 3u); let o = spotOf(p, d);
  var m = o.n;
  if (rough > 0.035) { // microfacets (GGX): the rougher, the more they lie askew
    let a2 = pow(rough, 4.0); let u = chance() * 0.95; // (without the widest few, which would only be sparks)
    let a = 2.0 * PI * chance();
    let c = sqrt((1.0 - u) / (1.0 + (a2 - 1.0) * u)); let r = sqrt(max(0.0, 1.0 - c * c));
    m = normalize(across(o.n) * vec3f(r * cos(a), r * sin(a), c));
  }
  var way = reflect(o.to, m);
  let under = dot(way, o.flat_); if (under < 0.01) { way = normalize(way + o.flat_ * (0.02 - under)); }
  let seen = traceNearest(o.start, way, 2.0 * FAR, chance());
  var image: vec4f;
  if (seen.t < 0.0) { image = vec4f(skyLight(way), 2.0 * FAR); } else { image = vec4f(thick(o.start, way, seen.t, hitLight(o.start, way, seen)), seen.t); }
  textureStore(mirrored, p, image);
}
