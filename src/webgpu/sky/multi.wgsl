// Light that was scattered twice and more, per unit of sunlight, by height and the sun's height (Hillaire, section 5.5).
@group(0) @binding(2) var transMap: texture_2d<f32>;
@group(0) @binding(3) var outMulti: texture_storage_2d<rgba16float, write>;

@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let uv = vec2f(id.xy) / 31.0;
  let muS = uv.x * 2.0 - 1.0;
  let r = sky_RG + 0.01 + uv.y * (sky_RT - sky_RG - 0.02);
  let sun = vec3f(sqrt(max(0.0, 1.0 - muS * muS)), muS, 0.0);
  var second = vec3f(0.0);
  var back = vec3f(0.0);
  for (var j = 0; j < 64; j++) {
    let cosT = 1.0 - 2.0 * (f32(j / 8) + 0.5) / 8.0;
    let phi = 2.0 * sky_PI * (f32(j % 8) + 0.5) / 8.0;
    let sinT = sqrt(1.0 - cosT * cosT);
    let dir = vec3f(sinT * cos(phi), cosT, sinT * sin(phi));
    let ground = toSphere(r, dir.y, sky_RG, false);
    let hit = ground > 0.0;
    let len = select(toSphere(r, dir.y, sky_RT, true), ground, hit);
    var T = vec3f(1.0);
    let dt = len / 20.0;
    for (var i = 0; i < 20; i++) {
      let p = vec3f(0.0, r, 0.0) + dir * ((f32(i) + 0.5) * dt);
      let pr = length(p);
      let air = airAt(pr);
      let step = exp(-air.gone * dt);
      let mu = dot(p, sun) / pr;
      var lit = vec3f(0.0);
      if (toSphere(pr, mu, sky_RG, false) <= 0.0) { lit = textureSampleLevel(transMap, sky_sampler, sky_transUv(pr, mu), 0.0).rgb; }
      let scat = air.scatterR + vec3f(air.scatterM);
      let inv = (vec3f(1.0) - step) / max(air.gone, vec3f(1e-7));
      second += T * lit * scat * inv / (4.0 * sky_PI);
      back += T * scat * inv;
      T *= step;
    }
    if (hit) {
      let p = vec3f(0.0, r, 0.0) + dir * len;
      let mu = dot(normalize(p), sun);
      if (mu > 0.0) { second += T * textureSampleLevel(transMap, sky_sampler, sky_transUv(sky_RG, mu), 0.0).rgb * mu * ALBEDO / sky_PI; }
    }
  }
  second /= 64.0; back /= 64.0;
  textureStore(outMulti, id.xy, vec4f(second / (1.0 - back), 1.0));
}
