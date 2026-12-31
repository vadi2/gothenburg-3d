// The sky as the other programs see it: createSky(...).wgsl({ group }) gives this text with shared.wgsl before it.
// All light is linear Rec. 709 radiance in the unit of shared.wgsl.
@group(GROUP) @binding(0) var<uniform> sky_u: SkyNumbers;
@group(GROUP) @binding(1) var sky_sampler: sampler;
@group(GROUP) @binding(2) var sky_viewMap: texture_2d<f32>;  // clear sky, radiance / unit
@group(GROUP) @binding(3) var sky_domeMap: texture_2d<f32>;  // clouds: rgb their light / unit, a what they let through
@group(GROUP) @binding(4) var sky_transMap: texture_2d<f32>;

/** The clear sky (and the ground seen from the eye's height), without sun disc and clouds. */
fn sky_clear(dir: vec3f) -> vec3f {
  return textureSampleLevel(sky_viewMap, sky_sampler, sky_viewUv(dir, sky_u.sunDir, sky_u.viewR), 0.0).rgb * sky_u.unit;
}

/** What the city's lights put into the sky at night. */
fn sky_nightSky(dir: vec3f) -> vec3f {
  let y = max(dir.y, 0.0);
  return mix(sky_u.nightZenith, sky_u.nightGlow, exp(-5.0 * y)) + sky_u.nightGlow * 0.35 * exp(-18.0 * y);
}

/** A sky with no cloud in it: the air and the night's glow; in rain, the rim of the closed lid (as clouds.wgsl has it). */
fn sky_open(dir: vec3f) -> vec3f {
  let up = vec3f(dir.x, max(dir.y, 0.0), dir.z);
  var L = sky_clear(up) + sky_nightSky(up);
  if (sky_u.rain > 0.0) {
    let c = max(0.0, dot(dir, sky_u.sunDir));
    L = mix(L, (sky_u.overcast * 0.62 + sky_u.nightGlow * 0.9) * (1.0 + 0.18 * c * c) + sky_u.overcast * sky_BACK * sky_u.snow, sky_u.rain);
  }
  return L;
}

/** Fog over what the sky would show in that direction: thickest at the horizon. */
fn sky_fogged(L: vec3f, dir: vec3f) -> vec3f {
  if (sky_u.fog <= 0.0) { return L; }
  // Fog lies low: an eye above it sees it at the horizon and below, and the sky and its clouds over it.
  let above = exp(-max(sky_u.camera.y - 20.0, 0.0) / sky_u.hazeHeight * smoothstep(0.0, 0.25, dir.y));
  return mix(L, sky_murk(dir), sky_u.fog * (1.0 - 0.25 * smoothstep(0.05, 0.8, dir.y)) * above);
}

/** The colour of fog: the light of the overcast, warmer towards the sun. */
fn sky_murk(dir: vec3f) -> vec3f {
  let c = max(0.0, dot(dir, sky_u.sunDir));
  return sky_u.overcast * (0.85 + sky_BACK * sky_u.snow) + sky_u.sunColour * (0.02 + 0.06 * pow(c, 8.0)) * sky_u.fog + sky_u.nightGlow * 0.8;
}

/** What falls on flat open ground, roughly. */
fn sky_groundLit() -> vec3f { return sky_u.sunColour * max(sky_u.sunDir.y, 0.0) * (1.0 - 0.3 * sky_u.shade) + sky_u.overcast * (2.4 + sky_PI * sky_BACK * sky_u.snow) + sky_u.nightGlow * 3.0; }

/** Radiance of the sky in a direction, without the sun's disc, clouds included. Below the horizon: the ground far off. One or two reads. */
fn skyLight(direction: vec3f) -> vec3f {
  let dir = normalize(direction);
  if (dir.y <= -0.01) { return sky_behind(dir, vec4f(0.0, 0.0, 0.0, 1.0)); }
  return sky_behind(dir, textureSampleLevel(sky_domeMap, sky_sampler, sky_domeUv(vec3f(dir.x, max(dir.y, 0.005), dir.z)), 0.0));
}

