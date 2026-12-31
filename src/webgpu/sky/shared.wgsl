// What every program of the sky shares: its numbers, and how directions and heights lie in its tables.
// Light is linear Rec. 709 in our own unit: a white surface that faces a high clear sun has radiance about 1 (1 unit is about 30,000 cd/m2).
// The tables hold radiance / unit, where `unit` is about the brightness of the hour, so that a night sky of 0.00002 keeps its shades in 16-bit floats.
struct SkyNumbers {
  sunDir: vec3f, night: f32,          // to the sun, city axes (y up); 0 day .. 1 dark
  moonDir: vec3f, rain: f32,          // 0 .. 1
  camera: vec3f, seconds: f32,
  sunColour: vec3f, fog: f32,         // irradiance of the sun on the ground, facing it, without the clouds' shade
  cloudSun: vec3f, unit: f32,         // the same up where the clouds are
  nightZenith: vec3f, shade: f32,     // the clear night sky overhead; how much a cloud takes of the sun
  nightGlow: vec3f, viewR: f32,       // the city's light in the low sky; distance of the eye from the middle of the earth, km
  overcast: vec3f, haze: f32,         // radiance overhead under a closed lid; how much haze the air has (1: a clear day)
  drift: vec2f, hazeBeta: f32, hazeHeight: f32, // how far the wind has carried the clouds, m; the haze near the ground: 1/m, m
  end: f32, frame: f32, cover: f32, snow: f32,  // where the drawn world ends, m (0: nowhere); how white the ground is
  solar: vec3f, lit: f32,             // irradiance of the sun above the air; how many times stronger than at night the lamps and lit windows are, so that dusk does not drown them
  lamp: vec3f, spare: f32,            // the same as a colour: it takes back the white balance of the dusk, so that a lamp is as warm then as at night
  sh: array<vec4f, 9>,                // the sky's light as spherical harmonics, irradiance / pi
}

const sky_PI = 3.14159265359;
const sky_BACK = 0.4; // white ground and closed clouds throw the light to and fro: so much of `overcast` comes down on top of it, the same from everywhere
const sky_DOME = 1024.0; // texels across the dome of clouds
const sky_RG = 6360.0; // km
const sky_RT = 6460.0;
const sky_VIEW_SIZE = vec2f(192.0, 108.0);
const sky_TRANS_SIZE = vec2f(256.0, 64.0);

fn sky_texel(uv: vec2f, size: vec2f) -> vec2f { return (uv * (size - 1.0) + 0.5) / size; }

/** Table of how much light gets from the top of the air to a point at distance r from the earth's middle, going up at cosine mu. */
fn sky_transUv(r: f32, mu: f32) -> vec2f {
  let H = sqrt(sky_RT * sky_RT - sky_RG * sky_RG);
  let rho = sqrt(max(0.0, r * r - sky_RG * sky_RG));
  let d = max(0.0, -r * mu + sqrt(max(0.0, r * r * (mu * mu - 1.0) + sky_RT * sky_RT)));
  let lo = sky_RT - r; let hi = rho + H;
  return sky_texel(vec2f(clamp((d - lo) / (hi - lo), 0.0, 1.0), rho / H), sky_TRANS_SIZE);
}

/** The sky view table: x by the angle to the sun round the horizon (finer near the sun), y by height, finest at the horizon. */
fn sky_viewUv(dir: vec3f, sunDir: vec3f, r: f32) -> vec2f {
  let beta = acos(clamp(sqrt(max(0.0, r * r - sky_RG * sky_RG)) / r, -1.0, 1.0)); // how far the horizon dips
  let horizon = sky_PI - beta;
  let angle = acos(clamp(dir.y, -1.0, 1.0));
  var v: f32;
  if (angle < horizon) { v = 0.5 * (1.0 - sqrt(max(0.0, 1.0 - angle / horizon))); }
  else { v = 0.5 + 0.5 * sqrt(clamp((angle - horizon) / beta, 0.0, 1.0)); }
  let a = dir.xz; let b = sunDir.xz;
  let c = dot(a, b) / max(1e-5, sqrt(dot(a, a) * dot(b, b)));
  return sky_texel(vec2f(sqrt(clamp(0.5 - 0.5 * c, 0.0, 1.0)), v), sky_VIEW_SIZE);
}

/** The dome of clouds: a fish eye, the zenith in the middle, the horizon on the circle. */
fn sky_domeUv(dir: vec3f) -> vec2f {
  let flat_ = max(1e-5, length(dir.xz));
  let r = acos(clamp(dir.y, -1.0, 1.0)) / (0.5 * sky_PI);
  return 0.5 + 0.5 * min(r, 1.0) * dir.xz / flat_;
}

/** The pattern of the game's own cloud shade (sky-cloud-shade.js), so both renderers shade the same streets. at: city x, z. */
fn sky_cloudPattern(at: vec2f) -> f32 {
  var p = at * 0.0082; let q = p;
  p += 1.1 * sin(p.yx * vec2f(0.57, 0.71) + vec2f(1.3, 4.1));
  p += 0.35 * sin(p.yx * vec2f(2.3, 2.9) + vec2f(0.4, 2.2));
  return sin(p.x) * sin(p.y * 0.83) + 0.3 * sin(q.x * 0.31 + 0.5) * sin(q.y * 0.37 + 1.0);
}
