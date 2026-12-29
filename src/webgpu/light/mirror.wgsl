// What is seen in mirrors, put together with the pictures before. A mirror picture does not move with the surface but with what is seen in it: look where that was,
// as far behind the surface as it is in front of it. The rougher the surface, the longer it is kept, since each ray then goes another way.
@group(1) @binding(0) var surface: texture_2d<f32>;    // xy: normal, z: metres ahead
@group(1) @binding(1) var surfaceWas: texture_2d<f32>;
@group(1) @binding(2) var kind: texture_2d<f32>;
@group(1) @binding(3) var way: texture_2d<f32>;
@group(1) @binding(4) var depth: texture_depth_2d;
@group(1) @binding(5) var mirrored: texture_2d<f32>;   // rgb, a: metres to it, 0: no mirror
@group(1) @binding(6) var mirroredWas: texture_2d<f32>;
@group(1) @binding(7) var around: texture_2d<f32>;     // a: how many pictures this surface has been in sight
@group(1) @binding(8) var out_: texture_storage_2d<rgba16float, write>;

@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let p = vec2i(id.xy); let size = vec2i(frame.gSize.xy);
  if (any(p >= size)) { return; }
  let image = textureLoad(mirrored, p, 0);
  if (image.a <= 0.0) { textureStore(out_, p, vec4f(0.0)); return; }
  let s = textureLoad(surface, p, 0); let n = unfold(s.xy); let rough = textureLoad(kind, p, 0).a; let w = textureLoad(way, p, 0);
  let at = placeOf(middle(p), textureLoad(depth, p, 0)); let to = normalize(at - frame.cameraPosition);
  // In what is rough no picture can be made out: that stays with the surface.
  let behind = image.a * (1.0 - smoothstep(0.1, 0.4, rough)); let c = frame.gClipWas * vec4f(at + to * behind, 1.0); let there = c.xy / c.w * vec2f(0.5, -0.5) + 0.5;
  let q = select(there * frame.gSize.xy, vec2f(p) + 0.5 + w.xy * frame.gSize.xy, w.z > 0.5) - 0.5; let corner = floor(q); let f = q - corner;
  var sum = 0.0; var was = vec4f(0.0);
  for (var i = 0; i < 4; i++) {
    let o = vec2i(i & 1, i >> 1u); let r = vec2i(corner) + o;
    if (any(r < vec2i(0)) || any(r >= size)) { continue; }
    let there_ = textureLoad(surfaceWas, r, 0); let m = textureLoad(mirroredWas, r, 0);
    if (m.a <= 0.0 || there_.z <= 0.0 || dot(unfold(there_.xy), n) < 0.9) { continue; }
    let g = mix(1.0 - f.x, f.x, f32(o.x)) * mix(1.0 - f.y, f.y, f32(o.y)); sum += g; was += g * m;
  }
  if (sum < 0.05) { textureStore(out_, p, image); return; }
  was /= sum;
  // Nothing brighter or darker than what the pixels round here see now
  var mean = vec3f(0.0); var square = vec3f(0.0); var count = 0.0;
  for (var j = -1; j <= 1; j++) { for (var i = -1; i <= 1; i++) {
    let m = textureLoad(mirrored, clamp(p + vec2i(i, j), vec2i(0), size - 1), 0);
    if (m.a > 0.0) { mean += m.rgb; square += m.rgb * m.rgb; count += 1.0; }
  } }
  mean /= count; let spread = sqrt(max(vec3f(0.0), square / count - mean * mean)) * (1.0 + 3.0 * smoothstep(0.03, 0.3, rough));
  let kept = clamp(was.rgb, mean - spread, mean + spread);
  let share = max(1.0 - mix(0.5, 0.94, smoothstep(0.03, 0.25, rough)), 1.0 / max(1.0, textureLoad(around, p, 0).a));
  textureStore(out_, p, vec4f(mix(kept, image.rgb, share), mix(was.a, image.a, share)));
}
