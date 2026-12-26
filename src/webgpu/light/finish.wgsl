// Light times surface: what the eye gets from each pixel, with the air in between. Where there is no surface: the sky.
@group(1) @binding(0) var colour: texture_2d<f32>;
@group(1) @binding(1) var shape: texture_2d<f32>;
@group(1) @binding(2) var kind: texture_2d<f32>;
@group(1) @binding(3) var glow: texture_2d<f32>;
@group(1) @binding(4) var depth: texture_depth_2d;
@group(1) @binding(5) var smoothed: texture_2d<f32>;  // rgb: light from all round, a: sun
@group(1) @binding(6) var mirrored: texture_2d<f32>;
@group(1) @binding(7) var lit: texture_storage_2d<rgba16float, write>;      // to the eye
@group(1) @binding(8) var litNow: texture_storage_2d<rgba16float, write>;   // as it leaves the surface, without the air; a: metres ahead: for the rays of the next picture
override GLOW: f32 = 0.004;

/** How much a surface mirrors, all directions taken together (Karis 2014, after Lazarov). */
fn mirrors(f0: vec3f, rough: f32, c: f32) -> vec3f {
  let r = rough * vec4f(-1.0, -0.0275, -0.572, 0.022) + vec4f(1.0, 0.0425, 1.04, -0.04);
  let a = min(r.x * r.x, exp2(-9.28 * c)) * r.x + r.y; let ab = vec2f(-1.04, 1.04) * a + r.zw;
  return f0 * ab.x + ab.y;
}
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let p = vec2i(id.xy);
  if (any(p >= vec2i(frame.gSize.xy))) { return; }
  let d = textureLoad(depth, p, 0); let uv = middle(p);
  if (d <= 0.0) { let c = skySeen(wayThrough(uv)); textureStore(lit, p, vec4f(c, 1.0)); textureStore(litNow, p, vec4f(c, 0.0)); return; }
  let c = textureLoad(colour, p, 0).rgb; let k = textureLoad(kind, p, 0); let s = textureLoad(shape, p, 0); let l = textureLoad(smoothed, p, 0);
  let at = placeOf(uv, d); let n = unfold(s.xy); let view = at - frame.cameraPosition; let metres = length(view); let to = view / metres;
  let toSun = sky_u.sunDir; let up = max(0.0, dot(n, toSun)); let sun = select(vec3f(0.0), sunLight(at) * l.a * up, toSun.y >= 0.0); let lamps = lampsAt(at, n, false).sum * select(l.a, 0.6, toSun.y >= 0.0);
  let f0 = mix(vec3f(0.04), c, k.g); let facing = clamp(-dot(n, to), 0.02, 1.0);
  var out = c * (1.0 - k.g) * (l.rgb * k.r + sun / PI + lamps) + textureLoad(glow, p, 0).rgb * GLOW;
  let image = textureLoad(mirrored, p, 0);
  if (image.a > 0.0) {
    let pane = 0.04 + 0.96 * pow(1.0 - facing, 5.0);
    let share = select(mirrors(f0, k.a, facing), vec3f(k.b * pane), k.b > 0.02);
    out = out * (1.0 - share * select(0.0, 1.0, k.b > 0.02)) + image.rgb * share;
  }
  // The sun in what shines a little (GGX)
  if (k.a < 0.7 && up > 0.0) {
    let h = normalize(toSun - to); let nh = max(0.0, dot(n, h)); let a2 = max(pow(k.a, 4.0), 2e-4);
    let spread = a2 / (PI * pow(nh * nh * (a2 - 1.0) + 1.0, 2.0)); let f = f0 + (1.0 - f0) * pow(1.0 - max(0.0, dot(h, toSun)), 5.0);
    let b = (k.a + 1.0) * (k.a + 1.0) / 8.0;
    out += min(sun * f * spread * 0.25 / ((up * (1.0 - b) + b) * (facing * (1.0 - b) + b)), vec3f(60.0));
  }
  textureStore(litNow, p, vec4f(out, ahead(d)));
  let air = airBetween(frame.cameraPosition, to, metres);
  textureStore(lit, p, vec4f(out * air.a + air.rgb, 1.0));
}