/** The clouds there as the eye sees them: a dot of the dome covers several of the screen, and plain interpolation shows them as saw teeth. Cubic (B-spline), in four reads. */
fn sky_cloudSeen(dir: vec3f) -> vec4f {
  let at = sky_domeUv(dir) * sky_DOME - 0.5; let i = floor(at); let f = at - i; let g = 1.0 - f;
  let w0 = g * g * g / 6.0; let w1 = 2.0 / 3.0 - 0.5 * f * f * (2.0 - f); let w3 = f * f * f / 6.0; let w2 = 1.0 - w0 - w1 - w3;
  let low = w0 + w1; let high = w2 + w3;
  let a = (i - 0.5 + w1 / low) / sky_DOME; let b = (i + 1.5 + w3 / high) / sky_DOME;
  return low.y * (low.x * textureSampleLevel(sky_domeMap, sky_sampler, a, 0.0) + high.x * textureSampleLevel(sky_domeMap, sky_sampler, vec2f(b.x, a.y), 0.0))
    + high.y * (low.x * textureSampleLevel(sky_domeMap, sky_sampler, vec2f(a.x, b.y), 0.0) + high.x * textureSampleLevel(sky_domeMap, sky_sampler, b, 0.0));
}

/** The sky in that direction behind these clouds, in fog, and below the horizon the ground. */
fn sky_behind(dir: vec3f, cloud: vec4f) -> vec3f {
  var L = sky_open(dir) * cloud.a + cloud.rgb * sky_u.unit;
  L = sky_fogged(L, dir);
  if (dir.y < 0.0) {
    // Ground with what falls on it: a fifth of the light, grey-brown; near the horizon the haze takes over.
    let ground = sky_groundLit() * mix(vec3f(0.14, 0.125, 0.11), vec3f(0.55, 0.57, 0.6), sky_u.snow) / sky_PI;
    L = mix(L, ground, smoothstep(0.0, 0.12, -dir.y));
  }
  return L;
}

/** How much gets through the air from the eye's height to outside, in a direction above the horizon. */
fn sky_through(mu: f32) -> vec3f {
  return textureSampleLevel(sky_transMap, sky_sampler, sky_transUv(sky_u.viewR, mu), 0.0).rgb;
}

fn sky_hash(p: vec3f) -> f32 {
  var q = fract(p * 0.3183099 + vec3f(0.1, 0.2, 0.3));
  q *= 17.0;
  return fract(q.x * q.y * q.z * (q.x + q.y + q.z));
}

/** A few stars: a city's sky shows only the bright ones. */
fn sky_stars(dir: vec3f) -> vec3f {
  let p = dir * 190.0;
  let cell = floor(p);
  let h = sky_hash(cell);
  if (h < 0.985) { return vec3f(0.0); }
  let off = vec3f(sky_hash(cell + 7.0), sky_hash(cell + 13.0), sky_hash(cell + 29.0)) - 0.5;
  let d = length(p - cell - 0.5 - off * 0.5);
  let b = fract(h * 791.0);
  let tint = mix(vec3f(1.0, 0.85, 0.7), vec3f(0.75, 0.85, 1.0), fract(h * 373.0));
  return tint * (b * b * b * 4.0e-4) * smoothstep(0.32, 0.05, d) * smoothstep(0.03, 0.3, dir.y);
}

/** What the eye sees there: the sky with the sun's disc, the moon and the stars. */
fn skySeen(direction: vec3f) -> vec3f {
  let dir = normalize(direction);
  if (dir.y <= 0.0) { // the land beyond the map, woods and fields, through all the air down to it
    let metres = min(max(sky_u.camera.y, 2.0) / max(-dir.y, 1e-4), 8.0e4); let air = airBetween(sky_u.camera, dir, metres);
    return sky_groundLit() * mix(vec3f(0.045, 0.055, 0.04), vec3f(0.3, 0.32, 0.35), sky_u.snow) / sky_PI * air.a + air.rgb;
  }
  let cloud = sky_cloudSeen(vec3f(dir.x, max(dir.y, 0.005), dir.z));
  var L = sky_behind(dir, cloud);
  var open = cloud.a * (1.0 - sky_u.fog);
  open *= smoothstep(0.0, 0.004, dir.y);
  // The sun: 0.53 degrees across, darker towards its rim. (Clamped to what a 16-bit float holds; bloom makes the glare.)
  let toSun = length(dir - sky_u.sunDir) / 0.00465;
  if (toSun < 1.3) {
    let mu = sqrt(max(0.0, 1.0 - min(toSun * toSun, 1.0)));
    let disc = sky_u.solar * sky_through(dir.y) / 6.8e-5 * (1.0 - 0.6 * (1.0 - mu)) / 0.8;
    // It goes in when the street does: by the game's cloud shade where the eye is.
    let shaded = sky_u.shade * smoothstep(0.2, 0.55, sky_cloudPattern(sky_u.camera.xz - sky_u.drift));
    L += min(disc, vec3f(3.0e4)) * smoothstep(1.15, 0.85, toSun) * open * (1.0 - shaded);
  }
  // The bright ring close round it, which the small table of the sky is too coarse for.
  let c = max(0.0, dot(dir, sky_u.sunDir));
  if (c > 0.9 && sky_u.sunDir.y > -0.01) { L += sky_u.sunColour * (0.5 * pow(c, 2500.0) + 0.05 * pow(c, 160.0)) * open * (1.0 - sky_u.rain); }
  if (sky_u.night > 0.0) {
    // The moon, full as the game has it, a little larger than life as a lens draws it.
    let off = dir - sky_u.moonDir;
    let toMoon = length(off) / 0.0058;
    if (toMoon < 1.2) {
      let seas = sky_hash(floor(off * 700.0 + 5.0)) * 0.12 + 0.3 * smoothstep(0.2, 0.9, sin(off.x * 900.0 + 1.7) * sin(off.y * 750.0 + off.z * 500.0));
      L += vec3f(0.030, 0.029, 0.027) * (1.0 - seas) * smoothstep(1.1, 0.9, toMoon) * open * sky_u.night;
    }
    L += vec3f(3.0e-5, 3.0e-5, 3.2e-5) * exp(-toMoon * 0.25) * sky_u.night * (1.0 - sky_u.fog);
    L += sky_stars(dir) * open * open * sky_u.night;
  }
  return L;
}

