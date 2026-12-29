// The small picture of the whole sky as seen from the eye's height, radiance / unit (Hillaire, section 5.3).
@group(0) @binding(2) var transMap: texture_2d<f32>;
@group(0) @binding(3) var multiMap: texture_2d<f32>;
@group(0) @binding(4) var outView: texture_storage_2d<rgba16float, write>;

fn lightAt(pr: f32, mu: f32) -> vec3f {
  // The earth's shadow, soft over half a degree: the sun is a disc, not a point.
  let dip = -sqrt(max(0.0, 1.0 - (sky_RG / pr) * (sky_RG / pr)));
  let seen = smoothstep(-0.005, 0.005, mu - dip);
  return textureSampleLevel(transMap, sky_sampler, sky_transUv(pr, max(mu, dip + 1e-3)), 0.0).rgb * seen;
}

@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let uv = vec2f(id.xy) / (sky_VIEW_SIZE - 1.0);
  let r = sky_u.viewR;
  let beta = acos(clamp(sqrt(max(0.0, r * r - sky_RG * sky_RG)) / r, -1.0, 1.0));
  let horizon = sky_PI - beta;
  var angle: f32;
  if (uv.y < 0.5) { let c = 1.0 - uv.y * 2.0; angle = horizon * (1.0 - c * c); }
  else { let c = uv.y * 2.0 - 1.0; angle = horizon + beta * c * c; }
  let c = 1.0 - 2.0 * uv.x * uv.x; // cos of the angle to the sun round the horizon
  let dir = vec3f(sin(angle) * c, cos(angle), sin(angle) * sqrt(max(0.0, 1.0 - c * c)));
  let muS = sky_u.sunDir.y;
  let sun = vec3f(sqrt(max(0.0, 1.0 - muS * muS)), muS, 0.0);

  let ground = toSphere(r, dir.y, sky_RG, false);
  let hit = uv.y > 0.5;
  var len = toSphere(r, dir.y, sky_RT, true);
  if (hit) { len = select(max(0.0, -r * dir.y), ground, ground > 0.0); }
  let cosS = dot(dir, sun);
  let pr_ = phaseRayleigh(cosS); let pm_ = phaseMie(cosS, 0.76);
  var L = vec3f(0.0);
  var T = vec3f(1.0);
  var t0 = 0.0;
  for (var i = 0; i < 32; i++) {
    // Short steps close by, where the haze is.
    let s = f32(i + 1) / 32.0;
    let t1 = len * s * s;
    let dt = t1 - t0;
    let p = vec3f(0.0, r, 0.0) + dir * (t0 + 0.4 * dt);
    let pr = length(p);
    let air = airAt(pr);
    let mu = dot(p, sun) / pr;
    let lit = lightAt(pr, mu);
    let many = textureSampleLevel(multiMap, sky_sampler, sky_texel(vec2f(mu * 0.5 + 0.5, (pr - sky_RG) / (sky_RT - sky_RG)), vec2f(32.0)), 0.0).rgb;
    let S = lit * (air.scatterR * pr_ + vec3f(air.scatterM * pm_)) + many * (air.scatterR + vec3f(air.scatterM));
    let step = exp(-air.gone * dt);
    L += T * S * (vec3f(1.0) - step) / max(air.gone, vec3f(1e-7));
    T *= step;
    t0 = t1;
  }
  if (hit && ground > 0.0) {
    let mu = dot(normalize(vec3f(0.0, r, 0.0) + dir * len), sun);
    L += T * ALBEDO / sky_PI * lightAt(sky_RG, mu) * max(mu, 0.0);
  }
  // Half as much again: measured clear skies give the shade more light than this air alone does (about a sixth of the sun's).
  let out = L * 1.5 * sky_u.solar / sky_u.unit;
  textureStore(outView, id.xy, vec4f(out, 1.0));
}
