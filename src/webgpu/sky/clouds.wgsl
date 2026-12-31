// The clouds, marched into a small picture: each pass fills one texel of every 8 x 8 block of the dome.
// Broken cumulus, a veil of cirrus high up, and in rain a closed grey lid. (The clouds' shade on the ground is the game's own pattern, not
// these clouds': that pattern repeats, and overhead one would see its rows. Only the sun's disc goes with the shade, see public.wgsl.)
@group(0) @binding(0) var<uniform> sky_u: SkyNumbers;
@group(0) @binding(1) var sky_sampler: sampler;
@group(0) @binding(2) var viewMap: texture_2d<f32>;
@group(0) @binding(3) var noiseMap: texture_3d<f32>;
@group(0) @binding(4) var noiseSampler: sampler;
@group(0) @binding(5) var outFresh: texture_storage_2d<rgba16float, write>;
@group(1) @binding(0) var<uniform> pass_: vec4u; // x, y: which texel of the block

const BASE = 1400.0; // m
const TOP = 2500.0;
const EARTH = 6360000.0;

fn noise(p: vec3f) -> vec4f { return textureSampleLevel(noiseMap, noiseSampler, p, 0.0); }

/** How much of the sky the clouds take at this spot (0..1), seen from above. */
fn coverage(p: vec3f) -> f32 {
  let at = p.xz - sky_u.drift;
  let wide = noise(vec3f(at / 23000.0, 0.37).xzy);
  let mid = noise(vec3f(at.y / 6100.0 + 0.3, 0.81, -at.x / 6100.0));
  return smoothstep(0.47, 0.70, wide.a * 0.55 + mid.a * 0.45) * sky_u.cover;
}

fn density(p: vec3f, height: f32, fine: bool) -> f32 {
  let h = (height - BASE) / (TOP - BASE);
  if (h <= 0.0 || h >= 1.0) { return 0.0; }
  let cov = coverage(vec3f(p.x, height, p.z));
  if (cov <= 0.01) { return 0.0; }
  let at = vec3f(p.x - sky_u.drift.x, height + sky_u.seconds * 0.6, p.z - sky_u.drift.y);
  // They grow from a flat foot, which is their widest part, into heads: the shape changes slowly on the way up and needs ever more to be cloud.
  let s = noise(vec3f(at.x, at.y, at.z) / 5600.0); let lumps = noise(at / 1700.0 + 0.13);
  let grown = s.r - (1.0 - lumps.g) * 0.2 - h * (0.5 - 0.42 * cov) - h * h * h * 0.45 + 0.13;
  var d = clamp((grown - (1.0 - 0.62 * cov)) * 2.6, 0.0, 1.0) * smoothstep(0.0, 0.05, h);
  if (d > 0.0 && fine) { // heads like cauliflower, wisps at the foot
    let e = noise(at / 720.0 + 0.31); let small = noise(at / 250.0 + 0.77);
    let cells = e.g * 0.6 + small.g * 0.4;
    let worn = mix(cells, 1.0 - cells, clamp(h * 6.0, 0.0, 1.0));
    d = clamp((d - worn * 0.9 * (1.0 - d)) * 2.0, 0.0, 1.0);
  }
  return d * 0.04;
}

fn hg(c: f32, g: f32) -> f32 { return (1.0 - g * g) / (4.0 * sky_PI * pow(1.0 + g * g - 2.0 * g * c, 1.5)); }
fn phase(c: f32, k: f32) -> f32 { return mix(hg(c, 0.8 * k), hg(c, -0.25 * k), 0.4) + 0.12 * hg(c, 0.96 * k) * k * k; }

/** Distance from the eye to the shell at this height above ground, for a direction above the horizon. */
fn reach(y: f32, h: f32) -> f32 {
  let r = EARTH + max(sky_u.camera.y, 1.0);
  let k = (EARTH + h) - r;
  let b = r * y;
  return k * (2.0 * r + k) / (b + sqrt(b * b + k * (2.0 * r + k)));
}