/** Irradiance of the sun at a point, on a surface that faces it; the clouds' shade included. Multiply by max(0, dot(normal, sunDir)) and albedo / pi. */
fn sunLight(position: vec3f) -> vec3f {
  let s = sky_cloudPattern(position.xz - sky_u.drift);
  var E = sky_u.sunColour * (1.0 - sky_u.shade * smoothstep(0.2, 0.55, s));
  if (sky_u.fog > 0.0) { // above the fog the sun is stronger
    let tau = sky_u.hazeBeta * sky_u.hazeHeight * (1.0 - exp(-max(position.y, 0.0) / sky_u.hazeHeight)) / max(sky_u.sunDir.y, 0.1);
    E *= exp(tau);
  }
  return E;
}

/** The air and haze from `position` for `distance` metres: rgb the light they add, a how much of what lies behind comes through. */
fn airBetween(position: vec3f, direction: vec3f, distance: f32) -> vec4f {
  let dir = normalize(direction);
  // The haze thins with height: integrate exp(-y / H) along the way.
  let k = dir.y * distance / sky_u.hazeHeight;
  var mean = 1.0;
  if (abs(k) > 1e-4) { mean = (1.0 - exp(-clamp(k, -8.0, 60.0))) / clamp(k, -8.0, 60.0); }
  let low = exp(-max(position.y, -20.0) / sky_u.hazeHeight);
  let haze = sky_u.hazeBeta * low * mean * distance;
  let gas = vec3f(5.8e-6, 13.6e-6, 33.1e-6) * distance; // the air itself: distant things turn blue
  var through_ = exp(-(gas + haze));
  if (sky_u.end > 0.0) { through_ *= 1.0 - smoothstep(0.65 * sky_u.end, sky_u.end, distance); }
  // What the air adds is what the sky shows just over the horizon that way: far things melt into it. The further off, the nearer to the horizon itself, or the land would end in a pale line at dawn.
  let level = normalize(vec3f(dir.x, max(dir.y, 0.035 * (1.0 - smoothstep(1.0e3, 1.2e4, distance))), dir.z));
  // Without the clouds there, or their edges would stripe the ground. Close by the houses keep a low sun off the haze: it has the light of all the sky, not the glow round the sun.
  let L = sky_fogged(mix(min(sky_open(level), skyAround(level)), sky_open(level), max(sky_u.rain, smoothstep(200.0, 2000.0, distance))), level);
  return vec4f(L * (1.0 - through_), dot(through_, vec3f(0.2126, 0.7152, 0.0722)));
}

/** The sky's light (ground included) on a surface that faces `normal`, as irradiance / pi: times albedo is radiance. No clouds' shade, no sun. */
fn skyAround(normal: vec3f) -> vec3f {
  let n = normalize(normal);
  let c = &sky_u.sh;
  let L = (*c)[0].rgb * 0.282095
    + ((*c)[1].rgb * n.y + (*c)[2].rgb * n.z + (*c)[3].rgb * n.x) * 0.488603
    + ((*c)[4].rgb * n.x * n.y + (*c)[5].rgb * n.y * n.z + (*c)[7].rgb * n.x * n.z) * 1.092548
    + (*c)[6].rgb * 0.315392 * (3.0 * n.z * n.z - 1.0)
    + (*c)[8].rgb * 0.546274 * (n.x * n.x - n.y * n.y);
  return max(L, vec3f(0.0));
}
