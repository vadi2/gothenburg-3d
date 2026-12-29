// Shares what is seen in rough mirrors between neighbours, as widely as the roughness blurs it anyway: a clear mirror stays as it is.
@group(1) @binding(0) var surface: texture_2d<f32>;  // xy: normal, z: metres ahead
@group(1) @binding(1) var kind: texture_2d<f32>;
@group(1) @binding(2) var mirrored: texture_2d<f32>; // rgb, a: metres to it, 0: no mirror
@group(1) @binding(3) var out_: texture_storage_2d<rgba16float, write>;
struct Round { step: i32, first: u32, noise: f32 }
@group(2) @binding(0) var<uniform> round_: Round;

@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let p = vec2i(id.xy); let size = vec2i(frame.gSize.xy);
  if (any(p >= size)) { return; }
  let mine = textureLoad(mirrored, p, 0); let rough = textureLoad(kind, p, 0).a; let s = textureLoad(surface, p, 0);
  let wide = rough * rough * mine.a / (mine.a + s.z) * frame.gSize.y * 0.6; // pixels over which the mirror picture is blurred
  if (mine.a <= 0.0 || wide < 0.7 * f32(round_.step)) { textureStore(out_, p, mine); return; }
  let n = unfold(s.xy); var sum = mine; var weight = 1.0;
  for (var j = -1; j <= 1; j++) { for (var i = -1; i <= 1; i++) {
    let o = vec2i(i, j) * round_.step; let q = p + o;
    if ((i == 0 && j == 0) || any(q < vec2i(0)) || any(q >= size)) { continue; }
    let theirs = textureLoad(mirrored, q, 0); let t = textureLoad(surface, q, 0);
    if (theirs.a <= 0.0) { continue; }
    let g = exp(-f32(o.x * o.x + o.y * o.y) / (2.0 * wide * wide)) * pow(max(0.0, dot(n, unfold(t.xy))), 48.0) * exp(-abs(t.z - s.z) / (0.03 * s.z + 0.05))
      * exp(-abs(textureLoad(kind, q, 0).a - rough) * 12.0);
    sum += theirs * g; weight += g;
  } }
  textureStore(out_, p, sum / weight);
}
