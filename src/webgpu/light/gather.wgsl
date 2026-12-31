// Puts the few rays of this picture together with those of the pictures before: each pixel looks where its surface was then.
@group(1) @binding(0) var shape: texture_2d<f32>;
@group(1) @binding(1) var way: texture_2d<f32>;
@group(1) @binding(2) var depth: texture_depth_2d;
@group(1) @binding(3) var around: texture_2d<f32>;
@group(1) @binding(4) var sunny: texture_2d<f32>;
@group(1) @binding(5) var aroundWas: texture_2d<f32>;   // a: how many pictures are in it
@group(1) @binding(6) var sunnyWas: texture_2d<f32>;    // r: mean, g: mean of the squares, b: how many pictures; a: root of the mean square of the brightness of `around`
@group(1) @binding(7) var surfaceWas: texture_2d<f32>;  // xy: normal, z: metres ahead
@group(1) @binding(8) var aroundNow: texture_storage_2d<rgba16float, write>;
@group(1) @binding(9) var sunnyNow: texture_storage_2d<rgba16float, write>;
@group(1) @binding(10) var surfaceNow: texture_storage_2d<rgba16float, write>; // a: how many pictures the light from all round has, as a share of the most there can be, times LONG: for smooth.wgsl

const LONG = 40.0;       // pictures that light from all round is kept for
const LONG_SHADOW = 12.0;
const MOVING = 8.0;      // the same on what moves

@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let p = vec2i(id.xy); let size = vec2i(frame.gSize.xy);
  if (any(p >= size)) { return; }
  let d = textureLoad(depth, p, 0);
  if (d <= 0.0) { textureStore(aroundNow, p, vec4f(0.0)); textureStore(sunnyNow, p, vec4f(0.0)); textureStore(surfaceNow, p, vec4f(0.0)); return; }
  let s = textureLoad(shape, p, 0); let w = textureLoad(way, p, 0); let n = unfold(s.xy); let metres = ahead(d);
  let at = placeOf(middle(p), d); let expect = (frame.gClipWas * vec4f(at, 1.0)).w;
  // The four pixels round that place, those that show the same surface
  let q = (vec2f(p) + 0.5) + w.xy * frame.gSize.xy - 0.5; let corner = floor(q); let f = q - corner;
  var sum = 0.0; var a = vec4f(0.0); var b = vec4f(0.0);
  for (var i = 0; i < 4; i++) {
    let o = vec2i(i & 1, i >> 1u); let r = vec2i(corner) + o;
    if (any(r < vec2i(0)) || any(r >= size)) { continue; }
    let was = textureLoad(surfaceWas, r, 0);
    if (was.z <= 0.0 || dot(unfold(was.xy), n) < 0.85) { continue; }
    if (w.z < 0.5 && abs(was.z - expect) > 0.03 * expect + 0.05) { continue; }
    let g = mix(1.0 - f.x, f.x, f32(o.x)) * mix(1.0 - f.y, f.y, f32(o.y));
    sum += g; a += g * textureLoad(aroundWas, r, 0); b += g * textureLoad(sunnyWas, r, 0);
  }
  // Light from all round: this pixel's own ray, or those of the four next to it (hasRay), of the same surface if there is one.
  var ray = textureLoad(around, p, 0).rgb; var square = bright(ray) * bright(ray); var known = 1.0; // known 0: no ray near it, it keeps what it has
  if (!hasRay(p)) {
    var same = vec4f(0.0); var any_ = vec4f(0.0); var squares = vec2f(0.0);
    for (var i = 0; i < 8; i++) { // the next ones, and if those are all sky, as round a leaf at the edge of a tree, those three away
      if (i == 4 && any_.a > 0.0) { break; }
      let k = i & 3; let r = p + vec2i(select(0, 2 * k - 1, k < 2), select(0, 2 * k - 5, k > 1)) * select(1, 3, i > 3);
      if (any(r < vec2i(0)) || any(r >= size)) { continue; }
      let there = textureLoad(depth, r, 0);
      if (there <= 0.0) { continue; }
      let c = textureLoad(around, r, 0).rgb; let b2 = bright(c) * bright(c); any_ += vec4f(c, 1.0); squares.y += b2;
      if (abs(ahead(there) - metres) < 0.03 * metres + 0.05 && dot(unfold(textureLoad(shape, r, 0).xy), n) > 0.85) { same += vec4f(c, 1.0); squares.x += b2; }
    }
    if (same.a > 0.0) { ray = same.rgb / same.a; square = squares.x / same.a; } else { known = min(any_.a, 1.0); ray = any_.rgb / max(any_.a, 1.0); square = squares.y / max(any_.a, 1.0); }
  }
  let sun = textureLoad(sunny, p, 0).r;
  var count = 0.0; var countSun = 0.0;
  if (sum > 0.05) { a /= sum; b /= sum; count = min(a.a, LONG); countSun = min(b.b, LONG_SHADOW); }
  if (w.z > 0.5) { count = min(count, MOVING); countSun = min(countSun, 3.0); }
  // The shadow of something that moves (the rider, a car) has come here, or gone, if the past was sure and the rays of the pixels round here on this surface say something quite different. Then the past is over at
  // once, or the shadow would only be a faint smear behind what throws it. Where the past itself is torn, as in soft edges, it takes more than nine rays can say by chance.
  if (countSun > 0.0 && abs(b.r - sun) > 0.45) {
    var here = sun; var asked = 1.0;
    for (var i = 0; i < 9; i++) {
      let r = p + vec2i(i % 3, i / 3) - 1;
      if (i == 4 || any(r < vec2i(0)) || any(r >= size) || abs(ahead(textureLoad(depth, r, 0)) - metres) > 0.03 * metres + 0.05 || dot(unfold(textureLoad(shape, r, 0).xy), n) < 0.85) { continue; }
      asked += 1.0; here += textureLoad(sunny, r, 0).r;
    }
    here /= asked;
    if (asked > 4.0 && abs(b.r - here) > 0.4 + 0.5 * sqrt(max(0.0, b.g - b.r * b.r))) { b.r = here; b.g = here; countSun = min(countSun, 4.0); }
  }
  let share = known / (count + 1.0);
  textureStore(aroundNow, p, vec4f(mix(a.rgb, ray, share), count + known));
  let power = sqrt(mix(b.a * b.a, square, share));
  textureStore(sunnyNow, p, vec4f(mix(b.r, sun, 1.0 / (countSun + 1.0)), mix(b.g, sun * sun, 1.0 / (countSun + 1.0)), countSun + 1.0, power));
  textureStore(surfaceNow, p, vec4f(s.xy, metres, (count + known) * select(1.0, LONG / (MOVING + 1.0), w.z > 0.5)));
}
