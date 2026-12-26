// The rays of one picture: from each pixel one to the sun, one for the light that comes from all round, and one into the mirror where the surface is one.
@group(1) @binding(0) var colour: texture_2d<f32>;
@group(1) @binding(1) var shape: texture_2d<f32>;
@group(1) @binding(2) var kind: texture_2d<f32>;
@group(1) @binding(3) var depth: texture_depth_2d;
@group(1) @binding(4) var litWas: texture_2d<f32>;                                  // the finished light of the picture before; a: metres ahead
@group(1) @binding(5) var around: texture_storage_2d<rgba16float, write>;           // light from all round, before the surface's colour; a: metres to what it came from
@group(1) @binding(6) var sunny: texture_storage_2d<rgba16float, write>;            // r: does the sun reach it, g: metres to what is in the way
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
  // snow lies on what the rays see as on what the eye sees (weather/snow.wgsl)
  return mix(hit.colour, vec3f(0.75), sky_u.snow * smoothstep(0.55, 0.85, hit.normal.y)) * light + hit.glow * GLOW;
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

@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let p = vec2i(id.xy);
  if (any(p >= vec2i(frame.gSize.xy))) { return; }
  let d = textureLoad(depth, p, 0);
  if (d <= 0.0) { textureStore(around, p, vec4f(0.0)); textureStore(sunny, p, vec4f(0.0)); textureStore(mirrored, p, vec4f(0.0)); return; }
  throwDice(p, 1u);
  let at = placeOf(middle(p), d); let s = textureLoad(shape, p, 0); var k = textureLoad(kind, p, 0);
  let leaf = isLeaf(k); if (leaf) { k.b = 0.0; }
  let n = unfold(s.xy); let flat_ = unfold(s.zw);
  let view = at - frame.cameraPosition; let metres = length(view); let to = view / metres;
  let start = at + flat_ * (0.012 + 0.0012 * metres); // off the surface: the further away, the coarser its place is known

  // The sun. After it has set the same ray asks for the lamps.
  var reach = 0.0; var gap = 0.0;
  if (((dot(n, sunWay()) > 0.0 && dot(flat_, sunWay()) > 0.0) || leaf) && sunWay().y >= 0.0) {
    let r = sqrt(chance()) * SUN_WIDE; let a = 2.0 * PI * chance();
    let way = normalize(across(sunWay()) * vec3f(r * cos(a), r * sin(a), 1.0));
    let from_ = select(start, at + way * 0.03, leaf);
    reach = select(1.0, 0.0, traceAny(from_, way, FAR, chance()));
  } else if (sunWay().y < 0.0) {
    let l = lampsAt(at, n, true);
    reach = 1.0; if (l.which > 0u) { reach = select(1.0, 0.0, lampHidden(start, l.which)); }
  }
  textureStore(sunny, p, vec4f(reach, gap, 0.0, 0.0));

  // All round
  var way = round(n);
  if (dot(way, flat_) <= 0.0 && !leaf) { way = reflect(way, flat_); }
  let hit = traceNearest(start, way, FAR, chance());
  var light: vec3f; var far = FAR;
  if (hit.t < 0.0) { light = skyLight(way); } else { light = thick(start, way, hit.t, hitLight(start, way, hit)); far = hit.t; }
  light = min(light, vec3f(40.0 * max(bright(skyAround(vec3f(0.0, 1.0, 0.0))), 1e-6))); // one bright spark would stay for many pictures
  textureStore(around, p, vec4f(light, far));

  // The mirror
  var image = vec4f(0.0);
  let rough = k.a;
  if (k.b > 0.02 || rough < 0.45) {
    var m = n;
    if (rough > 0.035) { // microfacets (GGX): the rougher, the more they lie askew
      let a2 = pow(rough, 4.0); let u = chance() * 0.95; // (without the widest few, which would only be sparks)
      let a = 2.0 * PI * chance();
      let c = sqrt((1.0 - u) / (1.0 + (a2 - 1.0) * u)); let r = sqrt(max(0.0, 1.0 - c * c));
      m = normalize(across(n) * vec3f(r * cos(a), r * sin(a), c));
    }
    var way2 = reflect(to, m);
    let under = dot(way2, flat_); if (under < 0.01) { way2 = normalize(way2 + flat_ * (0.02 - under)); }
    let seen = traceNearest(start, way2, 2.0 * FAR, chance());
    if (seen.t < 0.0) { image = vec4f(skyLight(way2), 2.0 * FAR); } else { image = vec4f(thick(start, way2, seen.t, hitLight(start, way2, seen)), seen.t); }
  }
  textureStore(mirrored, p, image);
}
