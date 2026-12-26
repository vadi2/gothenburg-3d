// The table of transmittance: from height r up at cosine mu to the top of the air.
@group(0) @binding(2) var outTrans: texture_storage_2d<rgba16float, write>;

@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let uv = vec2f(id.xy) / (sky_TRANS_SIZE - 1.0);
  let H = sqrt(sky_RT * sky_RT - sky_RG * sky_RG);
  let rho = H * uv.y;
  let r = sqrt(rho * rho + sky_RG * sky_RG);
  let lo = sky_RT - r; let hi = rho + H;
  let d = lo + uv.x * (hi - lo);
  let mu = select(clamp((H * H - rho * rho - d * d) / (2.0 * r * d), -1.0, 1.0), 1.0, d <= 0.0);
  var tau = vec3f(0.0);
  for (var i = 0; i < 40; i++) {
    let t = (f32(i) + 0.5) / 40.0 * d;
    tau += airAt(sqrt(t * t + 2.0 * r * mu * t + r * r)).gone * (d / 40.0);
  }
  textureStore(outTrans, id.xy, vec4f(exp(-tau), 1.0));
}
