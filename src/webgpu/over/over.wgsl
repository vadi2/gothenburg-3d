// What is seen through or against the finished light: one colour and how much it hides, blended over `lit`.
// Light is premultiplied: what it gives to the eye, and in `a` how much of what lies behind it takes away.
override GLOW: f32 = 0.0005;          // the light of a glow of 1.0 (sky.glowUnit)
override GAIN: f32 = 1.0;             // lamps drawn as halos and points are far brighter than a lit window
override GLASS: bool = false;         // mirrors the sky and the houses
override PANE: bool = false;          // glass whose colour is a reflection that was painted on it
override ADDITIVE: bool = false;      // light that is added
override PREMULTIPLIED: bool = false; // the colour has its alpha in it already
override FLEETING: bool = false;      // drops and splashes of rain: in the next picture they are elsewhere (film/taa.wgsl)

fn over_glow() -> vec3f { return GLOW * sky_u.lamp; }
struct OverOut { @location(0) light: vec4f, @location(1) way: vec4f }

fn over_unfold(f: vec2f) -> vec3f { // chunks.js: folded()
  let y = 1.0 - abs(f.x) - abs(f.y);
  var n = vec3f(f.x, y, f.y);
  if (y < 0.0) { n = vec3f((1.0 - abs(f.y)) * select(-1.0, 1.0, f.x >= 0.0), y, (1.0 - abs(f.x)) * select(-1.0, 1.0, f.y >= 0.0)); }
  return normalize(n);
}

/** Where in the city a fragment is, from its place on the (shaken) picture. */
fn over_place(pos: vec4f) -> vec3f {
  let uv = (pos.xy - vec2f(frame.gShake.x, -frame.gShake.y)) * frame.gSize.zw;
  let p = frame.gInverse * vec4f(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0, 1.0 - 2.0 * pos.z, 1.0);
  return p.xyz / p.w;
}

/** A number that changes from picture to picture: what a ray may or may not hit (leaves) is averaged over time. */
fn over_seed(pos: vec4f, salt: f32) -> f32 {
  return fract(sin(dot(pos.xy, vec2f(12.9898, 78.233)) + frame.gShake.z * 0.618 + salt) * 43758.5453);
}

/** Sunlight on a surface that faces `n` at `at`, times albedo is radiance. One ray. */
fn over_sun(at: vec3f, n: vec3f, away: vec3f, seed: f32) -> vec3f {
  let up = dot(n, sky_u.sunDir);
  if (up <= 0.0 || sky_u.sunDir.y < -0.02 || traceAny(at + away, sky_u.sunDir, 600.0, seed)) { return vec3f(0.0); }
  return sunLight(at) * (up / sky_PI);
}

/** What a pane mirrors. */
fn over_seen(from_: vec3f, way: vec3f, seed: f32) -> vec3f {
  let hit = traceNearest(from_, way, 300.0, seed);
  if (hit.t < 0.0) { return skyLight(way); }
  let at = from_ + way * hit.t;
  let lit_ = hit.colour * (skyAround(hit.normal) * 0.55 + over_sun(at, hit.normal, hit.normal * 0.03, seed)) + hit.glow * over_glow();
  let air = airBetween(from_, way, hit.t);
  return lit_ * air.a + air.rgb;
}

/** For the smoothing over time: how this place moves with the camera, marked (by the blend: w >= 2) where it is what is seen. */
fn over_way(at: vec3f, seen: bool) -> vec4f {
  if (FLEETING) { return vec4f(0.0, 0.0, 0.0, select(0.0, 64.0, seen)); }
  let now = frame.gClipNow * vec4f(at, 1.0); let was = frame.gClipWas * vec4f(at, 1.0);
  return vec4f((was.xy / was.w - now.xy / now.w) * vec2f(0.5, -0.5), obj.gMoves, select(0.0, 1.0, seen));
}

/** A translated material: it has written what it is (chunks.js), here it is lit. */
fn over_surface(colour: vec4f, shape: vec4f, kind: vec4f, glow: vec4f, pos: vec4f) -> OverOut {
  let at = over_place(pos); let view = at - frame.cameraPosition; let metres = length(view); let to = view / metres;
  var n = over_unfold(shape.xy);
  if (dot(n, to) > 0.0) { n = -n; } // both sides of a net or a pane are the same
  let away = -to * (0.02 + 0.0015 * metres);
  let c = colour.rgb; var a = clamp(colour.a, 0.0, 1.0); var out: vec3f;
  if (ADDITIVE) {
    out = (c + glow.rgb) * a * over_glow() * GAIN; a = 0.0;
  } else {
    var body = vec3f(0.0);
    if (dot(c, c) > 0.0) {
      body = c * (1.0 - kind.g) * (skyAround(n) * kind.r + over_sun(at, n, away, over_seed(pos, 0.0)));
      if (kind.g > 0.0) { body += c * kind.g * skyLight(reflect(to, n)); }
    }
    body += glow.rgb * over_glow() * GAIN;
    if (!GLASS && kind.b <= 0.02) {
      out = select(body * a, body, PREMULTIPLIED);
    } else {
      let facing = clamp(-dot(n, to), 0.0, 1.0);
      let steep = pow(1.0 - facing, 5.0); let one = 0.04 + 0.96 * steep;
      // What the material says it mirrors (kind.b: four times what comes back straight on, as in finish.wgsl), else two faces of a sheet of glass.
      let f = select(2.0 * one / (1.0 + one), kind.b * 0.25 + (1.0 - kind.b * 0.25) * steep, kind.b > 0.02);
      let solid = select(a, a * 0.3, PANE);
      out = body * solid + over_seen(at + n * (0.012 + 0.0012 * metres), reflect(to, n), over_seed(pos, 0.5)) * f;
      // At night a painted pane's colour is the light of the lamps inside (see-through-glass.js).
      if (PANE) { out += c * a * over_glow() * 1.2 * sky_u.night; }
      a = f + solid * (1.0 - f);
    }
  }
  let air = airBetween(frame.cameraPosition, to, metres);
  // Whose motion the smoothing over time follows here: this, if it is what one sees.
  let seen = select(a > 0.15, dot(out, vec3f(1.0)) > 3.0 * GLOW * sky_u.lit, ADDITIVE);
  return OverOut(vec4f(out * air.a + air.rgb * a, a), over_way(at, seen));
}

/** A ShaderMaterial of a feature: it has only the colour that three.js would have put on the screen. */
fn over_painted(colour: vec4f, pos: vec4f) -> OverOut {
  let at = over_place(pos); let view = at - frame.cameraPosition; let metres = length(view); let to = view / metres;
  var a = clamp(colour.a, 0.0, 1.0); var out: vec3f;
  if (ADDITIVE) {
    out = colour.rgb * select(a, 1.0, PREMULTIPLIED) * over_glow() * GAIN; a = 0.0;
  } else {
    // As if it were a surface that lies open to the sky, with half the sun; and it keeps a glimmer in the night.
    let light = skyAround(vec3f(0.0, 1.0, 0.0)) * 0.8 + sunLight(at) * (0.4 / sky_PI) + GLOW * GAIN * sky_u.night;
    out = pow(max(colour.rgb, vec3f(0.0)), vec3f(2.2)) * light * select(a, 1.0, PREMULTIPLIED);
  }
  let air = airBetween(frame.cameraPosition, to, metres);
  let seen = select(a > select(0.35, 0.02, FLEETING), dot(out, vec3f(1.0)) > 3.0 * GLOW * sky_u.lit, ADDITIVE);
  return OverOut(vec4f(out * air.a + air.rgb * a, a), over_way(at, seen));
}