fn skyAt(dir: vec3f) -> vec3f {
  return textureSampleLevel(viewMap, sky_sampler, sky_viewUv(dir, sky_u.sunDir, sky_u.viewR), 0.0).rgb * sky_u.unit;
}

fn cumulus(dir: vec3f, dither: f32) -> vec4f {
  let t0 = reach(dir.y, BASE);
  let t1 = min(reach(dir.y, TOP), t0 + 9000.0);
  if (t0 > 45000.0) { return vec4f(0.0, 0.0, 0.0, 1.0); }
  // Long steps until there is cloud, then short ones from a little before it: with long ones alone its edge was grain.
  let far = (t1 - t0) / 32.0; let near = min(far, max(far * 0.25, 30.0));
  let c = dot(dir, sky_u.sunDir);
  let sunE = sky_u.cloudSun;
  // Light from the sky above and from below (by day the lit town, at night its lamps).
  let above = skyAt(vec3f(0.0, 1.0, 0.0)) * 1.5 + skyAt(normalize(vec3f(-sky_u.sunDir.x, 0.25, -sky_u.sunDir.z))) * 0.5 + sky_u.nightZenith * 2.0;
  // Once the sun is down, the bright strip it leaves on the horizon is all that lights a cloud from the side: only the side that looks there, and little of it.
  let strip = skyAt(normalize(vec3f(sky_u.sunDir.x, 0.03, sky_u.sunDir.z)));
  let aside = normalize(vec3f(sky_u.sunDir.x, max(sky_u.sunDir.y, 0.02), sky_u.sunDir.z)); // to the sun, but never down: out through the flat foot of a cloud each step's height would show as grain
  let gone = 1.0 - smoothstep(-0.05, 0.03, sky_u.sunDir.y);
  let below = strip * mix(0.25, 0.03, gone) + skyAt(vec3f(0.0, 1.0, 0.0)) * 0.5
    + sunE * max(sky_u.sunDir.y, 0.0) * 0.03 + sky_u.nightGlow * 0.9;
  var L = vec3f(0.0); var T = 1.0; var first = -1.0;
  var next = t0 + dither * near; var empty = 9;
  for (var i = 0; i < 96 && next < t1; i++) {
    let t = next; let looking = empty > 4; let dt = near;
    let height = max(sky_u.camera.y, 1.0) + dir.y * t + (t * t * (1.0 - dir.y * dir.y)) / (2.0 * EARTH);
    let p = sky_u.camera + dir * t;
    let d = density(p, height, !looking);
    if (looking) {
      if (d > 0.0) { empty = 0; next = max(t - far + near, t0 + dither * near); } else { next = t + far; }
      continue;
    }
    next = t + near;
    if (d <= 0.0) { empty++; continue; }
    empty = 0;
    if (first < 0.0) { first = t; }
    // How much cloud lies between here and the sun.
    var depth = 0.0; var reach_ = 0.0; var len = 45.0;
    for (var j = 0; j < 5; j++) {
      let q = p + aside * (reach_ + len * 0.5);
      depth += density(q, height + aside.y * (reach_ + len * 0.5), j < 2) * len;
      reach_ += len; len *= 1.9;
    }
    // Scattered more than once: ever weaker, deeper reaching and more even (Wrenninge's octaves).
    var sunIn = vec3f(0.0); var a = 1.0; var b = 1.0; var k = 1.0;
    for (var o = 0; o < 3; o++) { sunIn += sunE * a * exp(-depth * b) * phase(c, k); a *= 0.55; b *= 0.3; k *= 0.55; }
    let h = clamp((height - BASE) / (TOP - BASE), 0.0, 1.0);
    let S = sunIn * 2.4 + strip * gone * (0.13 * exp(-depth * 0.25) + 0.05 * exp(-depth * 0.06)) + mix(below, above, h) * (0.45 + 0.45 * h);
    let step = exp(-d * dt);
    L += T * S * (1.0 - step);
    T *= step;
    if (T < 0.02) { T = 0.0; break; }
  }
  if (first < 0.0) { return vec4f(0.0, 0.0, 0.0, 1.0); }
  // Air between: far clouds fade into the sky behind them.
  let air = exp(-first * (2.6e-5 * sky_u.haze));
  return vec4f(L * air, 1.0 - (1.0 - T) * air);
}

/** Thin ice clouds, far above: streaks, drawn out by the high wind. */
fn cirrus(dir: vec3f) -> vec4f {
  let t = reach(dir.y, 8000.0);
  let p = (dir.xz * t + sky_u.camera.xz - sky_u.drift * 3.0);
  let q = vec2f(p.x * 0.82 + p.y * 0.57, p.y * 0.82 - p.x * 0.57);
  let warp = noise(vec3f(q / 26000.0, 0.71)).a - 0.5;
  let s = noise(vec3f(q.x / 41000.0, q.y / 13000.0 + warp * 0.25, 0.13)).a;
  let f = noise(vec3f(q.x / 12000.0, q.y / 4100.0 + warp * 0.6, 0.53));
  let where_ = smoothstep(0.42, 0.68, noise(vec3f(q / 90000.0, 0.91)).a);
  let cov = smoothstep(0.44, 0.74, s * 0.65 + f.a * 0.35) * (0.65 + 0.35 * f.g) * where_;
  let a = cov * 0.26 * exp(-t * 6.0e-6);
  let c = dot(dir, sky_u.sunDir);
  let lit = sky_u.cloudSun * (0.06 + 0.5 * phase(c, 0.8)) + skyAt(vec3f(0.0, 1.0, 0.0)) * 0.9 + sky_u.nightGlow * 1.2;
  return vec4f(lit * a, 1.0 - a);
}

/** The closed lid of a rainy day: brighter overhead than at the rim (the overcast sky of the CIE), with heavy patches drifting under it. */
fn lid(dir: vec3f) -> vec3f {
  let y = max(dir.y, 0.0);
  let p = (dir.xz / (y + 0.09) * 700.0 + sky_u.camera.xz - sky_u.drift);
  let a = noise(vec3f(p / 5200.0, 0.21)); let b = noise(vec3f(p / 1500.0 + 0.4, 0.62));
  let heavy = (a.a - 0.5) * 1.1 + (b.r - 0.5) * 0.45;
  let fade = smoothstep(0.0, 0.3, y);
  let c = max(0.0, dot(dir, sky_u.sunDir));
  let shape = (1.0 + 1.6 * y) / 2.6;
  let own = (sky_u.overcast * (shape * 1.3 + 0.12) + sky_u.nightGlow * 0.9) * (1.0 + heavy * (0.35 + 0.75 * fade)) * (1.0 + 0.18 * c * c);
  return own + sky_u.overcast * sky_BACK * sky_u.snow;
}

@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let px = id.xy * 8u + pass_.xy;
  let q = (vec2f(px) + 0.5) / sky_DOME * 2.0 - 1.0;
  let rr = length(q);
  let el = max(0.004, (1.0 - min(rr, 1.0)) * 0.5 * sky_PI);
  let flat_ = select(vec2f(1.0, 0.0), q / rr, rr > 1e-4);
  let dir = vec3f(flat_.x * cos(el), sin(el), flat_.y * cos(el));
  var out = vec4f(0.0, 0.0, 0.0, 1.0);
  if (rr < 1.03) {
    let n = fract(52.9829189 * fract(0.06711056 * f32(px.x) + 0.00583715 * f32(px.y)) + sky_u.frame * 0.618034);
    if (sky_u.rain < 1.0) {
      let low = cumulus(dir, n);
      let high = cirrus(dir);
      out = vec4f(low.rgb + high.rgb * low.a, low.a * high.a);
    }
    if (sky_u.rain > 0.0) { out = mix(out, vec4f(lid(dir), 0.0), sky_u.rain); }
  }
  textureStore(outFresh, id.xy, vec4f(out.rgb / sky_u.unit, out.a));
}
